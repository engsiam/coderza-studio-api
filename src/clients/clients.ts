import {
  Body, Controller, Delete, Get, Inject, Injectable, NotFoundException,
  Param, Patch, Post, Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { randomUUID } from 'crypto';
import { Roles } from '../common/decorators';
import { paginate, PaginationQueryDto } from '../common/pagination';
import { Client } from '../common/types';
import { STUDIO_REPOSITORY, StudioRepository } from '../store/repository';

export class CreateClientDto {
  @ApiProperty({ example: 'Sarah Mitchell' }) @IsString() @MinLength(2) name: string;
  @ApiProperty({ example: 'Northwind Retail' }) @IsString() @MinLength(2) company: string;
  @ApiProperty({ example: 'sarah@northwind.example' }) @IsEmail() email: string;
  @ApiPropertyOptional({ example: '+1-555-0101' }) @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional({ example: 'E-commerce' }) @IsOptional() @IsString() @MaxLength(60) industry?: string;
  @ApiPropertyOptional({ enum: ['active', 'lead', 'paused'] })
  @IsOptional() @IsIn(['active', 'lead', 'paused']) status?: Client['status'];
}

export class UpdateClientDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(2) name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(2) company?: string;
  @ApiPropertyOptional() @IsOptional() @IsEmail() email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(60) industry?: string;
  @ApiPropertyOptional({ enum: ['active', 'lead', 'paused'] })
  @IsOptional() @IsIn(['active', 'lead', 'paused']) status?: Client['status'];
}

@Injectable()
export class ClientsService {
  constructor(@Inject(STUDIO_REPOSITORY) private readonly repo: StudioRepository) {}

  list(query: PaginationQueryDto & { status?: string }) {
    let clients = [...this.repo.clients.values()];
    if (query.status) clients = clients.filter((c) => c.status === query.status);
    return paginate(clients as unknown as Record<string, unknown>[], query, ['name', 'company', 'industry', 'email']);
  }

  get(id: string) {
    const client = this.repo.clients.get(id);
    if (!client) throw new NotFoundException(`Client ${id} not found`);
    const projects = [...this.repo.projects.values()].filter((p) => p.clientId === id);
    return { ...client, projectCount: projects.length, projects };
  }

  create(dto: CreateClientDto) {
    const client: Client = {
      id: `cli_${randomUUID().slice(0, 8)}`,
      name: dto.name, company: dto.company, email: dto.email,
      phone: dto.phone ?? '', industry: dto.industry ?? 'General',
      status: dto.status ?? 'lead', createdAt: new Date().toISOString(),
    };
    this.repo.clients.set(client.id, client);
    return client;
  }

  update(id: string, dto: UpdateClientDto) {
    const client = this.repo.clients.get(id);
    if (!client) throw new NotFoundException(`Client ${id} not found`);
    Object.assign(client, dto);
    return client;
  }

  remove(id: string) {
    if (!this.repo.clients.delete(id)) throw new NotFoundException(`Client ${id} not found`);
    return { message: `Client ${id} deleted` };
  }
}

@ApiTags('Clients')
@ApiBearerAuth()
@Controller('clients')
export class ClientsController {
  constructor(private readonly clients: ClientsService) {}

  @Get() @ApiOperation({ summary: 'List clients — pagination, search, status filter, sorting' })
  list(@Query() query: PaginationQueryDto & { status?: string }) { return this.clients.list(query); }

  @Get(':id') @ApiOperation({ summary: 'Client detail with their projects' })
  get(@Param('id') id: string) { return this.clients.get(id); }

  @Post() @Roles('admin', 'manager')
  @ApiOperation({ summary: 'Create a client (admin/manager)' })
  create(@Body() dto: CreateClientDto) { return this.clients.create(dto); }

  @Patch(':id') @Roles('admin', 'manager')
  @ApiOperation({ summary: 'Update a client (admin/manager)' })
  update(@Param('id') id: string, @Body() dto: UpdateClientDto) { return this.clients.update(id, dto); }

  @Delete(':id') @Roles('admin')
  @ApiOperation({ summary: 'Delete a client (admin only)' })
  remove(@Param('id') id: string) { return this.clients.remove(id); }
}
