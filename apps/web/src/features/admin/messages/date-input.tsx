import { useId } from 'react';
import { CONTROL_CLASS } from '@/features/admin/messages/messages-ui';

/** Дата начала или конца периода. Пустое поле — undefined, без фильтра. */
export function DateInput({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string | undefined;
  min?: string;
  max?: string;
  onChange: (value: string | undefined) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value ?? ''}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value || undefined)}
        className={CONTROL_CLASS}
      />
    </div>
  );
}
