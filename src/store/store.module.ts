import { Global, Module } from '@nestjs/common';
import { InMemoryStudioRepository } from './in-memory.repository';
import { STUDIO_REPOSITORY } from './repository';

/**
 * Swap `useClass` for a Prisma-backed implementation to run on PostgreSQL;
 * every service depends only on the StudioRepository interface.
 */
@Global()
@Module({
  providers: [{ provide: STUDIO_REPOSITORY, useClass: InMemoryStudioRepository }],
  exports: [STUDIO_REPOSITORY],
})
export class StoreModule {}
