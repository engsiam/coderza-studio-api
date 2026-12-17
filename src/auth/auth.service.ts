import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash, randomUUID } from 'crypto';
import { JwtPayload, toPublicUser, User } from '../common/types';
import { STUDIO_REPOSITORY, StudioRepository } from '../store/repository';
import { LoginDto, RegisterDto } from './auth.dto';

const ACCESS_SECRET = () =>
  process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me';
const REFRESH_SECRET = () =>
  process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me';

@Injectable()
export class AuthService {
  constructor(
    @Inject(STUDIO_REPOSITORY) private readonly repo: StudioRepository,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if ([...this.repo.users.values()].some((u) => u.email === email)) {
      throw new ConflictException('An account with this email already exists');
    }
    // Self-registration always creates a "member"; elevated roles are
    // granted by an admin through POST /api/users.
    const user: User = {
      id: `usr_${randomUUID().slice(0, 8)}`,
      name: dto.name,
      email,
      passwordHash: await bcrypt.hash(dto.password, 10),
      role: 'member',
      title: dto.title ?? 'Team Member',
      createdAt: new Date().toISOString(),
    };
    this.repo.users.set(user.id, user);
    return this.issueTokens(user);
  }

  async login(dto: LoginDto) {
    const user = [...this.repo.users.values()].find(
      (u) => u.email === dto.email.toLowerCase(),
    );
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.issueTokens(user);
  }

  /**
   * Refresh-token rotation: every refresh revokes the presented token and
   * issues a fresh pair, so a stolen token is single-use and detectable.
   */
  async refresh(refreshToken: string) {
    let payload: JwtPayload;
    try {
      payload = this.jwt.verify<JwtPayload>(refreshToken, {
        secret: REFRESH_SECRET(),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const record = [...this.repo.refreshTokens.values()].find(
      (r) => r.tokenHash === this.hash(refreshToken) && !r.revoked,
    );
    if (!record || new Date(record.expiresAt) < new Date()) {
      throw new UnauthorizedException('Refresh token has been revoked or expired');
    }
    record.revoked = true;

    const user = this.repo.users.get(payload.sub);
    if (!user) throw new UnauthorizedException('Account no longer exists');
    return this.issueTokens(user);
  }

  async logout(refreshToken: string) {
    const record = [...this.repo.refreshTokens.values()].find(
      (r) => r.tokenHash === this.hash(refreshToken),
    );
    if (record) record.revoked = true;
    return { message: 'Logged out; refresh token revoked' };
  }

  me(userId: string) {
    const user = this.repo.users.get(userId);
    if (!user) throw new UnauthorizedException('Account no longer exists');
    return toPublicUser(user);
  }

  private async issueTokens(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };
    const accessToken = this.jwt.sign(payload, {
      secret: ACCESS_SECRET(),
      expiresIn: process.env.JWT_ACCESS_TTL || '15m',
    });
    const refreshToken = this.jwt.sign(
      { ...payload, jti: randomUUID() },
      { secret: REFRESH_SECRET(), expiresIn: process.env.JWT_REFRESH_TTL || '7d' },
    );

    const decoded = this.jwt.decode(refreshToken) as { exp: number };
    this.repo.refreshTokens.set(randomUUID(), {
      id: randomUUID(),
      userId: user.id,
      tokenHash: this.hash(refreshToken),
      expiresAt: new Date(decoded.exp * 1000).toISOString(),
      revoked: false,
      createdAt: new Date().toISOString(),
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: process.env.JWT_ACCESS_TTL || '15m',
      user: toPublicUser(user),
    };
  }

  private hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
