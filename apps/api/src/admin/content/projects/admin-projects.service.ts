import { Injectable } from '@nestjs/common';
import type { ProjectData } from '@portfolio/shared';
import { mapPrismaError, notFound } from '../../../common/prisma-errors.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { AdminProjectDto, ProjectTextDto } from '../admin-content.dto.js';
import {
  byLocale,
  toTranslationRows,
  type Translated,
} from '../content-helpers.js';
import { ContentOrderService } from '../content-order.service.js';

const projectSelect = {
  id: true,
  slug: true,
  kind: true,
  stack: true,
  repoUrl: true,
  liveUrl: true,
  translations: { select: { locale: true, name: true, description: true } },
} as const;

/** Открытые проекты и фриланс (на сайте — страница «Опыт»). */
@Injectable()
export class AdminProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly order: ContentOrderService,
  ) {}

  async list(): Promise<AdminProjectDto[]> {
    const rows = await this.prisma.project.findMany({
      orderBy: { position: 'asc' },
      select: projectSelect,
    });
    return rows.map(toProjectDto);
  }

  async get(id: string): Promise<AdminProjectDto> {
    const row = await this.prisma.project.findUnique({
      where: { id },
      select: projectSelect,
    });
    if (!row) throw notFound();
    return toProjectDto(row);
  }

  async create(input: ProjectData): Promise<AdminProjectDto> {
    const { translations, ...data } = input;
    try {
      const row = await this.prisma.project.create({
        data: {
          ...data,
          position: await this.order.nextPosition('project'),
          translations: { create: toTranslationRows(translations) },
        },
        select: projectSelect,
      });
      return toProjectDto(row);
    } catch (error) {
      mapPrismaError(error);
    }
  }

  async update(id: string, input: ProjectData): Promise<AdminProjectDto> {
    const { translations, ...data } = input;
    try {
      await this.prisma.$transaction([
        this.prisma.project.update({ where: { id }, data }),
        ...toTranslationRows(translations).map(({ locale, ...text }) =>
          this.prisma.projectTranslation.upsert({
            where: { projectId_locale: { projectId: id, locale } },
            create: { projectId: id, locale, ...text },
            update: text,
          }),
        ),
      ]);
    } catch (error) {
      mapPrismaError(error);
    }
    return this.get(id);
  }

  async remove(id: string): Promise<void> {
    await this.prisma.project.delete({ where: { id } }).catch(mapPrismaError);
  }

  async reorder(ids: string[]): Promise<AdminProjectDto[]> {
    await this.order.reorder('project', ids);
    return this.list();
  }
}

function toProjectDto(
  row: Omit<AdminProjectDto, 'translations'> & {
    translations: Translated<ProjectTextDto>;
  },
): AdminProjectDto {
  return { ...row, translations: byLocale(row.translations) };
}
