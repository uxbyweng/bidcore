import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bid } from './bid.entity.js';
import { BidsService } from './bids.service.js';
import { BidsController } from './bids.controller.js';
import { AuctionsModule } from '../auctions/auctions.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Bid]),
    // damit wir den AuctionsService benutzen können
    AuctionsModule,
  ],
  providers: [BidsService],
  controllers: [BidsController],
})
export class BidsModule {}
