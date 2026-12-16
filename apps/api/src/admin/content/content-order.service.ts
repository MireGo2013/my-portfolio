import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { assertSameIds } from './content-helpers.js';

/** Разделы, у которых записи идут в заданном порядке (поле position). */
export type OrderedModel = 'work' | 'project' | 'skillCategory';

/**
 * Порядок записей в разделе. Общий для мест работы, проектов и групп стека:
 * у всех трёх моделей одинаковые поля id и position.
 */
@Injectable()
export class ContentOrderService {
  constructor(private readonly prisma: PrismaService) {}

  /** Новая запись встаёт в конец раздела. */
  async nextPosition(model: OrderedModel): Promise<number> {
    const { _max } = await this.delegate(model).aggregate({
      _max: { position: true },
    });
    return (_max.position ?? -1) + 1;
  }

  /** Новый порядок должен перечислить ровно те записи, что есть в разделе. */
  async reorder(model: OrderedModel, ids: string[]): Promise<void> {
    const delegate = this.delegate(model);
    const existing = await delegate.findMany({ select: { id: true } });
    assertSameIds(
      existing.map((row) => row.id),
      ids,
    );
    // Позиции не уникальны в схеме, поэтому их можно переписать по одной
    await this.prisma.$transaction(
      ids.map((id, position) =>
        delegate.update({ where: { id }, data: { position } }),
      ),
    );
  }

  private delegate(model: OrderedModel) {
    // Делегаты Prisma разных моделей несовместимы по типам, хотя нужные
    // методы у них одинаковые. Сужаем до общего минимума
    return this.prisma[model] as unknown as {
      aggregate(args: {
        _max: { position: true };
      }): Promise<{ _max: { position: number | null } }>;
      findMany(args: { select: { id: true } }): Promise<{ id: string }[]>;
      update(args: {
        where: { id: string };
        data: { position: number };
      }): ReturnType<PrismaService['work']['update']>;
    };
  }
}
