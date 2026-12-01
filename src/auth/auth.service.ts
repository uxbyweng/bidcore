import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import type { User } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<User> {
    const passwordHash = await argon2.hash(dto.password);
    return this.usersService.create(dto.username, passwordHash);
  }

  async login(dto: LoginDto): Promise<string> {
    const user = await this.usersService.findByUsername(dto.username);

    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const payload: User = {
      id: user.id,
      username: user.username,
      passwordHash: user.passwordHash,
    };

    // creates JWT with sub (User-ID) and username, "exp" is added by Nest automatically
    return this.jwtService.signAsync(payload);
  }
}
