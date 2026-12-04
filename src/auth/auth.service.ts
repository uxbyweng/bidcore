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

  //  User anhand des übergebenen Usernames in Datenbank suchen und Passwort prüfen
  async login(dto: LoginDto): Promise<string> {
    const user = await this.usersService.findByUsername(dto.username);

    // mit argon2.verify checken, ob Passwort zum gespeicherten Hash passt
    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('Invalid username or password');
    }

    // wenn Passwort zum hash passt, erstelle einen JWT mit User-ID und  Username.
    return this.jwtService.signAsync({ sub: user.id, username: user.username });
  }
}
