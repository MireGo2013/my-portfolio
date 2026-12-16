import { MESSAGE_PAGE_SIZES } from '@portfolio/shared';
import { useId } from 'react';
import type { MessageFilters } from '@/features/admin/messages/message-filters';
import {
  BUTTON_CLASS,
  CONTROL_CLASS,
} from '@/features/admin/messages/messages-ui';

/** «Назад», «Вперёд», номер страницы и выбор размера страницы. */
export function Pagination({
  page,
  pageCount,
  total,
  pageSize,
  onPage,
  onPageSize,
}: {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  onPage: (page: number) => void;
  onPageSize: (size: MessageFilters['pageSize']) => void;
}) {
  const id = useId();
  return (
    <nav
      aria-label="Страницы"
      className="flex flex-wrap items-center gap-4 text-sm"
    >
      <button
        type="button"
        className={BUTTON_CLASS}
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        Назад
      </button>
      <span>
        Страница {page} из {pageCount} · всего {total}
      </span>
      <button
        type="button"
        className={BUTTON_CLASS}
        disabled={page >= pageCount}
        onClick={() => onPage(page + 1)}
      >
        Вперёд
      </button>
      <label htmlFor={id} className="ml-auto text-muted">
        На странице
      </label>
      <select
        id={id}
        value={pageSize}
        onChange={(event) =>
          onPageSize(Number(event.target.value) as MessageFilters['pageSize'])
        }
        className={CONTROL_CLASS}
      >
        {MESSAGE_PAGE_SIZES.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </nav>
  );
}
