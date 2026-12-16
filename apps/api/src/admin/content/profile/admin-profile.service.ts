import { Injectable } from '@nestjs/common';
import type { ProfileData } from '@portfolio/shared';
import { notFound } from '../../../common/prisma-errors.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import type { AdminProfileDto } from '../admin-content.dto.js';
import { byLocale, toTranslationRows } from '../content-helpers.js';

/** Профиль: одна запись (id = 1) и её тексты на всех языках. */
@Injectable()
export class AdminProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<AdminProfileDto> {
    const profile = await this.prisma.profile.findUnique({
      where: { id: 1 },
      include: {
        translations: {
          select: {
            locale: true,
            fullName: true,
            shortName: true,
            summary: true,
            about: true,
          },
        },
      },
    });
    if (!profile) throw notFound();
    const { id, translations, ...shared } = profile;
    return { ...shared, translations: byLocale(translations) };
  }

  async update(input: ProfileData): Promise<AdminProfileDto> {
    const { translations, ...shared } = input;
    await this.prisma.$transaction([
      this.prisma.profile.upsert({
        where: { id: 1 },
        create: { id: 1, ...shared },
        update: shared,
      }),
      ...toTranslationRows(translations).map(({ locale, ...text }) =>
        this.prisma.profileTranslation.upsert({
          where: { profileId_locale: { profileId: 1, locale } },
          create: { profileId: 1, locale, ...text },
          update: text,
        }),
      ),
    ]);
    return this.get();
  }
}
