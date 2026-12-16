// Резервная копия базы прода (Neon): pnpm db:backup
//
// 1. pg_dump из локального контейнера db (PostgreSQL 18, как у Neon):
//    ставить клиент PostgreSQL на компьютер не нужно, нужен `pnpm db:up`.
// 2. Из дампа вырезаются строки `SET (pg_attver=…)`: служебная пометка Neon,
//    которую обычный PostgreSQL не понимает. Данных в них нет.
// 3. Копия разворачивается во временную базу в том же контейнере с
//    ON_ERROR_STOP=1, и число строк в каждой таблице сверяется с источником.
//    Временная база удаляется в любом случае.
//
// Источник: BACKUP_DATABASE_URL, иначе DATABASE_URL из apps/api/.env.production.
// Строка не печатается и попадает в контейнер через окружение, а не аргументом.
// Копия: private/backup-neon-ГГГГ-ММ-ДД-ЧЧММСС.sql (время UTC; для другой базы — backup-db-…).
// Папка private/ не попадает в git. Существующий файл скрипт не перезаписывает.
import { spawn, spawnSync } from 'node:child_process';
import {
  createWriteStream,
  existsSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { mkdir, readFile, rm } from 'node:fs/promises';
import console from 'node:console';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const ENV_FILE = path.join(ROOT, 'apps/api/.env.production');
const BACKUP_DIR = path.join(ROOT, 'private');
const NEON_ONLY_LINE = / SET \(pg_attver=\d+\);$/;

// Число строк в каждой таблице схемы public одним запросом
const COUNT_ROWS_SQL = `
  SELECT table_name || '=' || (xpath('/row/c/text()', query_to_xml(
    format('SELECT count(*) AS c FROM %I.%I', table_schema, table_name),
    false, true, '')))[1]::text
  FROM information_schema.tables
  WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
  ORDER BY table_name`;

/** Прячет строку подключения в сообщениях об ошибках. */
const redact = (text) =>
  String(text).replace(/postgres(ql)?:\/\/\S+/g, '<url>');

function fail(message) {
  console.error(`✗ ${redact(message)}`);
  process.exit(1);
}

function sourceUrl() {
  let url = process.env.BACKUP_DATABASE_URL;
  if (!url && existsSync(ENV_FILE)) {
    url = readFileSync(ENV_FILE, 'utf8')
      .match(/^DATABASE_URL=(.+)$/m)?.[1]
      ?.trim();
  }
  if (!url) {
    fail(
      'Нет строки подключения: задайте BACKUP_DATABASE_URL или DATABASE_URL в apps/api/.env.production',
    );
  }
  // libpq проверяет сертификат по корневым из системы только с этим параметром
  const parsed = new URL(url);
  if (
    parsed.searchParams.get('sslmode') === 'verify-full' &&
    !parsed.searchParams.has('sslrootcert')
  ) {
    parsed.searchParams.set('sslrootcert', 'system');
  }
  return parsed.toString();
}

/** docker compose exec в контейнере db; PGURL приходит из окружения. */
function dbExec(args, { env = {}, input } = {}) {
  const passEnv = Object.keys(env).flatMap((name) => ['-e', name]);
  return spawnSync(
    'docker',
    ['compose', 'exec', '-T', ...passEnv, 'db', ...args],
    {
      cwd: ROOT,
      env: { ...process.env, ...env, MSYS_NO_PATHCONV: '1' },
      input,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    },
  );
}

/** Дамп пишется в файл потоком, без промежуточного файла в контейнере. */
function dump(url, file) {
  return new Promise((resolve, reject) => {
    const out = createWriteStream(file, { flags: 'wx' });
    out.on('error', reject);
    const child = spawn(
      'docker',
      [
        'compose',
        'exec',
        '-T',
        '-e',
        'PGURL',
        'db',
        'sh',
        '-c',
        'pg_dump "$PGURL" --no-owner --no-privileges',
      ],
      {
        cwd: ROOT,
        env: { ...process.env, PGURL: url, MSYS_NO_PATHCONV: '1' },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    let stderr = '';
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.stdout.pipe(out);
    child.on('error', reject);
    child.on('close', (code) => {
      out.end(() =>
        code === 0 ? resolve() : reject(new Error(`pg_dump: ${stderr.trim()}`)),
      );
    });
  });
}

function countRows(psqlTarget, env) {
  const result = dbExec(
    ['sh', '-c', `psql ${psqlTarget} -v ON_ERROR_STOP=1 -tAc "$SQL"`],
    { env: { ...env, SQL: COUNT_ROWS_SQL } },
  );
  if (result.status !== 0) throw new Error(`подсчёт строк: ${result.stderr}`);
  return Object.fromEntries(
    result.stdout
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [table, count] = line.split('=');
        return [table, Number(count)];
      }),
  );
}

const ping = dbExec(['pg_isready', '-q']);
if (ping.status !== 0) fail('контейнер db не запущен: выполните pnpm db:up');

const url = sourceUrl();
await mkdir(BACKUP_DIR, { recursive: true });
// Время с секундами: две копии за минуту не должны получить одно имя.
// А dump открывает файл с флагом 'wx' и существующую копию не перезапишет
const stamp = new Date()
  .toISOString()
  .slice(0, 19)
  .replace('T', '-')
  .replaceAll(':', '');
const source = new URL(url).hostname.endsWith('.neon.tech') ? 'neon' : 'db';
const file = path.join(BACKUP_DIR, `backup-${source}-${stamp}.sql`);

console.log('1/3 Снимаю дамп…');
try {
  await dump(url, file);
} catch (error) {
  // Обрывок дампа похож на копию, но восстановить из него нельзя
  if (error.code !== 'EEXIST') await rm(file, { force: true });
  fail(error.message);
}

const lines = (await readFile(file, 'utf8')).split('\n');
const kept = lines.filter((line) => !NEON_ONLY_LINE.test(line));
writeFileSync(file, kept.join('\n'));
console.log(`    строк Neon pg_attver вырезано: ${lines.length - kept.length}`);

console.log('2/3 Проверяю восстановлением во временную базу…');
const tempDb = `restore_check_${Date.now()}`;
const asAdmin = '-U portfolio -d postgres';
// Внутри try только throw: process.exit не выполнил бы finally,
// и временная база осталась бы в контейнере
let ok = false;
let problem;
try {
  const created = dbExec([
    'psql',
    ...asAdmin.split(' '),
    '-qc',
    `CREATE DATABASE ${tempDb}`,
  ]);
  if (created.status !== 0)
    throw new Error(`временная база: ${created.stderr}`);

  const restored = dbExec(
    ['psql', '-U', 'portfolio', '-d', tempDb, '-v', 'ON_ERROR_STOP=1', '-q'],
    { input: kept.join('\n') },
  );
  if (restored.status !== 0)
    throw new Error(`восстановление: ${restored.stderr}`);

  console.log('3/3 Сверяю число строк с источником…');
  const source = countRows('"$PGURL"', { PGURL: url });
  const copy = countRows(`-U portfolio -d ${tempDb}`, {});
  const tables = [
    ...new Set([...Object.keys(source), ...Object.keys(copy)]),
  ].sort();
  ok = tables.length > 0;
  for (const table of tables) {
    const same = source[table] === copy[table];
    ok &&= same;
    console.log(
      `    ${same ? '✓' : '✗'} ${table.padEnd(28)} источник ${String(source[table] ?? '—').padStart(4)} | копия ${String(copy[table] ?? '—').padStart(4)}`,
    );
  }
} catch (error) {
  problem = error;
} finally {
  dbExec([
    'psql',
    ...asAdmin.split(' '),
    '-qc',
    `DROP DATABASE IF EXISTS ${tempDb}`,
  ]);
}

if (problem) fail(problem.message);
if (!ok) fail(`копия не совпала с источником: ${path.relative(ROOT, file)}`);
console.log(`✓ Копия проверена: ${path.relative(ROOT, file)}`);
