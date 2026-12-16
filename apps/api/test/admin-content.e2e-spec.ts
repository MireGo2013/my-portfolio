import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { API_PREFIX } from '@portfolio/shared';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { createAdminSession } from './admin-session.js';

// Нужна база с seed. Тест меняет настоящий контент, поэтому всё, что создал,
// удаляет, а профиль и порядок возвращает как было
const ADMIN = `${API_PREFIX}/admin/content`;
const MARK = 'content-e2e';

const workInput = (slug: string) => ({
  slug,
  role: 'Тестовая роль',
  startDate: '2024-01',
  endDate: null,
  stack: ['React', '  ', 'NestJS'],
  translations: {
    ru: {
      company: '',
      project: 'Проект e2e',
      summary: 'Описание',
      responsibilities: ['Делал', ''],
      achievements: [],
    },
    en: {
      company: 'Company',
      project: 'Project e2e',
      summary: 'Summary',
      responsibilities: ['Did'],
      achievements: ['Shipped'],
    },
  },
});

const projectInput = (slug: string) => ({
  slug,
  kind: 'OPEN_SOURCE',
  stack: ['TypeScript'],
  repoUrl: 'https://github.com/example/e2e',
  liveUrl: '',
  translations: {
    ru: { name: 'Проект e2e', description: 'Описание' },
    en: { name: 'Project e2e', description: 'Description' },
  },
});

describe(ADMIN, () => {
  let app: INestApplication<App>;
  let cookie: string;
  let cleanupAdmin: () => Promise<void>;

  const http = () => request(app.getHttpServer());
  const admin = (method: 'get' | 'post' | 'put' | 'delete', path: string) =>
    http()[method](`${ADMIN}${path}`).set('Cookie', cookie);
  const publicList = async (path: string, locale = 'ru') =>
    (await http().get(`${API_PREFIX}${path}?locale=${locale}`).expect(200))
      .body as { slug: string }[];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    ({ cookie, cleanup: cleanupAdmin } = await createAdminSession(
      app,
      `admin@${MARK}.example.com`,
    ));
  });

  afterAll(async () => {
    await cleanupAdmin();
    await app.close();
  });

  it('без сессии не пускает', async () => {
    await http().get(`${ADMIN}/profile`).expect(401);
    await http().put(`${ADMIN}/work/order`).send({ ids: [] }).expect(401);
  });

  describe('профиль', () => {
    it('отдаёт оба языка и сохраняет изменения на сайте', async () => {
      const { body: original } = await admin('get', '/profile').expect(200);
      expect(original.translations.ru.shortName).toBe('Влад');
      expect(original.translations.en.shortName).toBe('Vlad');

      try {
        const { body: saved } = await admin('put', '/profile')
          .send({ ...original, title: 'E2E Engineer' })
          .expect(200);
        expect(saved.title).toBe('E2E Engineer');

        const { body: site } = await http()
          .get(`${API_PREFIX}/profile?locale=en`)
          .expect(200);
        expect(site.title).toBe('E2E Engineer');
      } finally {
        await admin('put', '/profile').send(original).expect(200);
      }
    });

    it('отклоняет неверные поля с кодами ошибок', async () => {
      const { body: original } = await admin('get', '/profile').expect(200);

      const { body } = await admin('put', '/profile')
        .send({
          ...original,
          email: 'не-почта',
          githubUrl: 'javascript:alert(1)',
          translations: {
            ...original.translations,
            ru: { ...original.translations.ru, about: ['', ' '] },
          },
        })
        .expect(400);

      // Вложенные поля — полным путём, как их называет форма
      expect(body.errors).toEqual({
        email: ['emailInvalid'],
        githubUrl: ['urlInvalid'],
        'translations.ru.about': ['required'],
      });
    });
  });

  describe('коммерческие проекты', () => {
    it('создание, правка, порядок и удаление', async () => {
      const before = await publicList('/work');

      // Создание: в конец списка, пустые пункты выброшены, пустая компания — null
      const { body: created } = await admin('post', '/work')
        .send(workInput(`${MARK}-exp`))
        .expect(201);
      expect(created).toMatchObject({
        stack: ['React', 'NestJS'],
        translations: {
          ru: { company: null, responsibilities: ['Делал'] },
        },
      });
      const afterCreate = await publicList('/work', 'en');
      expect(afterCreate.at(-1)?.slug).toBe(`${MARK}-exp`);

      try {
        // Тот же slug второй раз — 409 с полем для формы
        const conflict = await admin('post', '/work')
          .send(workInput(`${MARK}-exp`))
          .expect(409);
        expect(conflict.body.errors).toEqual({ slug: ['slugTaken'] });

        // Конец раньше начала — 400
        await admin('put', `/work/${created.id}`)
          .send({ ...workInput(`${MARK}-exp`), endDate: '2023-12' })
          .expect(400);

        const { body: updated } = await admin('put', `/work/${created.id}`)
          .send({
            ...workInput(`${MARK}-exp`),
            role: 'Новая роль',
            endDate: '2025-06',
          })
          .expect(200);
        expect(updated).toMatchObject({
          role: 'Новая роль',
          endDate: '2025-06',
        });

        // Порядок: новую запись в начало, затем вернуть как было
        const { body: list } = await admin('get', '/work').expect(200);
        const ids: string[] = list.map((item: { id: string }) => item.id);
        const moved = [created.id, ...ids.filter((id) => id !== created.id)];
        await admin('put', '/work/order').send({ ids: moved }).expect(200);
        expect((await publicList('/work'))[0]?.slug).toBe(`${MARK}-exp`);

        // Неполный список id отклоняется
        await admin('put', '/work/order')
          .send({ ids: moved.slice(1) })
          .expect(400);

        await admin('put', '/work/order').send({ ids }).expect(200);
      } finally {
        await admin('delete', `/work/${created.id}`).expect(204);
      }

      await admin('get', `/work/${created.id}`).expect(404);
      await admin('delete', `/work/${created.id}`).expect(404);
      expect(await publicList('/work')).toEqual(before);
    });
  });

  describe('открытые проекты', () => {
    it('создание, правка и удаление', async () => {
      const { body: created } = await admin('post', '/projects')
        .send(projectInput(`${MARK}-proj`))
        .expect(201);
      expect(created).toMatchObject({ liveUrl: null, kind: 'OPEN_SOURCE' });

      try {
        const { body: updated } = await admin('put', `/projects/${created.id}`)
          .send({
            ...projectInput(`${MARK}-proj`),
            kind: 'FREELANCE',
            liveUrl: 'https://example.com',
          })
          .expect(200);
        expect(updated).toMatchObject({
          kind: 'FREELANCE',
          liveUrl: 'https://example.com',
        });
        const site = await publicList('/projects', 'en');
        expect(site.at(-1)).toMatchObject({
          slug: `${MARK}-proj`,
          name: 'Project e2e',
        });
      } finally {
        await admin('delete', `/projects/${created.id}`).expect(204);
      }
    });
  });

  // Порядок у трёх разделов общий (ContentOrderService), проверяем остальные два
  describe.each([
    ['/projects', '/projects'],
    ['/skills', '/skills'],
  ])('порядок %s', (adminPath, publicPath) => {
    it('переставляет записи, отклоняет неполный список и возвращает как было', async () => {
      const { body: list } = await admin('get', adminPath).expect(200);
      const ids: string[] = list.map((item: { id: string }) => item.id);
      const slugs: string[] = list.map((item: { slug: string }) => item.slug);
      const moved = [...ids.slice(-1), ...ids.slice(0, -1)];

      try {
        const { body: reordered } = await admin('put', `${adminPath}/order`)
          .send({ ids: moved })
          .expect(200);
        expect(reordered.map((item: { id: string }) => item.id)).toEqual(moved);
        expect((await publicList(publicPath))[0]?.slug).toBe(slugs.at(-1));

        await admin('put', `${adminPath}/order`)
          .send({ ids: moved.slice(1) })
          .expect(400);
      } finally {
        await admin('put', `${adminPath}/order`).send({ ids }).expect(200);
      }
      expect((await publicList(publicPath)).map((item) => item.slug)).toEqual(
        slugs,
      );
    });
  });

  describe('резюме', () => {
    const BLOB = 'https://abc123.public.blob.vercel-storage.com/cv';

    it('запоминает адрес файла, отдаёт его сайту и возвращает прежний', async () => {
      try {
        const first = await admin('put', '/cv/ru')
          .send({ url: `${BLOB}/cv-ru-1.pdf` })
          .expect(200);
        expect(first.body).toEqual({
          ru: `${BLOB}/cv-ru-1.pdf`,
          en: null,
          previous: null,
        });

        const site = await http()
          .get(`${API_PREFIX}/profile?locale=ru`)
          .expect(200);
        expect(site.body.cvUrl).toBe(`${BLOB}/cv-ru-1.pdf`);

        // Прежний адрес нужен сайту, чтобы удалить старый файл из хранилища
        const second = await admin('put', '/cv/ru')
          .send({ url: `${BLOB}/cv-ru-2.pdf` })
          .expect(200);
        expect(second.body.previous).toBe(`${BLOB}/cv-ru-1.pdf`);

        const removed = await admin('delete', '/cv/ru').expect(200);
        expect(removed.body).toMatchObject({
          ru: null,
          previous: `${BLOB}/cv-ru-2.pdf`,
        });
      } finally {
        await admin('delete', '/cv/ru');
      }
    });

    it.each([
      'https://evil.example.com/cv.pdf',
      'http://abc.public.blob.vercel-storage.com/cv.pdf',
      'https://abc.public.blob.vercel-storage.com/cv.exe',
      'javascript:alert(1)',
    ])('не принимает адрес не из хранилища Blob: %s', async (url) => {
      const { body } = await admin('put', '/cv/en').send({ url }).expect(400);

      expect(body.errors.url).toEqual(['urlInvalid']);
    });

    it('отклоняет неизвестный язык', async () => {
      await admin('delete', '/cv/de').expect(400);
    });
  });

  describe('стек', () => {
    it('группа с навыками: порядок навыков — порядок в списке', async () => {
      const input = {
        slug: `${MARK}-skills`,
        translations: { ru: { name: 'Тест' }, en: { name: 'Test' } },
        skills: ['Vitest', 'Playwright'],
      };
      const { body: created } = await admin('post', '/skills')
        .send(input)
        .expect(201);

      try {
        await admin('put', `/skills/${created.id}`)
          .send({ ...input, skills: ['Playwright', 'Vitest', 'MSW'] })
          .expect(200);
        const site = (
          await http().get(`${API_PREFIX}/skills?locale=en`).expect(200)
        ).body as { slug: string; name: string; skills: string[] }[];
        expect(site.at(-1)).toEqual({
          slug: `${MARK}-skills`,
          name: 'Test',
          skills: ['Playwright', 'Vitest', 'MSW'],
        });

        // Повтор навыка — почти всегда опечатка
        const { body } = await admin('put', `/skills/${created.id}`)
          .send({ ...input, skills: ['MSW', 'msw'] })
          .expect(400);
        expect(body.errors.skills).toEqual(['duplicate']);
      } finally {
        await admin('delete', `/skills/${created.id}`).expect(204);
      }
    });
  });
});
