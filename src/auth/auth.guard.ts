import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { AuthenticatedRequest, JwtPayload } from './auth.types.js';
import { IS_PUBLIC_KEY } from './public.decorator.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // guard läuft vor jeder Route
    // wenn Route @Public(), darf man rein.
    // sonst muss ist ein gültiger Token enthalten sein
    // Signatur und Ablaufdatum checken und User aus  Token extrahieren
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    // Get token from header "Authorization: Bearer <token>"
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException();
    }

    // Verify token (signature and expiration)
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      // Attach user to the request so that the controller can use it later
      request.user = { id: payload.sub, username: payload.username };
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }
}
