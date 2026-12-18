import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuctionsController } from './auctions.controller.js';
import { AuctionsService } from './auctions.service.js';
import { Auction } from './auction.entity.js';
import { Bid } from '../bids/bid.entity.js';
import { AuctionImage } from './auction-image.entity.js';
import { AuctionImagesService } from './auction-images.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Auction, Bid, AuctionImage])],
  controllers: [AuctionsController],
  providers: [AuctionsService, AuctionImagesService],
  exports: [AuctionsService],
})
export class AuctionsModule {}
