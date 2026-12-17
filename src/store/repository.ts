import {
  AppNotification,
  Client,
  FileMeta,
  Project,
  RefreshTokenRecord,
  Task,
  User,
} from '../common/types';

/**
 * Repository contract for the whole studio domain.
 *
 * Two implementations exist:
 *  - InMemoryStudioRepository (src/store/in-memory.repository.ts) — seeded,
 *    zero-config store used by the live Vercel demo and the test-suite.
 *  - PostgreSQL via Prisma (prisma/schema.prisma) — the production target.
 *    The schema mirrors these interfaces 1:1, so swapping the provider in
 *    StoreModule is the only change needed for durable storage.
 */
export interface StudioRepository {
  users: Map<string, User>;
  clients: Map<string, Client>;
  projects: Map<string, Project>;
  tasks: Map<string, Task>;
  notifications: Map<string, AppNotification>;
  files: Map<string, FileMeta>;
  refreshTokens: Map<string, RefreshTokenRecord>;
}

export const STUDIO_REPOSITORY = 'STUDIO_REPOSITORY';
