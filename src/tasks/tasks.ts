import {
  BadRequestException, Body, Controller, Delete, ForbiddenException, Get,
  Inject, Injectable, NotFoundException, Param, Patch, Post, Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { randomUUID } from 'crypto';
import { CurrentUser, Roles } from '../common/decorators';
import { paginate, PaginationQueryDto } from '../common/pagination';
import { JwtPayload, Task } from '../common/types';
import { STUDIO_REPOSITORY, StudioRepository } from '../store/repository';

const STATUSES = ['todo', 'in_progress', 'review', 'done'] as const;
const PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

export class CreateTaskDto {
  @ApiProperty({ example: 'Implement product search API' }) @IsString() @MinLength(3) title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty({ example: 'prj_storefront' }) @IsString() projectId: string;
  @ApiPropertyOptional({ example: 'usr_member2' }) @IsOptional() @IsString() assigneeId?: string;
  @ApiPropertyOptional({ enum: STATUSES }) @IsOptional() @IsIn(STATUSES) status?: Task['status'];
  @ApiPropertyOptional({ enum: PRIORITIES }) @IsOptional() @IsIn(PRIORITIES) priority?: Task['priority'];
  @ApiPropertyOptional({ example: '2027-01-15T00:00:00.000Z' }) @IsOptional() @IsString() dueDate?: string;
}

export class UpdateTaskDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(3) title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() assigneeId?: string;
  @ApiPropertyOptional({ enum: STATUSES }) @IsOptional() @IsIn(STATUSES) status?: Task['status'];
  @ApiPropertyOptional({ enum: PRIORITIES }) @IsOptional() @IsIn(PRIORITIES) priority?: Task['priority'];
  @ApiPropertyOptional() @IsOptional() @IsString() dueDate?: string;
}

@Injectable()
export class TasksService {
  constructor(@Inject(STUDIO_REPOSITORY) private readonly repo: StudioRepository) {}

  list(query: PaginationQueryDto & {
    status?: string; priority?: string; projectId?: string; assigneeId?: string;
  }) {
    let tasks = [...this.repo.tasks.values()];
    if (query.status) tasks = tasks.filter((t) => t.status === query.status);
    if (query.priority) tasks = tasks.filter((t) => t.priority === query.priority);
    if (query.projectId) tasks = tasks.filter((t) => t.projectId === query.projectId);
    if (query.assigneeId) tasks = tasks.filter((t) => t.assigneeId === query.assigneeId);
    return paginate(tasks as unknown as Record<string, unknown>[], query, ['title', 'description']);
  }

  get(id: string) {
    const task = this.repo.tasks.get(id);
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  create(dto: CreateTaskDto, actor: JwtPayload) {
    if (!this.repo.projects.has(dto.projectId)) {
      throw new BadRequestException(`Project ${dto.projectId} does not exist`);
    }
    if (dto.assigneeId && !this.repo.users.has(dto.assigneeId)) {
      throw new BadRequestException(`Assignee ${dto.assigneeId} does not exist`);
    }
    const task: Task = {
      id: `tsk_${randomUUID().slice(0, 8)}`,
      title: dto.title, description: dto.description ?? '',
      projectId: dto.projectId, assigneeId: dto.assigneeId ?? null,
      status: dto.status ?? 'todo', priority: dto.priority ?? 'medium',
      dueDate: dto.dueDate ?? null,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    this.repo.tasks.set(task.id, task);
    if (task.assigneeId && task.assigneeId !== actor.sub) {
      const id = `ntf_${randomUUID().slice(0, 8)}`;
      this.repo.notifications.set(id, {
        id, userId: task.assigneeId, type: 'task_assigned',
        title: 'New task assigned',
        message: `${actor.name} assigned you "${task.title}".`,
        read: false, createdAt: new Date().toISOString(),
      });
    }
    return task;
  }

  update(id: string, dto: UpdateTaskDto, actor: JwtPayload) {
    const task = this.repo.tasks.get(id);
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    // Members may only move their own tasks; managers/admins may edit any.
    if (actor.role === 'member' && task.assigneeId !== actor.sub) {
      throw new ForbiddenException('Members can only update tasks assigned to them');
    }
    Object.assign(task, dto, { updatedAt: new Date().toISOString() });
    return task;
  }

  remove(id: string) {
    if (!this.repo.tasks.delete(id)) throw new NotFoundException(`Task ${id} not found`);
    return { message: `Task ${id} deleted` };
  }
}

@ApiTags('Tasks')
@ApiBearerAuth()
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get() @ApiOperation({ summary: 'List tasks — pagination, search, status/priority/project/assignee filters, sorting' })
  list(@Query() query: PaginationQueryDto & { status?: string; priority?: string; projectId?: string; assigneeId?: string }) {
    return this.tasks.list(query);
  }

  @Get(':id') @ApiOperation({ summary: 'Get one task' })
  get(@Param('id') id: string) { return this.tasks.get(id); }

  @Post() @Roles('admin', 'manager', 'member')
  @ApiOperation({ summary: 'Create a task; the assignee gets an in-app notification' })
  create(@Body() dto: CreateTaskDto, @CurrentUser() user: JwtPayload) {
    return this.tasks.create(dto, user);
  }

  @Patch(':id') @Roles('admin', 'manager', 'member')
  @ApiOperation({ summary: 'Update a task (members: own tasks only)' })
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @CurrentUser() user: JwtPayload) {
    return this.tasks.update(id, dto, user);
  }

  @Delete(':id') @Roles('admin', 'manager')
  @ApiOperation({ summary: 'Delete a task (admin/manager)' })
  remove(@Param('id') id: string) { return this.tasks.remove(id); }
}
