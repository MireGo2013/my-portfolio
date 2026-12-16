import { Injectable } from '@nestjs/common';
import type { SkillCategoryData } from '@portfolio/shared';
import { mapPrismaError, notFound } from '../../../common/prisma-errors.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { AdminSkillCategoryDto } from '../admin-content.dto.js';
import {
  byLocale,
  toTranslationRows,
  type Translated,
} from '../content-helpers.js';
import { ContentOrderService } from '../content-order.service.js';

const skillCategorySelect = {
  id: true,
  slug: true,
  translations: { select: { locale: true, name: true } },
  skills: { orderBy: { position: 'asc' }, select: { name: true } },
} as const;

/** Стек: группы навыков и навыки в них. */
@Injectable()
export class AdminSkillsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly order: ContentOrderService,
  ) {}

  async list(): Promise<AdminSkillCategoryDto[]> {
    const rows = await this.prisma.skillCategory.findMany({
      orderBy: { position: 'asc' },
      select: skillCategorySelect,
    });
    return rows.map(toSkillCategoryDto);
  }

  async get(id: string): Promise<AdminSkillCategoryDto> {
    const row = await this.prisma.skillCategory.findUnique({
      where: { id },
      select: skillCategorySelect,
    });
    if (!row) throw notFound();
    return toSkillCategoryDto(row);
  }

  async create(input: SkillCategoryData): Promise<AdminSkillCategoryDto> {
    try {
      const row = await this.prisma.skillCategory.create({
        data: {
          slug: input.slug,
          position: await this.order.nextPosition('skillCategory'),
          translations: { create: toTranslationRows(input.translations) },
          skills: { create: skillRows(input.skills) },
        },
        select: skillCategorySelect,
      });
      return toSkillCategoryDto(row);
    } catch (error) {
      mapPrismaError(error);
    }
  }

  /** Навыки заменяются целиком: порядок в списке и есть порядок на сайте. */
  async update(
    id: string,
    input: SkillCategoryData,
  ): Promise<AdminSkillCategoryDto> {
    try {
      await this.prisma.$transaction([
        this.prisma.skillCategory.update({
          where: { id },
          data: { slug: input.slug },
        }),
        ...toTranslationRows(input.translations).map(({ locale, name }) =>
          this.prisma.skillCategoryTranslation.upsert({
            where: { categoryId_locale: { categoryId: id, locale } },
            create: { categoryId: id, locale, name },
            update: { name },
          }),
        ),
        this.prisma.skill.deleteMany({ where: { categoryId: id } }),
        this.prisma.skill.createMany({
          data: skillRows(input.skills).map((row) => ({
            ...row,
            categoryId: id,
          })),
        }),
      ]);
    } catch (error) {
      mapPrismaError(error);
    }
    return this.get(id);
  }

  async remove(id: string): Promise<void> {
    await this.prisma.skillCategory
      .delete({ where: { id } })
      .catch(mapPrismaError);
  }

  async reorder(ids: string[]): Promise<AdminSkillCategoryDto[]> {
    await this.order.reorder('skillCategory', ids);
    return this.list();
  }
}

function skillRows(skills: string[]) {
  return skills.map((name, position) => ({ name, position }));
}

function toSkillCategoryDto(row: {
  id: string;
  slug: string;
  translations: Translated<{ name: string }>;
  skills: { name: string }[];
}): AdminSkillCategoryDto {
  return {
    id: row.id,
    slug: row.slug,
    translations: byLocale(row.translations),
    skills: row.skills.map((skill) => skill.name),
  };
}
