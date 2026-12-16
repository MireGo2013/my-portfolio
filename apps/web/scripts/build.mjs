// Сборка сайта: сначала будим API, потом next build.
//
// Бесплатный API на Render засыпает через 15 минут без запросов и просыпается
// около минуты. Если сборка застанет его спящим, каждая страница будет ждать
// ответа, и Next.js прервёт пререндер по своему лимиту. Поэтому до сборки
// стучимся в /api/v1/health (он заодно будит базу на Neon) и ждём ответа.
//
// API так и не ответил — собираем без API_URL: страницы сразу возьмут контент
// из снимка (content-fallback.ts), а не будут висеть на каждом запросе.
import { spawnSync } from 'node:child_process';

const WAKE_DEADLINE_MS = 120_000;
const ATTEMPT_TIMEOUT_MS = 20_000;
const RETRY_DELAY_MS = 5_000;

/** Ошибки, при которых ждать бессмысленно: API не запущен, а не спит. */
const DOWN_CODES = new Set(['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN']);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function wakeApi(apiUrl) {
  const url = new URL('/api/v1/health', apiUrl);
  const deadline = Date.now() + WAKE_DEADLINE_MS;

  for (let attempt = 1; Date.now() < deadline; attempt += 1) {
    const started = Date.now();
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
      });
      if (response.ok) {
        console.log(
          `API ответил за ${Date.now() - started} мс (попытка ${attempt})`,
        );
        return true;
      }
      // 502/503 отдаёт прокси хостинга, пока сервис просыпается
      console.log(`API ответил ${response.status}, ждём (попытка ${attempt})`);
    } catch (error) {
      const code = error?.cause?.code;
      if (DOWN_CODES.has(code)) {
        console.warn(`API недоступен (${code}), ждать нет смысла`);
        return false;
      }
      console.log(
        `API пока не ответил: ${error?.name ?? error} (попытка ${attempt})`,
      );
    }
    await sleep(RETRY_DELAY_MS);
  }
  return false;
}

const apiUrl = process.env.API_URL;
const env = { ...process.env };

if (apiUrl && !(await wakeApi(apiUrl))) {
  console.warn('Собираем из снимка контента: API_URL для сборки отключён');
  delete env.API_URL;
}

const { status } = spawnSync('next', ['build'], {
  env,
  stdio: 'inherit',
  // На Windows next — это next.cmd
  shell: process.platform === 'win32',
});
process.exit(status ?? 1);
