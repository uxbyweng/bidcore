import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bid } from './bid.entity.js';
import { AuctionsService } from '../auctions/auctions.service.js';

@Injectable()
export class BidsService {
  constructor(
    // zugriff auf bid tabelle
    @InjectRepository(Bid)
    private readonly bidsRepository: Repository<Bid>,
    private readonly auctionsService: AuctionsService,
  ) {}

  async placeBid(auctionId: string, amountInCents: number, bidderId: string) {
    // check mit findone ob auktion existiert -> wenn nicht 404
    const auction = await this.auctionsService.findOne(auctionId);

    // ausschlieesen, dass verkäufer auf eigene auktion bietet
    if (auction.seller.id === bidderId) {
      throw new ForbiddenException('Its not allow to bid on your own auction');
    }

    // checken, ob auktion schon beendet ist, wenn ja -> 409
    const now = new Date();
    if (auction.endsAt <= now) {
      throw new ConflictException('This auction has already ended');
    }

    // alle gebote für auktion aus datenbank holen
    const bids = await this.bidsRepository.find({
      where: { auction: { id: auctionId } },
    });

    // höchstes gebot suchen
    let highestAmount = 0;
    for (const bid of bids) {
      if (bid.amountInCents > highestAmount) {
        highestAmount = bid.amountInCents;
      }
    }

    if (bids.length === 0) {
      // noch kein gebot da -> mindestens der startpreis
      if (amountInCents < auction.startingPriceInCents) {
        throw new ConflictException(
          'Bid mus be equal or higher then start price',
        );
      }
    } else {
      // es gibt schon gebote -> muss höher sein als 'highestAmount'
      if (amountInCents <= highestAmount) {
        throw new ConflictException(
          'Bid must be higher than the current highest bid',
        );
      }
    }
  }
}
