'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  skillCategoryInputSchema,
  type SkillCategoryData,
  type SkillCategoryInput,
} from '@portfolio/shared';
import { FormProvider, useForm } from 'react-hook-form';
import type { AdminSkillCategory } from '@/features/admin/content/content-api';
import {
  ListField,
  Localized,
  SaveBar,
  TextField,
} from '@/features/admin/content/form/fields';
import { SlugField } from '@/features/admin/content/form/slug-field';
import {
  useSectionSave,
  withoutId,
} from '@/features/admin/content/form/use-section-save';

const skillCategoryValues = (record: AdminSkillCategory): SkillCategoryInput =>
  withoutId(record);

/** Группа стека и навыки в ней. */
export function SkillCategoryForm({ record }: { record?: AdminSkillCategory }) {
  const form = useForm<SkillCategoryInput, unknown, SkillCategoryData>({
    resolver: zodResolver(skillCategoryInputSchema),
    defaultValues: record
      ? skillCategoryValues(record)
      : {
          slug: '',
          translations: { ru: { name: '' }, en: { name: '' } },
          skills: [],
        },
  });
  const { onSubmit, pending, status } = useSectionSave(
    'skills',
    record?.id,
    form,
    skillCategoryValues,
  );

  return (
    <FormProvider {...form}>
      <form
        onSubmit={(event) => void onSubmit(event)}
        noValidate
        className="flex flex-col gap-6"
      >
        <div className="max-w-md">
          <SlugField />
        </div>
        <Localized>
          {(_locale, t) => (
            <TextField name={`${t}.name`} label="Название группы" />
          )}
        </Localized>
        <ListField
          name="skills"
          label="Навыки"
          hint="По одному на строку, в порядке показа на сайте"
          rows={10}
        />
        <SaveBar pending={pending} status={status} />
      </form>
    </FormProvider>
  );
}
