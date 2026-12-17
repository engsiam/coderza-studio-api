import {
  Body, Controller, Get, Inject, Injectable, NotFoundException, Param,
  Patch, Post, Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsIn, IsString, MinLength } from 'class-validator';
import { randomUUID } from 'crypto';
import { CurrentUser, Roles } from '../common/decorators';
import { paginate, PaginationQueryDto } from '../common/pagination';
import { AppNotification, JwtPayload } from '../common/types';
import { STUDIO_REPOSITORY, StudioRepository } from '../store/repository';

export class CreateNotificationDto {
  @ApiProperty({ example: 'usr_member' }) @IsString() userId: string;
  @ApiProperty({ enum: ['task_assigned', 'project_update', 'system'] })
  @IsIn(['task_assigned', 'project_update', 'system']) type: AppNotification['type'];
  @ApiProperty({ example: 'Sprint review moved' }) @IsString() @MinLength(2) title: string;
  @ApiProperty({ example: 'Sprint review is now Friday 15:00.' }) @IsString() message: string;
}

@Injectable()
export class NotificationsService {
  constructor(@Inject(STUDIO_REPOSITORY) private readonly repo: StudioRepository) {}

  listMine(userId: string, query: PaginationQueryDto & { unread?: string }) {
    let items = [...this.repo.notifications.values()].filter((n) => n.userId === userId);
    if (query.unread === 'true') items = items.filter((n) => !n.read);
    const result = paginate(items as unknown as Record<string, unknown>[], query, ['title', 'message']);
    return { ...result, unreadCount: items.filter((n) => !n.read).length };
  }

  markRead(userId: string, id: string) {
    const item = this.repo.notifications.get(id);
    if (!item || item.userId !== userId) {
      throw new NotFoundException(`Notification ${id} not found`);
    }
    item.read = true;
    return item;
  }

  markAllRead(userId: string) {
    let count = 0;
    for (const item of this.repo.notifications.values()) {
      if (item.userId === userId && !item.read) { item.read = true; count++; }
    }
    return { message: `${count} notification(s) marked as read` };
  }

  create(dto: CreateNotificationDto) {
    if (!this.repo.users.has(dto.userId)) {
      throw new NotFoundException(`User ${dto.userId} not found`);
    }
    const item: AppNotification = {
      id: `ntf_${randomUUID().slice(0, 8)}`, ...dto, read: false,
      createdAt: new Date().toISOString(),
    };
    this.repo.notifications.set(item.id, item);
    return item;
  }
}

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get() @ApiOperation({ summary: 'My notifications (paginated, ?unread=true filter)' })
  list(@CurrentUser() user: JwtPayload, @Query() query: PaginationQueryDto & { unread?: string }) {
    return this.notifications.listMine(user.sub, query);
  }

  @Patch('read-all') @ApiOperation({ summary: 'Mark all my notifications as read' })
  readAll(@CurrentUser() user: JwtPayload) { return this.notifications.markAllRead(user.sub); }

  @Patch(':id/read') @ApiOperation({ summary: 'Mark one notification as read' })
  read(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.notifications.markRead(user.sub, id);
  }

  @Post() @Roles('admin', 'manager')
  @ApiOperation({ summary: 'Send a notification to a user (admin/manager)' })
  create(@Body() dto: CreateNotificationDto) { return this.notifications.create(dto); }
}
