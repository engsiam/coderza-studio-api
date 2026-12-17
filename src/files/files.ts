import {
  BadRequestException, Body, Controller, Get, Inject, Injectable,
  Param, Post, Query, UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiPropertyOptional, ApiTags,
} from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { randomUUID } from 'crypto';
import { CurrentUser, Roles } from '../common/decorators';
import { paginate, PaginationQueryDto } from '../common/pagination';
import { FileMeta, JwtPayload } from '../common/types';
import { STUDIO_REPOSITORY, StudioRepository } from '../store/repository';

export class UploadFileDto {
  @ApiPropertyOptional({ example: 'prj_storefront', description: 'Optional project to attach the file to' })
  @IsOptional() @IsString() projectId?: string;
}

/**
 * Uploads are validated (5 MB cap, allow-listed MIME types) and their
 * metadata is stored. In production the binary goes to object storage
 * (S3 / Vercel Blob) and only the metadata row lives in PostgreSQL —
 * the demo keeps metadata in the seeded in-memory repository.
 */
const ALLOWED_MIME = new Set([
  'image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml',
  'application/pdf', 'text/plain', 'text/csv',
  'application/zip', 'application/json',
]);

@Injectable()
export class FilesService {
  constructor(@Inject(STUDIO_REPOSITORY) private readonly repo: StudioRepository) {}

  store(file: Express.Multer.File | undefined, dto: UploadFileDto, actor: JwtPayload) {
    if (!file) throw new BadRequestException('No file provided (field name: "file")');
    if (!ALLOWED_MIME.has(file.mimetype)) {
      throw new BadRequestException(`File type ${file.mimetype} is not allowed`);
    }
    if (dto.projectId && !this.repo.projects.has(dto.projectId)) {
      throw new BadRequestException(`Project ${dto.projectId} does not exist`);
    }
    const meta: FileMeta = {
      id: `fil_${randomUUID().slice(0, 8)}`,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      uploadedBy: actor.sub,
      projectId: dto.projectId ?? null,
      createdAt: new Date().toISOString(),
    };
    this.repo.files.set(meta.id, meta);
    return meta;
  }

  list(query: PaginationQueryDto & { projectId?: string }) {
    let files = [...this.repo.files.values()];
    if (query.projectId) files = files.filter((f) => f.projectId === query.projectId);
    return paginate(files as unknown as Record<string, unknown>[], query, ['originalName', 'mimeType']);
  }

  get(id: string) {
    const file = this.repo.files.get(id);
    if (!file) throw new BadRequestException(`File ${id} not found`);
    return file;
  }
}

@ApiTags('Files')
@ApiBearerAuth()
@Controller('files')
export class FilesController {
  constructor(private readonly files: FilesService) {}

  @Post('upload') @Roles('admin', 'manager', 'member')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        projectId: { type: 'string', example: 'prj_storefront' },
      },
    },
  })
  @ApiOperation({ summary: 'Upload a file (max 5 MB); metadata is stored and returned' })
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadFileDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.files.store(file, dto, user);
  }

  @Get() @ApiOperation({ summary: 'List uploaded file metadata' })
  list(@Query() query: PaginationQueryDto & { projectId?: string }) { return this.files.list(query); }

  @Get(':id') @ApiOperation({ summary: 'Get file metadata by id' })
  get(@Param('id') id: string) { return this.files.get(id); }
}
