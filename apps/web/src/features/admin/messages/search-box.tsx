import { MESSAGES_QUERY_LIMITS } from '@portfolio/shared';
import { useEffect, useEffectEvent, useId, useState } from 'react';
import { CONTROL_CLASS } from '@/features/admin/messages/messages-ui';

/** Поиск по сообщениям: запрос уходит после паузы в наборе. */
export function SearchBox({
  value,
  onSearch,
}: {
  value: string;
  onSearch: (q: string) => void;
}) {
  const id = useId();
  const [text, setText] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  // Что поле само отправило в адрес и ещё не получило обратно
  const [sent, setSent] = useState<string | null>(null);

  // Адрес сменился. Если это вернулось наше же значение, поле не трогаем:
  // пока адрес обновлялся, человек мог допечатать ещё буквы. Если значение
  // чужое (кнопка «Назад», «Сбросить фильтры»), поле следует за адресом.
  // Сравниваем прямо в рендере, а не в эффекте: так не будет кадра со старым текстом
  if (value !== prevValue) {
    setPrevValue(value);
    if (value === sent) setSent(null);
    else setText(value);
  }

  // onSearch родитель создаёт заново на каждом рендере. Будь он в зависимостях,
  // любой рендер родителя (пришёл ответ, обновился счётчик) сбрасывал бы таймер.
  // useEffectEvent даёт функцию, которая всегда видит свежий onSearch,
  // но сама не меняется и в зависимости не нужна
  const search = useEffectEvent((q: string) => {
    setSent(q);
    onSearch(q);
  });

  // Запрос уходит, когда пауза в наборе дольше 300 мс, а не на каждую букву
  useEffect(() => {
    if (text === value) return;
    const timer = setTimeout(() => search(text), 300);
    return () => clearTimeout(timer);
  }, [text, value]);

  return (
    <div className="flex min-w-60 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-muted">
        Поиск
      </label>
      <input
        id={id}
        type="search"
        value={text}
        // Длиннее адрес не примет: схема фильтров сбросила бы запрос в пустой
        maxLength={MESSAGES_QUERY_LIMITS.searchMax}
        onChange={(event) => setText(event.target.value)}
        placeholder="Имя, почта или текст"
        className={CONTROL_CLASS}
      />
    </div>
  );
}
