'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { DateInput } from '@/features/admin/messages/date-input';
import {
  filtersToApiQuery,
  hasInvalidPeriod,
  nextSort,
} from '@/features/admin/messages/message-filters';
import {
  fetchMessageCounts,
  fetchMessages,
  messageKeys,
} from '@/features/admin/messages/messages-api';
import { MessagesTable } from '@/features/admin/messages/messages-table';
import { BUTTON_CLASS } from '@/features/admin/messages/messages-ui';
import { Pagination } from '@/features/admin/messages/pagination';
import { SearchBox } from '@/features/admin/messages/search-box';
import { StatusTabs } from '@/features/admin/messages/status-tabs';
import {
  LIST_URL_KEY,
  useMessageFilters,
} from '@/features/admin/messages/use-message-filters';

/**
 * Страница сообщений: фильтры из адреса, запросы к API и связка частей.
 * Сами части — вкладки, поиск, даты, таблица, страницы — в соседних файлах.
 */
export function MessagesView() {
  const [filters, setFilters] = useMessageFilters();
  const invalidPeriod = hasInvalidPeriod(filters);
  const apiQuery = filtersToApiQuery(filters);

  const list = useQuery({
    queryKey: messageKeys.list(apiQuery),
    queryFn: ({ signal }) => fetchMessages(apiQuery, signal),
    enabled: !invalidPeriod,
    // Пока грузится новая страница, показываем старую, а не пустую таблицу
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: messageKeys.counts(),
    queryFn: ({ signal }) => fetchMessageCounts(signal),
  });

  // Карточка сообщения вернёт в список с этими же фильтрами
  useEffect(() => {
    try {
      sessionStorage.setItem(LIST_URL_KEY, window.location.search);
    } catch {
      // Без sessionStorage карточка просто вернёт к списку без фильтров
    }
  }, [filters]);

  // После смены статуса последняя страница могла опустеть. Смотрим только
  // на ответ для текущих фильтров: пока он грузится, list.data — это старая
  // выборка (keepPreviousData), и её число страниц сюда не относится
  const pageCount = list.isPlaceholderData ? undefined : list.data?.pageCount;
  useEffect(() => {
    if (pageCount !== undefined && filters.page > pageCount) {
      setFilters({ page: pageCount }, 'replace');
    }
  }, [pageCount, filters.page, setFilters]);

  const hasFilters = Boolean(
    filters.status || filters.q || filters.from || filters.to,
  );

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Сообщения</h1>

      <StatusTabs
        current={filters.status}
        counts={counts.data}
        onChange={(status) => setFilters({ status })}
      />

      <div className="flex flex-wrap items-end gap-4">
        <SearchBox
          value={filters.q}
          onSearch={(q) => setFilters({ q }, 'replace')}
        />
        <DateInput
          label="С"
          value={filters.from}
          max={filters.to}
          onChange={(from) => setFilters({ from })}
        />
        <DateInput
          label="По"
          value={filters.to}
          min={filters.from}
          onChange={(to) => setFilters({ to })}
        />
        {hasFilters && (
          <button
            type="button"
            className={BUTTON_CLASS}
            onClick={() =>
              setFilters({
                status: undefined,
                q: '',
                from: undefined,
                to: undefined,
              })
            }
          >
            Сбросить фильтры
          </button>
        )}
      </div>

      {invalidPeriod ? (
        <p role="alert" className="text-accent">
          Начало периода позже конца
        </p>
      ) : list.isPending ? (
        <p className="text-muted">Загружаем сообщения…</p>
      ) : list.isError ? (
        <div role="alert" className="flex items-center gap-4">
          <p className="text-accent">Не удалось загрузить сообщения</p>
          <button
            type="button"
            className={BUTTON_CLASS}
            onClick={() => void list.refetch()}
          >
            Повторить
          </button>
        </div>
      ) : list.data.items.length === 0 ? (
        <p className="text-muted">
          {hasFilters ? 'Ничего не найдено' : 'Сообщений пока нет'}
        </p>
      ) : (
        <>
          <MessagesTable
            items={list.data.items}
            filters={filters}
            onSort={(sort) => setFilters(nextSort(filters, sort))}
            busy={list.isFetching}
          />
          <Pagination
            page={list.data.page}
            pageCount={list.data.pageCount}
            total={list.data.total}
            pageSize={filters.pageSize}
            onPage={(page) => setFilters({ page })}
            onPageSize={(pageSize) => setFilters({ pageSize })}
          />
        </>
      )}
    </section>
  );
}
