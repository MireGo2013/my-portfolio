'use client';

import { TextField } from '@/features/admin/content/form/fields';

/** Адрес записи: общий для мест работы, проектов и групп стека. */
export function SlugField() {
  return (
    <TextField
      name="slug"
      label="Адрес (slug)"
      hint="Латиница, цифры и дефисы: gazprombank-leasing"
    />
  );
}
