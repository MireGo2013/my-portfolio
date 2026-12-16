import { MESSAGE_STATUSES, type MessageStatus } from '@portfolio/shared';
import { STATUS_TAB_LABELS } from '@/features/admin/messages/message-status';

/** Вкладки «Все» и статусы со счётчиками. */
export function StatusTabs({
  current,
  counts,
  onChange,
}: {
  current: MessageStatus | undefined;
  counts: Record<MessageStatus | 'total', number> | undefined;
  onChange: (status: MessageStatus | undefined) => void;
}) {
  const tabs: {
    status: MessageStatus | undefined;
    label: string;
    count?: number;
  }[] = [
    { status: undefined, label: 'Все', count: counts?.total },
    ...MESSAGE_STATUSES.map((status) => ({
      status,
      label: STATUS_TAB_LABELS[status],
      count: counts?.[status],
    })),
  ];

  return (
    <div role="group" aria-label="Статус" className="flex flex-wrap gap-2">
      {tabs.map(({ status, label, count }) => (
        <button
          key={label}
          type="button"
          aria-pressed={current === status}
          onClick={() => onChange(status)}
          className="rounded-sm border border-line px-3 py-1.5 text-sm transition-colors hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
        >
          {label}
          {count !== undefined && (
            // Пробел текстом, а не отступом: так он есть и в доступном имени кнопки
            <span className="opacity-70"> {count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
