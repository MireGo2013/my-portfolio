'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  PROJECT_KINDS,
  projectInputSchema,
  type ProjectData,
  type ProjectInput,
} from '@portfolio/shared';
import { useId } from 'react';
import { FormProvider, useForm, useFormContext } from 'react-hook-form';
import { INPUT_CLASS } from '@/shared/ui/form-field';
import type { AdminProject } from '@/features/admin/content/content-api';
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

const KIND_LABELS: Record<(typeof PROJECT_KINDS)[number], string> = {
  OPEN_SOURCE: 'Открытый проект',
  FREELANCE: 'Фриланс',
};

const projectValues = (record: AdminProject): ProjectInput => withoutId(record);

function KindField() {
  const id = useId();
  const { register } = useFormContext();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        Тип
      </label>
      <select id={id} {...register('kind')} className={INPUT_CLASS}>
        {PROJECT_KINDS.map((kind) => (
          <option key={kind} value={kind}>
            {KIND_LABELS[kind]}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Открытый проект или фриланс (API /projects, на сайте — страница «Опыт»). */
export function ProjectForm({ record }: { record?: AdminProject }) {
  const form = useForm<ProjectInput, unknown, ProjectData>({
    resolver: zodResolver(projectInputSchema),
    defaultValues: record
      ? projectValues(record)
      : {
          slug: '',
          kind: 'OPEN_SOURCE',
          stack: [],
          repoUrl: null,
          liveUrl: null,
          translations: {
            ru: { name: '', description: '' },
            en: { name: '', description: '' },
          },
        },
  });
  const { onSubmit, pending, status } = useSectionSave(
    'projects',
    record?.id,
    form,
    projectValues,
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
          <KindField />
          <TextField
            name="repoUrl"
            label="Код"
            type="url"
            hint="Можно оставить пустым"
          />
          <TextField
            name="liveUrl"
            label="Сайт"
            type="url"
            hint="Можно оставить пустым"
          />
        </div>
        <ListField name="stack" label="Стек" rows={5} />

        <Localized>
          {(_locale, t) => (
            <>
              <TextField name={`${t}.name`} label="Название" />
              <TextAreaField name={`${t}.description`} label="Описание" />
            </>
          )}
        </Localized>

        <SaveBar pending={pending} status={status} />
      </form>
    </FormProvider>
  );
}
