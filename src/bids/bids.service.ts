import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bid } from './bid.entity.js';
import { AuctionsService } from '../auctions/auctions.service.js';
import { NotFoundException } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { MyBidResponseDto } from './dto/my-bid-response.dto.js';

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

    // aktueller preis + anzahl gebote vom auctionsService holen
    const bidInfo = await this.auctionsService.getBidInfo(auction);

    if (bidInfo.bidCount === 0) {
      // noch kein gebot da -> mindestens der startpreis
      if (amountInCents < bidInfo.currentPriceInCents) {
        throw new ConflictException(
          'Bid must be equal to or higher than the starting price',
        );
      }
    } else {
      // es gibt schon gebote -> muss höher sein als das höchste gebot
      if (amountInCents <= bidInfo.currentPriceInCents) {
        throw new ConflictException(
          'Bid must be higher than the current highest bid',
        );
      }
    }

    // neues gebot bauen (noch nicht db)
    const newBid = this.bidsRepository.create({
      amountInCents: amountInCents,
      bidder: { id: bidderId },
      auction: { id: auctionId },
    });

    // gebot in der db speichern
    const savedBid = await this.bidsRepository.save(newBid);

    // reload, damit der bieter (eager) mit username dabei ist
    const loadedBid = await this.bidsRepository.findOneBy({ id: savedBid.id });
    if (loadedBid === null) {
      throw new NotFoundException('Bid not found after saving');
    }

    return loadedBid;
  }

  async findBids(auctionId: string) {
    // checkenob ob auktion existiert -> wenn nicht 404
    await this.auctionsService.findOne(auctionId);

    // alle gebote der auktion holen, höchstes gebot zuerst
    const bids = await this.bidsRepository.find({
      where: { auction: { id: auctionId } },
      order: { amountInCents: 'DESC' },
    });

    return bids;
  }

  // alle auktionen, auf die der user geboten hat (jede nur einmal) + status
  async findMyBids(user: AuthUser): Promise<MyBidResponseDto[]> {
    // alle gebote des users holen, die auktion gleich mitladen
    const myBids = await this.bidsRepository.find({
      where: { bidder: { id: user.id } },
      relations: { auction: true },
    });

    // pro auktion nur höchstes gebot behalten
    // schlüssel = auktions-id, wert = mein höchstes gebot dort
    const highestBidPerAuction = new Map<string, Bid>();
    for (const bid of myBids) {
      const savedBid = highestBidPerAuction.get(bid.auction.id);
      if (
        savedBid === undefined ||
        bid.amountInCents > savedBid.amountInCents
      ) {
        highestBidPerAuction.set(bid.auction.id, bid);
      }
    }

    // für jede auktion status ausrechnen
    const now = new Date();
    const result: MyBidResponseDto[] = [];

    for (const myBid of highestBidPerAuction.values()) {
      const auction = myBid.auction;

      // wer hat insgesamt das höchste gebot?
      const bidInfo = await this.auctionsService.getBidInfo(auction);
      const iAmHighest = bidInfo.highestBidderUsername === user.username;
      const hasEnded = auction.endsAt <= now;

      let status = '';
      if (hasEnded) {
        // auktion vorbei -> gewonnen oder verloren
        if (iAmHighest) {
          status = 'won';
        } else {
          status = 'lost';
        }
      } else {
        // auktion läuft -> vorne oder überboten
        if (iAmHighest) {
          status = 'leading';
        } else {
          status = 'outbid';
        }
      }

      // eintrag bauen
      const entry = new MyBidResponseDto();
      entry.id = auction.id;
      entry.title = auction.title;
      entry.myHighestBidInCents = myBid.amountInCents;
      entry.currentPriceInCents = bidInfo.currentPriceInCents;
      entry.endsAt = auction.endsAt;
      entry.status = status;
      result.push(entry);
    }

    return result;
  }
}
