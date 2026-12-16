import type { MessageSortField } from '@portfolio/shared';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { MessageFilters } from '@/features/admin/messages/message-filters';
import {
  formatMessageDate,
  STATUS_LABELS,
} from '@/features/admin/messages/message-status';
import type { Message } from '@/features/admin/messages/messages-api';

const COLUMNS: { field: MessageSortField; label: string }[] = [
  { field: 'createdAt', label: 'Дата' },
  { field: 'name', label: 'Имя' },
  { field: 'email', label: 'Почта' },
];

/** Таблица сообщений. Новые выделены жирным, заголовки сортируют. */
export function MessagesTable({
  items,
  filters,
  onSort,
  busy,
}: {
  items: Message[];
  filters: MessageFilters;
  onSort: (field: MessageSortField) => void;
  busy: boolean;
}) {
  const sortHeader = (field: MessageSortField, label: ReactNode) => {
    const active = filters.sort === field;
    return (
      <th
        key={field}
        scope="col"
        aria-sort={
          active
            ? filters.order === 'asc'
              ? 'ascending'
              : 'descending'
            : 'none'
        }
        className="px-3 py-2 font-medium"
      >
        <button
          type="button"
          onClick={() => onSort(field)}
          className="flex items-center gap-1 hover:text-accent"
        >
          {label}
          <span aria-hidden="true" className="text-muted">
            {active ? (filters.order === 'asc' ? '↑' : '↓') : '↕'}
          </span>
        </button>
      </th>
    );
  };

  return (
    <div
      className="overflow-x-auto transition-opacity aria-busy:opacity-60"
      aria-busy={busy}
    >
      <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
        <thead className="border-b border-line text-muted">
          <tr>
            {COLUMNS.map(({ field, label }) => sortHeader(field, label))}
            <th scope="col" className="px-3 py-2 font-medium">
              Сообщение
            </th>
            {sortHeader('status', 'Статус')}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.id}
              className={`border-b border-line/60 ${item.status === 'NEW' ? 'font-semibold' : ''}`}
            >
              <td className="whitespace-nowrap px-3 py-2 text-muted">
                {formatMessageDate(item.createdAt)}
              </td>
              <td className="px-3 py-2">
                <Link
                  href={`/admin/messages/${item.id}`}
                  className="underline decoration-line underline-offset-4 hover:text-accent hover:decoration-accent"
                >
                  {item.name}
                </Link>
              </td>
              <td className="px-3 py-2 break-all">{item.email}</td>
              <td className="max-w-xs px-3 py-2">
                <span className="line-clamp-1 font-normal text-muted">
                  {item.message}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-2">
                {STATUS_LABELS[item.status]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
