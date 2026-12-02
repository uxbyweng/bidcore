import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bid } from './bid.entity.js';
import { BidsService } from './bids.service.js';
import { BidsController } from './bids.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Bid])],
  providers: [BidsService],
  controllers: [BidsController],
})
export class BidsModule {}
