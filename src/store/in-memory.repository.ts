import { Injectable } from '@nestjs/common';
import {
  AppNotification,
  Client,
  FileMeta,
  Project,
  RefreshTokenRecord,
  Task,
  User,
} from '../common/types';
import { StudioRepository } from './repository';
import { seedRepository } from './seed';

/**
 * Seeded in-memory repository used by the live demo and tests.
 * Data resets when the process restarts — see README "Data layer" for the
 * PostgreSQL/Prisma production path (prisma/schema.prisma + docker-compose).
 */
@Injectable()
export class InMemoryStudioRepository implements StudioRepository {
  users = new Map<string, User>();
  clients = new Map<string, Client>();
  projects = new Map<string, Project>();
  tasks = new Map<string, Task>();
  notifications = new Map<string, AppNotification>();
  files = new Map<string, FileMeta>();
  refreshTokens = new Map<string, RefreshTokenRecord>();

  constructor() {
    seedRepository(this);
  }
}
