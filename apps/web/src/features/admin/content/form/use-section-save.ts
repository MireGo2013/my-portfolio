'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';
import {
  contentKeys,
  sections,
  type ListSection,
} from '@/features/admin/content/content-api';
import { useSave } from '@/features/admin/content/form/use-save';
import { CONTENT_PATHS } from '@/features/admin/shell/paths';

/** id из ответа не входит в тело запроса: форма хранит только поля записи. */
export function withoutId<T extends { id: string }>({ id, ...rest }: T) {
  return rest;
}

/** Отметка в адресе: запись только что создана, покажи «Сохранено». */
const CREATED_PARAM = 'created';

/**
 * Сохранение записи раздела (места работы, проекты, стек).
 *
 * Создание и правка устроены одинаково: новая запись после сохранения
 * открывается по своему адресу, существующая остаётся на месте.
 *
 * На новом адресе форма собирается заново и забывает, что сохранение прошло.
 * Поэтому передаём это через ?created=1, а саму запись кладём в кэш заранее:
 * страница откроется сразу, без загрузки.
 */
export function useSectionSave<
  S extends ListSection,
  TInput extends FieldValues,
  TOutput,
>(
  section: S,
  id: string | undefined,
  form: UseFormReturn<TInput, unknown, TOutput>,
  toValues: (record: never) => TInput,
) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const justCreated = useSearchParams().get(CREATED_PARAM) === '1';

  // Отметка нужна один раз: после перезагрузки «Сохранено» было бы неправдой
  useEffect(() => {
    if (justCreated) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [justCreated]);

  const api = sections[section] as unknown as {
    create: (body: TOutput) => Promise<{ id: string }>;
    update: (id: string, body: TOutput) => Promise<{ id: string }>;
  };
  return useSave(form, {
    save: (values) => (id ? api.update(id, values) : api.create(values)),
    invalidate: [
      contentKeys.list(section),
      ...(id ? [contentKeys.item(section, id)] : []),
    ],
    initialStatus: justCreated ? 'saved' : null,
    onSaved: (saved) => {
      if (id) {
        form.reset(toValues(saved as never));
        return;
      }
      queryClient.setQueryData(contentKeys.item(section, saved.id), saved);
      router.replace(
        `${CONTENT_PATHS[section]}/${saved.id}?${CREATED_PARAM}=1`,
      );
    },
  });
}
