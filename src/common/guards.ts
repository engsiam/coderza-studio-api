import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC_KEY, ROLES_KEY } from './decorators';
import { JwtPayload, Role } from './types';

/** Verifies the Bearer access token on every non-@Public() route. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const header: string | undefined = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing Bearer access token');
    }
    try {
      request.user = this.jwt.verify<JwtPayload>(header.slice(7), {
        secret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me',
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
    return true;
  }
}

/** Enforces @Roles(...) metadata against the verified JWT payload. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;

    const user: JwtPayload | undefined = context.switchToHttp().getRequest().user;
    if (!user) throw new UnauthorizedException('Authentication required');
    if (!required.includes(user.role)) {
      throw new ForbiddenException(
        `Role "${user.role}" cannot perform this action (requires: ${required.join(', ')})`,
      );
    }
    return true;
  }
}
