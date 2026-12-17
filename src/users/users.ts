import {
  Body, ConflictException, Controller, Delete, Get, Inject, Injectable,
  NotFoundException, Param, Patch, Post, Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import * as bcrypt from 'bcryptjs';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { randomUUID } from 'crypto';
import { Roles } from '../common/decorators';
import { paginate, PaginationQueryDto } from '../common/pagination';
import { Role, toPublicUser, User } from '../common/types';
import { STUDIO_REPOSITORY, StudioRepository } from '../store/repository';

export class CreateUserDto {
  @ApiProperty({ example: 'Priya Sharma' }) @IsString() @MinLength(2) name: string;
  @ApiProperty({ example: 'priya@coderza.demo' }) @IsEmail() email: string;
  @ApiProperty({ example: 'StrongPass@123' }) @IsString() @MinLength(8) password: string;
  @ApiProperty({ enum: ['admin', 'manager', 'member', 'client'] })
  @IsIn(['admin', 'manager', 'member', 'client']) role: Role;
  @ApiPropertyOptional({ example: 'Backend Engineer' })
  @IsOptional() @IsString() @MaxLength(80) title?: string;
}

export class UpdateUserDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(2) name?: string;
  @ApiPropertyOptional({ enum: ['admin', 'manager', 'member', 'client'] })
  @IsOptional() @IsIn(['admin', 'manager', 'member', 'client']) role?: Role;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(80) title?: string;
}

@Injectable()
export class UsersService {
  constructor(@Inject(STUDIO_REPOSITORY) private readonly repo: StudioRepository) {}

  list(query: PaginationQueryDto & { role?: string }) {
    let users = [...this.repo.users.values()].map(toPublicUser);
    if (query.role) users = users.filter((u) => u.role === query.role);
    return paginate(users as unknown as Record<string, unknown>[], query, ['name', 'email', 'title']);
  }

  get(id: string) {
    const user = this.repo.users.get(id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return toPublicUser(user);
  }

  async create(dto: CreateUserDto) {
    const email = dto.email.toLowerCase();
    if ([...this.repo.users.values()].some((u) => u.email === email)) {
      throw new ConflictException('An account with this email already exists');
    }
    const user: User = {
      id: `usr_${randomUUID().slice(0, 8)}`,
      name: dto.name, email,
      passwordHash: await bcrypt.hash(dto.password, 10),
      role: dto.role, title: dto.title ?? 'Team Member',
      createdAt: new Date().toISOString(),
    };
    this.repo.users.set(user.id, user);
    return toPublicUser(user);
  }

  update(id: string, dto: UpdateUserDto) {
    const user = this.repo.users.get(id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    Object.assign(user, dto);
    return toPublicUser(user);
  }

  remove(id: string) {
    if (!this.repo.users.delete(id)) throw new NotFoundException(`User ${id} not found`);
    return { message: `User ${id} deleted` };
  }
}

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get() @Roles('admin', 'manager')
  @ApiOperation({ summary: 'List team members (admin/manager), paginated + searchable' })
  list(@Query() query: PaginationQueryDto & { role?: string }) { return this.users.list(query); }

  @Get(':id') @Roles('admin', 'manager')
  @ApiOperation({ summary: 'Get one team member' })
  get(@Param('id') id: string) { return this.users.get(id); }

  @Post() @Roles('admin')
  @ApiOperation({ summary: 'Create a user with any role (admin only)' })
  create(@Body() dto: CreateUserDto) { return this.users.create(dto); }

  @Patch(':id') @Roles('admin')
  @ApiOperation({ summary: 'Update name / role / title (admin only)' })
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) { return this.users.update(id, dto); }

  @Delete(':id') @Roles('admin')
  @ApiOperation({ summary: 'Delete a user (admin only)' })
  remove(@Param('id') id: string) { return this.users.remove(id); }
}
