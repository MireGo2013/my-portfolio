import createClient from 'openapi-fetch';
import type { ContactMessage } from '@portfolio/shared';
import type { paths } from '@/shared/api/schema';

export type SendResult = 'sent' | 'rate-limited' | 'failed';

/**
 * Сколько ждать ответа. Бесплатный API на Render засыпает после 15 минут
 * простоя и просыпается около минуты: ждём с запасом, но не бесконечно.
 */
export const CONTACT_TIMEOUT_MS = 90_000;

/** Вызывается из браузера, поэтому при любом сбое возвращает результат, а не бросает. */
export async function sendContactMessage(
  baseUrl: string,
  body: ContactMessage,
  { timeoutMs = CONTACT_TIMEOUT_MS }: { timeoutMs?: number } = {},
): Promise<SendResult> {
  const client = createClient<paths>({ baseUrl });

  try {
    const { response } = await client.POST('/api/v1/contact', {
      body,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (response.ok) return 'sent';
    return response.status === 429 ? 'rate-limited' : 'failed';
  } catch {
    return 'failed';
  }
}
