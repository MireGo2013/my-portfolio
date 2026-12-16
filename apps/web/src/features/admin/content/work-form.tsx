'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  workInputSchema,
  type WorkData,
  type WorkInput,
} from '@portfolio/shared';
import { FormProvider, useForm } from 'react-hook-form';
import type { AdminWork } from '@/features/admin/content/content-api';
import {
  ListField,
  Localized,
  SaveBar,
  TextAreaField,
  TextField,
} from '@/features/admin/content/form/fields';
import { SlugField } from '@/features/admin/content/form/slug-field';
import {
  useSectionSave,
  withoutId,
} from '@/features/admin/content/form/use-section-save';

/** Пустая строка в поле месяца — «по настоящее время». */
const monthOrNull = { setValueAs: (value: unknown) => value || null };

const EMPTY_WORK_TEXT = {
  company: null,
  project: '',
  summary: '',
  responsibilities: [],
  achievements: [],
};

const workValues = (record: AdminWork): WorkInput => withoutId(record);

/** Место работы (API /work, на сайте — страница «Проекты»). */
export function WorkForm({ record }: { record?: AdminWork }) {
  const form = useForm<WorkInput, unknown, WorkData>({
    resolver: zodResolver(workInputSchema),
    defaultValues: record
      ? workValues(record)
      : {
          slug: '',
          role: '',
          startDate: '',
          endDate: null,
          stack: [],
          translations: {
            ru: EMPTY_WORK_TEXT,
            en: EMPTY_WORK_TEXT,
          },
        },
  });
  const { onSubmit, pending, status } = useSectionSave(
    'work',
    record?.id,
    form,
    workValues,
  );

  return (
    <FormProvider {...form}>
      <form
        onSubmit={(event) => void onSubmit(event)}
        noValidate
        className="flex flex-col gap-6"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <SlugField />
          <TextField name="role" label="Роль" />
          <TextField
            name="startDate"
            label="Начало"
            type="month"
            placeholder="ГГГГ-ММ"
          />
          <TextField
            name="endDate"
            label="Конец"
            type="month"
            placeholder="ГГГГ-ММ"
            hint="Пусто — работа продолжается"
            options={monthOrNull}
          />
        </div>
        <ListField name="stack" label="Стек" rows={6} />

        <Localized>
          {(_locale, t) => (
            <>
              <TextField
                name={`${t}.company`}
                label="Компания"
                hint="Можно оставить пустой"
              />
              <TextField name={`${t}.project`} label="Проект" />
              <TextAreaField name={`${t}.summary`} label="Описание" />
              <ListField
                name={`${t}.responsibilities`}
                label="Обязанности"
                rows={6}
              />
              <ListField
                name={`${t}.achievements`}
                label="Достижения"
                rows={6}
              />
            </>
          )}
        </Localized>

        <SaveBar pending={pending} status={status} />
      </form>
    </FormProvider>
  );
}
