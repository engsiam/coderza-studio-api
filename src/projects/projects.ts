import {
  BadRequestException, Body, Controller, Delete, Get, Inject, Injectable,
  NotFoundException, Param, Patch, Post, Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsArray, IsIn, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { randomUUID } from 'crypto';
import { CurrentUser, Roles } from '../common/decorators';
import { paginate, PaginationQueryDto } from '../common/pagination';
import { JwtPayload, Project } from '../common/types';
import { STUDIO_REPOSITORY, StudioRepository } from '../store/repository';

const STATUSES = ['planning', 'active', 'on_hold', 'completed'] as const;
const PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

export class CreateProjectDto {
  @ApiProperty({ example: 'Northwind Storefront Rebuild' }) @IsString() @MinLength(3) name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty({ example: 'cli_northwind' }) @IsString() clientId: string;
  @ApiPropertyOptional({ enum: STATUSES }) @IsOptional() @IsIn(STATUSES) status?: Project['status'];
  @ApiPropertyOptional({ enum: PRIORITIES }) @IsOptional() @IsIn(PRIORITIES) priority?: Project['priority'];
  @ApiPropertyOptional({ example: 48000 }) @IsOptional() @IsNumber() @Min(0) budget?: number;
  @ApiPropertyOptional({ example: '2027-02-01T00:00:00.000Z' }) @IsOptional() @IsString() deadline?: string;
  @ApiPropertyOptional({ example: ['usr_member'] }) @IsOptional() @IsArray() @IsString({ each: true }) memberIds?: string[];
}

export class UpdateProjectDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(3) name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ enum: STATUSES }) @IsOptional() @IsIn(STATUSES) status?: Project['status'];
  @ApiPropertyOptional({ enum: PRIORITIES }) @IsOptional() @IsIn(PRIORITIES) priority?: Project['priority'];
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) budget?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() deadline?: string;
  @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true }) memberIds?: string[];
}

@Injectable()
export class ProjectsService {
  constructor(@Inject(STUDIO_REPOSITORY) private readonly repo: StudioRepository) {}

  list(query: PaginationQueryDto & { status?: string; clientId?: string; priority?: string }) {
    let projects = [...this.repo.projects.values()].map((p) => this.withProgress(p));
    if (query.status) projects = projects.filter((p) => p.status === query.status);
    if (query.clientId) projects = projects.filter((p) => p.clientId === query.clientId);
    if (query.priority) projects = projects.filter((p) => p.priority === query.priority);
    return paginate(projects as unknown as Record<string, unknown>[], query, ['name', 'description']);
  }

  get(id: string) {
    const project = this.repo.projects.get(id);
    if (!project) throw new NotFoundException(`Project ${id} not found`);
    const tasks = [...this.repo.tasks.values()].filter((t) => t.projectId === id);
    return { ...this.withProgress(project), tasks };
  }

  create(dto: CreateProjectDto, actor: JwtPayload) {
    if (!this.repo.clients.has(dto.clientId)) {
      throw new BadRequestException(`Client ${dto.clientId} does not exist`);
    }
    const project: Project = {
      id: `prj_${randomUUID().slice(0, 8)}`,
      name: dto.name, description: dto.description ?? '', clientId: dto.clientId,
      status: dto.status ?? 'planning', priority: dto.priority ?? 'medium',
      budget: dto.budget ?? 0,
      deadline: dto.deadline ?? new Date(Date.now() + 30 * 86400000).toISOString(),
      memberIds: dto.memberIds ?? [], createdAt: new Date().toISOString(),
    };
    this.repo.projects.set(project.id, project);
    this.notifyMembers(project, 'project_update', 'New project created',
      `${actor.name} created "${project.name}".`);
    return this.withProgress(project);
  }

  update(id: string, dto: UpdateProjectDto) {
    const project = this.repo.projects.get(id);
    if (!project) throw new NotFoundException(`Project ${id} not found`);
    Object.assign(project, dto);
    if (dto.status) {
      this.notifyMembers(project, 'project_update', 'Project status changed',
        `"${project.name}" is now ${dto.status}.`);
    }
    return this.withProgress(project);
  }

  remove(id: string) {
    if (!this.repo.projects.delete(id)) throw new NotFoundException(`Project ${id} not found`);
    for (const [taskId, task] of this.repo.tasks) {
      if (task.projectId === id) this.repo.tasks.delete(taskId);
    }
    return { message: `Project ${id} and its tasks deleted` };
  }

  private withProgress(project: Project) {
    const tasks = [...this.repo.tasks.values()].filter((t) => t.projectId === project.id);
    const done = tasks.filter((t) => t.status === 'done').length;
    return {
      ...project,
      taskCount: tasks.length,
      completedTasks: done,
      progressPercent: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    };
  }

  private notifyMembers(project: Project, type: 'project_update', title: string, message: string) {
    for (const userId of project.memberIds) {
      const id = `ntf_${randomUUID().slice(0, 8)}`;
      this.repo.notifications.set(id, {
        id, userId, type, title, message, read: false,
        createdAt: new Date().toISOString(),
      });
    }
  }
}

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get() @ApiOperation({ summary: 'List projects with progress — pagination, search, status/client/priority filters' })
  list(@Query() query: PaginationQueryDto & { status?: string; clientId?: string; priority?: string }) {
    return this.projects.list(query);
  }

  @Get(':id') @ApiOperation({ summary: 'Project detail with tasks and progress' })
  get(@Param('id') id: string) { return this.projects.get(id); }

  @Post() @Roles('admin', 'manager')
  @ApiOperation({ summary: 'Create a project (admin/manager); members are notified' })
  create(@Body() dto: CreateProjectDto, @CurrentUser() user: JwtPayload) {
    return this.projects.create(dto, user);
  }

  @Patch(':id') @Roles('admin', 'manager')
  @ApiOperation({ summary: 'Update a project (admin/manager)' })
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) { return this.projects.update(id, dto); }

  @Delete(':id') @Roles('admin')
  @ApiOperation({ summary: 'Delete a project and its tasks (admin only)' })
  remove(@Param('id') id: string) { return this.projects.remove(id); }
}
