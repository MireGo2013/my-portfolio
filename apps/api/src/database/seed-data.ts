// Публичный контент сайта на двух языках. Источник — резюме «CV-Sobol Fullstack
// Developer» (RU и EN). Сюда не попадают личные данные и детали под NDA: код,
// имя заказчика Law Portal. Английские тексты взяты из английской версии резюме.

import type { Locale } from '@portfolio/shared';

export const profile = {
  title: 'Fullstack Developer',
  specialization: 'React / TypeScript / Node.js / NestJS',
  email: 'sobol.itjob.v92@mail.ru',
  telegramUrl: 'https://t.me/vladislav92sv',
  githubUrl: 'https://github.com/MireGo2013?tab=repositories',
  linkedinUrl: 'https://www.linkedin.com/in/vlad-sobol-59458b214/',
  translations: {
    ru: {
      fullName: 'Влад Соболь',
      shortName: 'Влад',
      about: [
        'Fullstack-разработчик с 5+ годами коммерческого опыта в FinTech, E-commerce и LegalTech на Node.js и NestJS. Разрабатываю сложные B2B- и B2C-приложения на React, TypeScript и Next.js, проектирую микрофронтенд-архитектуру, BFF и сервисы фоновой обработки данных. Имею опыт работы со сложными бизнес-интерфейсами, большими таблицами и формами, RBAC, а также с интеграциями через REST API и GraphQL.',
        'В работе уделяю внимание не только реализации функциональности, но и техническому качеству решений: производительности, масштабируемости, отказоустойчивости и поддерживаемости приложений. На frontend оптимизирую загрузку и рендеринг интерфейсов, на backend выстраиваю надёжные интеграции с внешними сервисами: таймауты, ретраи, идемпотентность, очереди задач.',
        'Участвую в технических решениях и развитии команды: от согласования API-контрактов и внедрения тестирования до code review и менторинга разработчиков.',
      ],
      summary:
        'Fullstack-разработчик с 5+ годами коммерческого опыта в FinTech, E-commerce и LegalTech. Разрабатываю B2B- и B2C-приложения на React, TypeScript и Next.js, проектирую микрофронтенд-архитектуру, BFF на NestJS и сервисы фоновой обработки данных.',
    },
    en: {
      fullName: 'Vlad Sobol',
      shortName: 'Vlad',
      about: [
        'Fullstack developer with 5+ years of commercial experience in FinTech, E-commerce and LegalTech on Node.js and NestJS. I build complex B2B and B2C applications with React, TypeScript and Next.js, and design micro-frontend architecture, BFFs and background data-processing services. Experienced with complex business interfaces, large tables and forms, RBAC, and integrations via REST API and GraphQL.',
        'In my work I focus not only on delivering functionality but also on the technical quality of solutions: performance, scalability, fault tolerance and maintainability of applications. On the frontend I optimize interface loading and rendering; on the backend I build reliable integrations with external services: timeouts, retries, idempotency, job queues.',
        'I take part in technical decisions and team development: from aligning API contracts and introducing testing to code review and mentoring developers.',
      ],
      summary:
        'Fullstack developer with 5+ years of commercial experience in FinTech, E-commerce and LegalTech. I build B2B and B2C applications with React, TypeScript and Next.js, and design micro-frontend architecture, BFFs on NestJS and background data-processing services.',
    },
  },
};

interface WorkSeed {
  slug: string;
  role: string;
  startDate: string;
  /** null — работаю до сих пор */
  endDate: string | null;
  stack: string[];
  translations: Record<
    Locale,
    {
      company: string | null;
      project: string;
      summary: string;
      responsibilities: string[];
      achievements: string[];
    }
  >;
}

// В резюме у каждого проекта пункты разбиты на Frontend и Backend, а на сайте
// это «Задачи» и «Результаты». Задачи — пункты резюме (сначала frontend, потом
// backend), результаты — цифры и итоги из тех же пунктов.
export const work: WorkSeed[] = [
  {
    slug: 'vtb',
    role: 'Lead Frontend / Fullstack Developer',
    startDate: '2025-06-01',
    endDate: null,
    stack: [
      'TypeScript',
      'React 18',
      'MobX',
      'React Router v6',
      'Webpack 5 Module Federation',
      'Feature-Sliced Design',
      'Axios',
      'SCSS Modules',
      'UI Kit',
      'Storybook',
      'Jest',
      'React Testing Library',
      'Cypress',
      'Node.js',
      'Express',
      'express-validator',
      'Multer',
      'Supertest',
      'Docker',
      'Nginx',
      'Bitbucket',
      'Сфера CI/CD',
    ],
    translations: {
      ru: {
        company: 'СофтИнформ (аутстаф)',
        project: 'ВТБ — Кабинет агентов и партнёров',
        summary:
          'FinTech, банковский B2B. Сервис, предоставляющий партнёрам и агентам единое рабочее пространство для сопровождения клиентов малого и среднего бизнеса при подключении банковских продуктов и услуг. Функциональность развивается несколькими командами и объединяется в едином приложении на базе микрофронтенд-архитектуры.',
        responsibilities: [
          'Разработал архитектуру микрофронтендов проекта через Module Federation: обмен данными между Shell и модулями, общие зависимости и изоляцию ошибок, что позволило командам выпускать свои модули независимо.',
          'Спроектировал и развивал «Реестр агентов» — отдельный модуль внутренней системы банка для сопровождения партнёров и агентов. Реализовал единый интерфейс для работы с данными, документами и сроками, тем самым ускорив и автоматизировав работу сотрудников.',
          'Оптимизировал загрузку приложения за счёт разделения кода на чанки, ленивой загрузки, tree shaking и оптимизации зависимостей.',
          'С нуля выстроил тестирование (Jest, React Testing Library, Cypress) и pre-commit-проверки (ESLint, Prettier, Husky).',
          'Проводил code review, планирование и оценку задач, менторил и руководил более чем 5 разработчиками.',
          'Написал Mock API Server на Express и TypeScript для независимой разработки frontend: CRUD агентов, договоров, заявок и документов по согласованным OpenAPI-контрактам, слоистая структура (routes, controllers, services, storage).',
          'Реализовал серверную валидацию с форматом ошибок как в production (express-validator), бизнес-правила (матрица переходов статусов, уникальность ИНН, оптимистичная блокировка по версии) и загрузку файлов (Multer). Это позволило отрабатывать на frontend те же сценарии ошибок, что и на реальных стендах.',
          'Добавил имитацию асинхронной подписи документов (202 + operationId) и управляемые ошибки, задержки и таймауты через заголовки и административный API. Покрыл сервер тестами (Jest, Supertest) и подключил к Cypress-прогонам в CI.',
        ],
        achievements: [
          'Время первой загрузки сократилось с 4,5 до 1,8 с, TBT — с 820 до 210 мс, размер bundle — на 55%.',
          'Покрытие тестами — 80%, количество багов уменьшилось.',
          'Команды выпускают свои модули независимо друг от друга.',
          'Приложение запускается локально одной командой без доступа к backend-стендам, а сценарии отказов, которые сложно воспроизвести на стендах, проверяются в CI.',
        ],
      },
      en: {
        company: 'SoftInform (outstaffing)',
        project: 'VTB — Agents and Partners Portal',
        summary:
          "FinTech, banking B2B. A service that gives partners and agents a single workspace for supporting small and medium-sized business clients when they sign up for banking products and services. The platform's functionality is developed by several teams and combined into a single application based on a micro-frontend architecture.",
        responsibilities: [
          "Developed the project's micro-frontend architecture with Module Federation: data exchange between the Shell and modules, shared dependencies and error isolation, which allowed teams to release their modules independently.",
          "Designed and developed the “Agent Registry”, a separate module of the bank's internal system for supporting partners and agents. Implemented a single interface for working with data, documents and deadlines, thereby speeding up and automating employees' work.",
          'Optimized application loading through code splitting into chunks, lazy loading, tree shaking and dependency optimization.',
          'Built testing from scratch (Jest, React Testing Library, Cypress) and pre-commit checks (ESLint, Prettier, Husky).',
          'Performed code review, task planning and estimation; mentored and managed 5+ developers.',
          'Wrote a Mock API Server on Express and TypeScript for independent frontend development: CRUD for agents, contracts, applications and documents according to agreed OpenAPI contracts, layered structure (routes, controllers, services, storage).',
          'Implemented server-side validation with a production-like error format (express-validator), business rules (status transition matrix, INN (tax ID) uniqueness, optimistic locking by version) and file uploads (Multer). This allowed the frontend to handle the same error scenarios as on the real environments.',
          'Added simulation of asynchronous document signing (202 + operationId) and controllable errors, delays and timeouts via headers and an admin API. Covered the server with tests (Jest, Supertest) and connected it to Cypress runs in CI.',
        ],
        achievements: [
          'First load time went down from 4.5 to 1.8 s, TBT from 820 to 210 ms, bundle size by 55%.',
          'Test coverage reached 80%, which led to fewer bugs.',
          'Teams release their modules independently of each other.',
          'The application runs locally with a single command without access to backend environments, and failure scenarios that are hard to reproduce on real environments are verified in CI.',
        ],
      },
    },
  },
  {
    slug: 'gazprombank-leasing',
    role: 'Fullstack Developer',
    startDate: '2024-02-01',
    endDate: '2025-05-01',
    stack: [
      'TypeScript',
      'React 18',
      'Vite',
      'Module Federation',
      'React Router v6',
      'TanStack Query',
      'Zustand',
      'React Hook Form',
      'Zod',
      'Ant Design',
      'openapi-fetch',
      'Vitest',
      'Playwright',
      'Node.js',
      'NestJS',
      'GraphQL (Apollo Client)',
      'Swagger',
      'Jest',
      'Supertest',
      'nock',
      'Docker',
      'GitLab CI',
    ],
    translations: {
      ru: {
        company: 'СофтИнформ (аутстаф)',
        project: 'Газпромбанк Лизинг — проверка клиентов и согласование сделок',
        summary:
          'FinTech, лизинг (B2B). Внутренняя платформа для проверки юридических лиц и согласования лизинговых сделок. Менеджеры, андеррайтеры и сотрудники службы безопасности используют её для оценки клиентов и сопровождения сделок на разных этапах согласования.',
        responsibilities: [
          'Разработал микрофронтенд «Проверка клиента» с карточкой клиента, автозаполнением данных по ИНН и блоками проверок из пяти внешних источников.',
          'Разработал формы заключений проверок на 60–90 полей с межполевой валидацией, предзаполнением данных, автосохранением черновиков и доступом по ролям из SSO, что упростило заполнение заключений, сократило количество ошибок и ускорило работу.',
          'Спроектировал и разработал BFF на NestJS, объединив взаимодействие frontend с пятью Java-сервисами через единый REST API: три сервиса по REST и два по GraphQL через Apollo Client, с нормализацией ответов к единой модели.',
          'Разработал базовые REST- и GraphQL-клиенты для интеграций с таймаутами, ретраями с exponential backoff и circuit breaker на каждый источник. Проверки выполняются параллельно.',
          'Реализовал авторизацию в BFF: проверку JWT по JWKS корпоративного SSO, доступ к endpoints по ролям (RolesGuard) и передачу токена пользователя в Java-сервисы. Настроил валидацию входных данных (ValidationPipe, class-validator) и ответов интеграций (Zod), тем самым исключив попадание некорректных данных на frontend.',
          'Внедрил глобальный exception filter с единым форматом ошибок и requestId, структурированное логирование, health-checks и graceful shutdown. Покрыл BFF тестами (Jest, Supertest, nock).',
        ],
        achievements: [
          'Подготовка досье клиента сократилась с одного рабочего дня до пары часов.',
          'Объём интеграционного кода на frontend сократился, новые интеграции подключаются быстрее.',
          'Сбой одного источника не блокирует остальные проверки: блокирующих ошибок стало меньше.',
          'Покрытие интеграционного слоя BFF тестами — 85%.',
        ],
      },
      en: {
        company: 'SoftInform (outstaffing)',
        project: 'Gazprombank Leasing — client verification and deal approval',
        summary:
          'FinTech, leasing (B2B). An internal platform for verifying legal entities and approving leasing deals. Managers, underwriters and security staff use it to assess clients and support deals at different approval stages.',
        responsibilities: [
          'Developed the “Client Verification” micro-frontend with a client card, auto-filling of data by INN (tax ID) and check blocks from five external sources.',
          'Developed verification report forms with 60–90 fields with cross-field validation, data pre-filling, draft auto-saving and role-based access from SSO, which simplified filling in the reports, reduced the number of errors and sped up the work.',
          'Designed and developed a BFF on NestJS that unified frontend interaction with five Java services through a single REST API: three services via REST and two via GraphQL through Apollo Client, with responses normalized to a single model.',
          'Developed base REST and GraphQL clients for integrations with timeouts, retries with exponential backoff and a circuit breaker per source. Checks run in parallel.',
          'Implemented authorization in the BFF: JWT verification via the corporate SSO JWKS, role-based access to endpoints (RolesGuard) and forwarding of the user token to Java services. Set up validation of input data (ValidationPipe, class-validator) and integration responses (Zod), thereby preventing incorrect data from reaching the frontend.',
          'Introduced a global exception filter with a unified error format and requestId, structured logging, health checks and graceful shutdown. Covered the BFF with tests (Jest, Supertest, nock).',
        ],
        achievements: [
          'Client dossier preparation went down from one working day to a couple of hours.',
          'Less integration code on the frontend, and new integrations are connected faster.',
          'A failure of one source does not block the other checks, so there are fewer blocking errors.',
          'Test coverage of the BFF integration layer reached 85%.',
        ],
      },
    },
  },
  {
    slug: 'megamarket',
    role: 'Fullstack Developer',
    startDate: '2022-11-01',
    endDate: '2024-01-01',
    stack: [
      'TypeScript',
      'React 18',
      'Next.js (Pages Router → App Router)',
      'Redux Toolkit',
      'RTK Query',
      'TanStack Table',
      'TanStack Virtual',
      'React Hook Form',
      'SheetJS',
      'Web Workers',
      'Tailwind CSS',
      'Jest',
      'Node.js',
      'NestJS',
      'BullMQ',
      'Redis',
      'PostgreSQL (TypeORM)',
      'S3',
      'Docker',
      'Kubernetes (Helm)',
      'GitLab CI',
    ],
    translations: {
      ru: {
        company: 'СофтИнформ (аутстаф)',
        project: 'Мегамаркет — кабинет продавца маркетплейса',
        summary:
          'E-commerce, маркетплейс. B2B-кабинет продавца для управления товарами на B2C-площадке маркетплейса: ассортимент, цены и остатки, редактирование карточек товаров, массовые операции и импорт данных.',
        responsibilities: [
          'Разработал производительный каталог товаров на TanStack Table и TanStack Virtual: серверная фильтрация и пагинация, виртуализация и мемоизация строк и ячеек, inline-редактирование с оптимистичным обновлением и массовые операции.',
          'Участвовал в поэтапной миграции Next.js с Pages Router на App Router с рефакторингом компонентов и переходом на RSC и Streaming SSR. Оптимизировал загрузку раздела аналитики.',
          'Спроектировал и разработал сервис импорта товаров на NestJS, в который вынесли синхронный импорт из Java-сервиса каталога.',
          'Построил фоновую обработку на BullMQ и Redis: очереди разбора файла, отправки пакетов по 500 записей и финализации, ретраи с backoff, Idempotency-Key и ограничение нагрузки на Java-сервисы до 20 задач/с.',
          'Спроектировал схему PostgreSQL (TypeORM, миграции) с атомарными счётчиками в транзакциях и частичным уникальным индексом «один активный импорт на продавца», файлы и отчёты вынес в S3 с доступом по presigned URL.',
          'Подготовил Dockerfile, Helm-конфигурацию и деплой сервиса в Kubernetes через GitLab CI: API и Worker масштабируются независимо. Покрыл обработку интеграционными тестами (Jest, nock).',
        ],
        achievements: [
          'Отрисовка 1 000 строк каталога — до 200 мс.',
          'Раздел аналитики: FCP — с 1,8 до 0,8 с, LCP — с 3,5 до 1,5 с, клиентский код — с 480 до 190 КБ gzip.',
          'Импорт 15 000 позиций обрабатывается в фоне примерно за 20 с, а запрос на загрузку файла отвечает за 400 мс.',
          'Изменения не применяются повторно при сбоях, продавец получает частичный результат с построчным отчётом об ошибках.',
          'Покрытие модулей обработки и интеграции тестами — 85%.',
        ],
      },
      en: {
        company: 'SoftInform (outstaffing)',
        project: 'Megamarket — marketplace seller account',
        summary:
          "E-commerce, marketplace. A B2B seller account for managing products on the marketplace's B2C platform: assortment, prices and stock, product card editing, bulk operations and data import.",
        responsibilities: [
          'Developed a high-performance product catalog with TanStack Table and TanStack Virtual: server-side filtering and pagination, virtualization and memoization of rows and cells, inline editing with optimistic updates and bulk operations.',
          'Took part in the step-by-step migration of Next.js from Pages Router to App Router, with component refactoring and a move to RSC and Streaming SSR. Optimized loading of the analytics section.',
          'Designed and developed a product import service on NestJS, into which the synchronous import was moved out of the Java catalog service.',
          'Built background processing on BullMQ and Redis: queues for file parsing, sending batches of 500 records and finalization, retries with backoff, Idempotency-Key and load limiting on the Java services to 20 jobs/s.',
          'Designed the PostgreSQL schema (TypeORM, migrations) with atomic counters in transactions and a partial unique index “one active import per seller”; moved files and reports to S3 with access via presigned URLs.',
          'Prepared the Dockerfile, Helm configuration and deployment of the service to Kubernetes via GitLab CI; the API and Worker scale independently. Covered the processing with integration tests (Jest, nock).',
        ],
        achievements: [
          'Rendering of 1,000 catalog rows came down to 200 ms.',
          'Analytics section: FCP from 1.8 to 0.8 s, LCP from 3.5 to 1.5 s, client code from 480 to 190 KB gzip.',
          'An import of 15,000 items is processed in the background in about 20 s, and the file upload request responds in 400 ms.',
          'Changes are not applied twice on failures, and the seller receives a partial result with a line-by-line error report.',
          'Test coverage of the processing and integration modules reached 85%.',
        ],
      },
    },
  },
  {
    slug: 'law-portal',
    role: 'Frontend Developer',
    startDate: '2021-08-01',
    endDate: '2022-10-01',
    stack: [
      'JavaScript (ES2020+)',
      'React 17',
      'Redux',
      'Redux Thunk',
      'React Router v6',
      'Axios',
      'REST API',
      'WebSocket',
      'JWT',
      'OAuth 2.0',
      'Recharts',
      'Styled Components',
      'Webpack 5',
      'Jest',
      'Cypress',
      'Docker',
      'Bitbucket',
    ],
    translations: {
      ru: {
        company: 'General Soft',
        project: 'Law Portal — LegalTech-платформа',
        summary:
          'LegalTech, SaaS (B2B + B2C). Платформа для юридических компаний с публичным каталогом специалистов, через который частные клиенты могут найти подходящего юриста и отслеживать ход своего дела.',
        responsibilities: [
          'Разработал авторизацию на JWT: access-токен в памяти, refresh-токен в HttpOnly-cookie, обновление через Axios-интерсептор с очередью запросов, вход через Google и Яндекс (OAuth 2.0).',
          'Свёл права 6 ролей в один конфиг (RBAC) с защищёнными маршрутами и учётом тарифа организации.',
          'Реализовал чат и систему уведомлений на WebSocket с автоматическим переподключением, контролем соединения и восстановлением пропущенных событий.',
        ],
        achievements: [
          'Пользователей перестало выкидывать из системы при истечении токена.',
          'Новая роль или вкладка добавляется правкой конфига, остальной код не трогаем.',
          'Переписка и статусы дел остаются актуальными даже при временных обрывах связи.',
        ],
      },
      en: {
        company: 'General Soft',
        project: 'Law Portal — LegalTech platform',
        summary:
          'LegalTech, SaaS (B2B + B2C). A platform for law firms with a public catalog of specialists, through which private clients can find a suitable lawyer and track the progress of their case.',
        responsibilities: [
          'Developed JWT-based authorization: access token in memory, refresh token in an HttpOnly cookie, refresh via an Axios interceptor with a request queue, sign-in via Google and Yandex (OAuth 2.0).',
          "Consolidated the permissions of 6 roles into a single config (RBAC) with protected routes that take the organization's plan into account.",
          'Implemented chat and a notification system on WebSocket with automatic reconnection, connection monitoring and recovery of missed events.',
        ],
        achievements: [
          'Users stopped being logged out when the token expired.',
          'A new role or tab is added by editing the config, without touching the rest of the code.',
          'Conversations and case statuses stay up to date even during temporary connection drops.',
        ],
      },
    },
  },
];

const github = 'https://github.com/mirego2013';

export const projects = [
  {
    slug: 'offline-dv-photo-studio',
    kind: 'OPEN_SOURCE' as const,
    stack: [
      'React 19',
      'TypeScript',
      'Web Worker',
      'MediaPipe',
      'Vitest',
      'Playwright',
    ],
    repoUrl: `${github}/offline-dv-photo-studio`,
    liveUrl: null,
    translations: {
      ru: {
        name: 'Offline DV Photo Studio',
        description:
          'Локальное офлайн-приложение для подготовки фото на DV Lottery: кадр 600×600 по нормам, белый фон, проверки файла. Фото не покидает компьютер.',
      },
      en: {
        name: 'Offline DV Photo Studio',
        description:
          'Local offline app for preparing DV Lottery photos: a compliant 600×600 crop, white background and file checks. The photo never leaves the computer.',
      },
    },
  },
  {
    slug: 'my-portfolio',
    kind: 'OPEN_SOURCE' as const,
    stack: [
      'Next.js 16',
      'NestJS',
      'PostgreSQL',
      'Prisma',
      'Docker',
      'Playwright',
    ],
    repoUrl: `${github}/my-portfolio`,
    liveUrl: 'https://my-portfolio-sigma-taupe.vercel.app',
    translations: {
      ru: {
        name: 'Портфолио',
        description:
          'Этот сайт: Next.js и NestJS в монорепозитории, контент в PostgreSQL, админка со входом по паролю и TOTP, CI и тесты всех уровней.',
      },
      en: {
        name: 'Portfolio',
        description:
          'This site: Next.js and NestJS in a monorepo, content in PostgreSQL, an admin panel with password and TOTP sign-in, CI and tests at every level.',
      },
    },
  },
  {
    slug: 'music-platform',
    kind: 'OPEN_SOURCE' as const,
    stack: ['Next.js 16', 'NestJS', 'MongoDB', 'Docker Compose'],
    repoUrl: `${github}/music-platform`,
    liveUrl: null,
    translations: {
      ru: {
        name: 'Music Platform',
        description:
          'Музыкальная платформа: API с загрузкой файлов, клиент с постоянным плеером, поиск и альбомы.',
      },
      en: {
        name: 'Music Platform',
        description:
          'Music platform: an API with file uploads and a client with a persistent player, search and albums.',
      },
    },
  },
  {
    slug: 'mini-consultant-chat',
    kind: 'OPEN_SOURCE' as const,
    stack: ['Next.js 15', 'TanStack Query', 'WebSocket'],
    repoUrl: `${github}/mini-consultant-chat`,
    liveUrl: null,
    translations: {
      ru: {
        name: 'Mini Consultant Chat',
        description:
          'Чат с консультантом: серверный рендер списка встреч и чат на WebSocket с переподключением и очередью отправки.',
      },
      en: {
        name: 'Mini Consultant Chat',
        description:
          'Consultant chat: server-rendered list of meetings and a WebSocket chat with reconnection and a send queue.',
      },
    },
  },
  {
    slug: 'paint-online',
    kind: 'OPEN_SOURCE' as const,
    stack: ['React', 'Canvas', 'MobX', 'Express', 'WebSocket'],
    repoUrl: `${github}/paint-online`,
    liveUrl: null,
    translations: {
      ru: {
        name: 'Paint Online',
        description:
          'Совместный графический редактор, работающий в реальном времени.',
      },
      en: {
        name: 'Paint Online',
        description: 'Collaborative graphics editor working in real time.',
      },
    },
  },
  {
    slug: 'real-time-server-types',
    kind: 'OPEN_SOURCE' as const,
    stack: ['React 19', 'TypeScript', 'Express 5', 'ws'],
    repoUrl: `${github}/real-time-server-types`,
    liveUrl: null,
    translations: {
      ru: {
        name: 'Real-time Server Types',
        description:
          'Чат с комнатами на трёх транспортах для сравнения: long polling, Server-Sent Events и WebSocket.',
      },
      en: {
        name: 'Real-time Server Types',
        description:
          'Chat with rooms on three transports for comparison: long polling, Server-Sent Events and WebSocket.',
      },
    },
  },
  {
    slug: 'jwt-authorization',
    kind: 'OPEN_SOURCE' as const,
    stack: ['React', 'MobX', 'Express 5', 'MongoDB'],
    repoUrl: `${github}/JWT-authorization`,
    liveUrl: null,
    translations: {
      ru: {
        name: 'JWT Authorization',
        description:
          'JWT-авторизация: access- и refresh-токены, активация аккаунта по почте, бесшовное обновление токенов.',
      },
      en: {
        name: 'JWT Authorization',
        description:
          'JWT authorization: access and refresh tokens, account activation by email, seamless token refresh.',
      },
    },
  },
  {
    slug: 'nestjs-course-project',
    kind: 'OPEN_SOURCE' as const,
    stack: ['NestJS', 'PostgreSQL', 'Sequelize', 'Swagger', 'Docker'],
    repoUrl: `${github}/nestjs-course-project`,
    liveUrl: null,
    translations: {
      ru: {
        name: 'NestJS Course Project',
        description:
          'Учебный REST API: регистрация и вход по JWT, роли и бан, посты с картинками.',
      },
      en: {
        name: 'NestJS Course Project',
        description:
          'Educational REST API: JWT sign-up and sign-in, roles and bans, posts with images.',
      },
    },
  },
  {
    slug: 'telegram-green-api-chat',
    kind: 'OPEN_SOURCE' as const,
    stack: ['React', 'TypeScript', 'Vite', 'GREEN-API'],
    repoUrl: `${github}/telegram-green-api-chat`,
    liveUrl: 'https://mirego2013.github.io/telegram-green-api-chat/',
    translations: {
      ru: {
        name: 'Telegram GREEN-API Chat',
        description:
          'Веб-клиент Telegram на GREEN-API: создание чата по номеру, отправка и приём сообщений в реальном времени.',
      },
      en: {
        name: 'Telegram GREEN-API Chat',
        description:
          'Telegram web client on GREEN-API: creating a chat by phone number, sending and receiving messages in real time.',
      },
    },
  },
  {
    slug: 'sova-family-center',
    kind: 'FREELANCE' as const,
    stack: ['Next.js'],
    repoUrl: null,
    liveUrl: 'https://sovafamilycenter.by',
    translations: {
      ru: {
        name: 'Детский центр «Сова»',
        description:
          'Лендинг детского развивающего центра: направления, отзывы, FAQ, запись на пробное занятие.',
      },
      en: {
        name: 'Sova Children’s Center',
        description:
          'Landing page for a children’s development center: programs, reviews, FAQ, trial class booking.',
      },
    },
  },
  {
    slug: 'beauty-vitebsk',
    kind: 'FREELANCE' as const,
    stack: ['WordPress'],
    repoUrl: null,
    liveUrl: 'https://beauty-vitebsk.by',
    translations: {
      ru: {
        name: 'Салон красоты в Витебске',
        description:
          'Сайт салона красоты: услуги, акции, формы обратной связи, интеграция онлайн-записи.',
      },
      en: {
        name: 'Beauty Salon in Vitebsk',
        description:
          'Beauty salon website: services, promotions, feedback forms, online booking integration.',
      },
    },
  },
];

// Группы и состав как в разделе «Ключевые навыки» резюме.
export const skillCategories = [
  {
    slug: 'frontend',
    translations: { ru: { name: 'Frontend' }, en: { name: 'Frontend' } },
    skills: [
      'TypeScript',
      'JavaScript (ES6+)',
      'React 18',
      'Next.js (App Router, SSR, SSG, ISR, RSC, Server Actions, Route Handlers)',
      'Redux Toolkit',
      'RTK Query',
      'MobX',
      'Zustand',
      'TanStack Query',
    ],
  },
  {
    slug: 'architecture-ui',
    translations: {
      ru: { name: 'Архитектура и UI' },
      en: { name: 'Architecture and UI' },
    },
    skills: [
      'Micro-frontends (Module Federation)',
      'Feature-Sliced Design (FSD)',
      'UI Kit',
      'Storybook',
      'React Hook Form',
      'Zod',
      'TanStack Table',
      'TanStack Virtual',
      'Ant Design',
      'Tailwind CSS',
      'SCSS',
      'CSS Modules',
      'Responsive layout',
      'Accessibility (a11y)',
    ],
  },
  {
    slug: 'performance',
    translations: {
      ru: { name: 'Производительность' },
      en: { name: 'Performance' },
    },
    skills: [
      'Code splitting',
      'Lazy loading',
      'Virtualization',
      'Memoization',
      'Web Workers',
      'Core Web Vitals (LCP, INP, CLS)',
      'Lighthouse',
    ],
  },
  {
    slug: 'backend',
    translations: { ru: { name: 'Backend' }, en: { name: 'Backend' } },
    skills: [
      'Node.js',
      'NestJS (guards, pipes, interceptors, exception filters)',
      'Express',
      'REST API',
      'BFF',
      'Background jobs and workers',
    ],
  },
  {
    slug: 'databases',
    translations: {
      ru: { name: 'Базы данных и очереди' },
      en: { name: 'Databases and queues' },
    },
    skills: [
      'SQL',
      'PostgreSQL',
      'TypeORM',
      'Prisma',
      'Redis',
      'BullMQ',
      'Object Storage (S3)',
    ],
  },
  {
    slug: 'api',
    translations: {
      ru: { name: 'API и контракты' },
      en: { name: 'API and contracts' },
    },
    skills: [
      'REST',
      'GraphQL (Apollo Client)',
      'WebSocket',
      'OpenAPI / Swagger',
      'openapi-typescript',
      'openapi-fetch',
      'Axios',
      'class-validator',
    ],
  },
  {
    slug: 'reliability',
    translations: {
      ru: { name: 'Надёжность интеграций' },
      en: { name: 'Integration reliability' },
    },
    skills: [
      'Timeouts',
      'Retries with exponential backoff',
      'Idempotency',
      'Circuit breaker',
      'Queue load limiting',
    ],
  },
  {
    slug: 'security',
    translations: { ru: { name: 'Безопасность' }, en: { name: 'Security' } },
    skills: ['JWT', 'OAuth 2.0', 'OpenID Connect (SSO)', 'RBAC'],
  },
  {
    slug: 'testing',
    translations: { ru: { name: 'Тестирование' }, en: { name: 'Testing' } },
    skills: [
      'Jest',
      'Vitest',
      'React Testing Library',
      'Playwright',
      'Cypress',
      'Supertest',
    ],
  },
  {
    slug: 'devops',
    translations: {
      ru: { name: 'DevOps и CI/CD' },
      en: { name: 'DevOps and CI/CD' },
    },
    skills: [
      'Docker',
      'Nginx',
      'GitLab CI/CD',
      'GitHub Actions',
      'Bitbucket',
      'Webpack 5',
      'Vite',
      'Husky',
    ],
  },
  {
    slug: 'tools',
    translations: {
      ru: { name: 'Инструменты и процессы' },
      en: { name: 'Tools and processes' },
    },
    skills: [
      'Git',
      'Claude Code',
      'Cursor',
      'Scrum',
      'Kanban',
      'Code review',
      'ESLint',
      'Prettier',
    ],
  },
];
