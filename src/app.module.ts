import { Module, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { ClientsController, ClientsService } from './clients/clients';
import { JwtAuthGuard, RolesGuard } from './common/guards';
import { LoggingInterceptor } from './common/http';
import { FilesController, FilesService } from './files/files';
import { HealthController, HealthService } from './health/health';
import { LandingController } from './landing';
import {
  NotificationsController,
  NotificationsService,
} from './notifications/notifications';
import { ProjectsController, ProjectsService } from './projects/projects';
import { StoreModule } from './store/store.module';
import { TasksController, TasksService } from './tasks/tasks';
import { UsersController, UsersService } from './users/users';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // 120 requests / minute / IP — generous for a demo, stops abuse loops.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    StoreModule,
    AuthModule,
  ],
  controllers: [
    LandingController,
    HealthController,
    UsersController,
    ClientsController,
    ProjectsController,
    TasksController,
    NotificationsController,
    FilesController,
  ],
  providers: [
    UsersService,
    ClientsService,
    ProjectsService,
    TasksService,
    NotificationsService,
    FilesService,
    HealthService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}

// Landing page lives at GET / — everything else is under /api.
export const GLOBAL_PREFIX_EXCLUDE = [{ path: '/', method: RequestMethod.GET }];
