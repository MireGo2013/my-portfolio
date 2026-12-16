import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { ContentOrderService } from './content-order.service.js';
import { AdminCvController } from './cv/cv.controller.js';
import { AdminCvService } from './cv/admin-cv.service.js';
import { AdminProfileController } from './profile/profile.controller.js';
import { AdminProfileService } from './profile/admin-profile.service.js';
import { AdminProjectsController } from './projects/projects.controller.js';
import { AdminProjectsService } from './projects/admin-projects.service.js';
import { AdminSkillsController } from './skills/skills.controller.js';
import { AdminSkillsService } from './skills/admin-skills.service.js';
import { AdminWorkController } from './work/work.controller.js';
import { AdminWorkService } from './work/admin-work.service.js';

/**
 * Редактирование публичного контента. В отличие от публичных разделов
 * (content/*), тексты отдаются сразу на всех языках: в форме они стоят рядом.
 * У каждого раздела свой контроллер и сервис, порядок записей — общий.
 */
@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [
    AdminProfileController,
    AdminWorkController,
    AdminProjectsController,
    AdminSkillsController,
    AdminCvController,
  ],
  providers: [
    ContentOrderService,
    AdminProfileService,
    AdminWorkService,
    AdminProjectsService,
    AdminSkillsService,
    AdminCvService,
  ],
})
export class AdminContentModule {}
