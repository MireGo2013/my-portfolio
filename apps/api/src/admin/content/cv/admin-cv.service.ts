import { Injectable } from '@nestjs/common';
import type { Locale } from '@portfolio/shared';
import { notFound } from '../../../common/prisma-errors.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { AdminCvDto } from '../admin-content.dto.js';
import { byLocale } from '../content-helpers.js';

/**
 * Адреса загруженных резюме (profile_translations.cv_url). Сам файл загружает
 * и удаляет сервер сайта: доступ к хранилищу Blob есть только у него.
 */
@Injectable()
export class AdminCvService {
  constructor(private readonly prisma: PrismaService) {}

  /** null — сайт отдаёт PDF из сборки. */
  async get(): Promise<AdminCvDto> {
    const rows = await this.prisma.profileTranslation.findMany({
      where: { profileId: 1 },
      select: { locale: true, cvUrl: true },
    });
    const urls = byLocale(rows);
    return { ru: urls.ru.cvUrl, en: urls.en.cvUrl };
  }

  /**
   * Ставит или снимает адрес резюме на одном языке. Возвращает и прежний
   * адрес, чтобы сайт мог удалить старый файл.
   */
  async set(
    locale: Locale,
    url: string | null,
  ): Promise<AdminCvDto & { previous: string | null }> {
    // Прочитать прежний адрес и записать новый — одной транзакцией с блокировкой
    // строки. Без неё две загрузки разом прочитали бы одинаковый previous,
    // и файл одной из них никто бы не удалил
    const previous = await this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<{ cv_url: string | null }[]>`
        SELECT cv_url FROM profile_translations
        WHERE profile_id = 1 AND locale = ${locale}::"Locale"
        FOR UPDATE`;
      const [current] = rows;
      if (!current) throw notFound('Профиль ещё не заполнен');
      await tx.profileTranslation.update({
        where: { profileId_locale: { profileId: 1, locale } },
        data: { cvUrl: url },
      });
      return current.cv_url;
    });
    return { ...(await this.get()), previous };
  }
}
