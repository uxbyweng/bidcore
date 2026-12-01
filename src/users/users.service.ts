import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ username });
  }

  async create(username: string, passwordHash: string): Promise<User> {
    if (await this.usersRepository.existsBy({ username })) {
      throw new ConflictException(`Username ${username} is already taken`);
    }
    return this.usersRepository.save(
      this.usersRepository.create({ username, passwordHash }),
    );
  }
}
