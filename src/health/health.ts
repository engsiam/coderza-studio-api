import { Controller, Get, Inject, Injectable } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators';
import { STUDIO_REPOSITORY, StudioRepository } from '../store/repository';

@Injectable()
export class HealthService {
  private readonly startedAt = Date.now();
  constructor(@Inject(STUDIO_REPOSITORY) private readonly repo: StudioRepository) {}

  health() {
    return {
      status: 'ok',
      service: 'coderza-studio-api',
      version: '1.0.0',
      uptimeSeconds: Math.round((Date.now() - this.startedAt) / 1000),
      timestamp: new Date().toISOString(),
      store: 'in-memory (seeded demo) — PostgreSQL via Prisma in production',
    };
  }

  stats() {
    const tasks = [...this.repo.tasks.values()];
    const projects = [...this.repo.projects.values()];
    return {
      users: this.repo.users.size,
      clients: this.repo.clients.size,
      activeClients: [...this.repo.clients.values()].filter((c) => c.status === 'active').length,
      projects: projects.length,
      activeProjects: projects.filter((p) => p.status === 'active').length,
      totalBudget: projects.reduce((sum, p) => sum + p.budget, 0),
      tasks: tasks.length,
      tasksByStatus: {
        todo: tasks.filter((t) => t.status === 'todo').length,
        in_progress: tasks.filter((t) => t.status === 'in_progress').length,
        review: tasks.filter((t) => t.status === 'review').length,
        done: tasks.filter((t) => t.status === 'done').length,
      },
      files: this.repo.files.size,
    };
  }
}

@ApiTags('Health & Stats')
@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Liveness probe (public)' })
  health() { return this.healthService.health(); }

  @Get('stats')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Studio dashboard aggregates (authenticated)' })
  stats() { return this.healthService.stats(); }
}
