import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bid } from './bid.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Bid])],
})
export class BidsModule {}
