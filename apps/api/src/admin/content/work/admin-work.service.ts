import { Injectable } from '@nestjs/common';
import type { WorkData } from '@portfolio/shared';
import { mapPrismaError, notFound } from '../../../common/prisma-errors.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { AdminWorkDto, WorkTextDto } from '../admin-content.dto.js';
import {
  byLocale,
  dateToMonth,
  monthToDate,
  toTranslationRows,
  type Translated,
} from '../content-helpers.js';
import { ContentOrderService } from '../content-order.service.js';

const workSelect = {
  id: true,
  slug: true,
  role: true,
  startDate: true,
  endDate: true,
  stack: true,
  translations: {
    select: {
      locale: true,
      company: true,
      project: true,
      summary: true,
      responsibilities: true,
      achievements: true,
    },
  },
} as const;

/** Места работы (на сайте — страница «Проекты»). */
@Injectable()
export class AdminWorkService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly order: ContentOrderService,
  ) {}

  async list(): Promise<AdminWorkDto[]> {
    const rows = await this.prisma.work.findMany({
      orderBy: { position: 'asc' },
      select: workSelect,
    });
    return rows.map(toWorkDto);
  }

  async get(id: string): Promise<AdminWorkDto> {
    const row = await this.prisma.work.findUnique({
      where: { id },
      select: workSelect,
    });
    if (!row) throw notFound();
    return toWorkDto(row);
  }

  async create(input: WorkData): Promise<AdminWorkDto> {
    const { translations, ...data } = input;
    try {
      const row = await this.prisma.work.create({
        data: {
          ...workData(data),
          position: await this.order.nextPosition('work'),
          translations: { create: toTranslationRows(translations) },
        },
        select: workSelect,
      });
      return toWorkDto(row);
    } catch (error) {
      mapPrismaError(error);
    }
  }

  async update(id: string, input: WorkData): Promise<AdminWorkDto> {
    const { translations, ...data } = input;
    try {
      await this.prisma.$transaction([
        this.prisma.work.update({
          where: { id },
          data: workData(data),
        }),
        ...toTranslationRows(translations).map(({ locale, ...text }) =>
          this.prisma.workTranslation.upsert({
            where: { workId_locale: { workId: id, locale } },
            create: { workId: id, locale, ...text },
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
    await this.prisma.work.delete({ where: { id } }).catch(mapPrismaError);
  }

  async reorder(ids: string[]): Promise<AdminWorkDto[]> {
    await this.order.reorder('work', ids);
    return this.list();
  }
}

/** Месяцы из формы ('YYYY-MM') → даты для базы. */
function workData(data: Omit<WorkData, 'translations'>) {
  return {
    ...data,
    startDate: monthToDate(data.startDate),
    endDate: data.endDate ? monthToDate(data.endDate) : null,
  };
}

type WorkRow = Omit<AdminWorkDto, 'startDate' | 'endDate' | 'translations'> & {
  startDate: Date;
  endDate: Date | null;
  translations: Translated<WorkTextDto>;
};

function toWorkDto(row: WorkRow): AdminWorkDto {
  return {
    ...row,
    startDate: dateToMonth(row.startDate),
    endDate: row.endDate && dateToMonth(row.endDate),
    translations: byLocale(row.translations),
  };
}
