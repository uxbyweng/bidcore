import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { UpdateAuctionDto } from './dto/update-auction.dto.js';
import { Auction } from './auction.entity.js';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import { Bid } from '../bids/bid.entity.js';

// 3 Tage ausrechnen in Millisekunden
const THREE_DAYS_IN_MS = 3 * 24 * 60 * 60 * 1000;

// eine auktion zusammen mit aktuellem preis und anzahl gebote
export type AuctionWithBidInfo = {
  auction: Auction;
  currentPriceInCents: number;
  bidCount: number;
};

@Injectable()
export class AuctionsService {
  constructor(
    @InjectRepository(Auction)
    private readonly auctionsRepository: Repository<Auction>,
    @InjectRepository(Bid)
    private readonly bidsRepository: Repository<Bid>,
  ) {}

  async create(dto: CreateAuctionDto, sellerId: string): Promise<Auction> {
    const auction = this.auctionsRepository.create({
      title: dto.title,
      description: dto.description,
      startingPriceInCents: dto.startingPriceInCents,
      // ohne endsAt endet die Auktion drei Tage nach dem Anlegen
      endsAt: dto.endsAt ?? new Date(Date.now() + THREE_DAYS_IN_MS),
      seller: { id: sellerId },
    });
    const saved = await this.auctionsRepository.save(auction);
    // reload, damit der Verkäufer (eager) mit Username dabei ist
    return this.findOne(saved.id);
  }

  async findAll(
    status: string | undefined,
    maxPriceInCents: number | undefined,
  ): Promise<AuctionWithBidInfo[]> {
    const now = new Date();

    // aktueller preis in sql: höchstes gebot, wenn keins da ist -> startpreis
    const currentPriceSql =
      'COALESCE(MAX(bid.amountInCents), auction.startingPriceInCents)';

    // abfrage für auctions-tabelle
    const query = this.auctionsRepository
      .createQueryBuilder('auction')
      // verkäufer holen (sellerUsername)
      .leftJoinAndSelect('auction.seller', 'seller') // verkäufer holen (sellerUsername)
      .leftJoin(Bid, 'bid', 'bid.auctionId = auction.id') // alle gebote der auktion dazuholen
      .addSelect(currentPriceSql, 'currentPriceInCents') // zwei extra werte von der datenbank ausrechnen lassen
      .addSelect('COUNT(bid.id)', 'bidCount')
      // pro auktion wieder nur eine zeile
      .groupBy('auction.id')
      .addGroupBy('seller.id');

    if (status === 'closed') {
      // beendete auktionen, die zuletzt beendete zuerst
      query.where('auction.endsAt <= :now', { now: now });
      query.orderBy('auction.endsAt', 'DESC');
    } else {
      // laufende auktionen (auch ohne status), die bald endende zuerst
      query.where('auction.endsAt > :now', { now: now });
      query.orderBy('auction.endsAt', 'ASC');
    }

    if (maxPriceInCents !== undefined) {
      // nur auktionen, deren aktueller preis höchstens maxPriceInCents ist
      query.having(currentPriceSql + ' <= :maxPriceInCents', {
        maxPriceInCents: maxPriceInCents,
      });
    }

    // an db senden
    // entities = die auktionen, raw = die rohen zeilen mit unseren extra werten
    const result = await query.getRawAndEntities();

    // beides zusammenführen (gleiche reihenfolge: zeile 0 gehört zu auktion 0 usw.)
    const list: AuctionWithBidInfo[] = [];
    for (let i = 0; i < result.entities.length; i++) {
      list.push({
        auction: result.entities[i],
        currentPriceInCents: Number(result.raw[i].currentPriceInCents),
        bidCount: Number(result.raw[i].bidCount),
      });
    }
    return list;
  }

  async findOne(id: string): Promise<Auction> {
    const auction = await this.auctionsRepository.findOneBy({ id });
    if (!auction) {
      throw new NotFoundException(`Auction ${id} not found`);
    }
    return auction;
  }

  // aktuellen preis für aktion ausrechenen
  async getBidInfo(auction: Auction) {
    // alle gebote dieser auktion holen
    const bids = await this.bidsRepository.find({
      where: { auction: { id: auction.id } },
    });

    // ohne gebote -> startpreis = aktueller preis
    let currentPriceInCents = auction.startingPriceInCents;

    // höchstes gebot suchen
    for (const bid of bids) {
      if (bid.amountInCents > currentPriceInCents) {
        currentPriceInCents = bid.amountInCents;
      }
    }

    // anzahl gebote = länge der liste
    const bidCount = bids.length;

    return { currentPriceInCents: currentPriceInCents, bidCount: bidCount };
  }

  // checken, ob user auktion updaten darf
  async checkCanChange(auction: Auction, userId: string) {
    // nur der verkäufer darf  -> sonst 403
    if (auction.seller.id !== userId) {
      throw new ForbiddenException('Oly the seller can change this auction');
    }

    // wenn schon geboten wurde darf nichts mehr geändert werden -> 409
    const bidInfo = await this.getBidInfo(auction);
    if (bidInfo.bidCount > 0) {
      throw new ConflictException('Auction already has bids');
    }
  }

  // titel/beschreibung updaten
  async update(
    id: string,
    dto: UpdateAuctionDto,
    userId: string,
  ): Promise<Auction> {
    // auktion laden (keine auktion? -> 404)
    const auction = await this.findOne(id);

    // user = verifzirter verkäufer? noch keine gebote?
    await this.checkCanChange(auction, userId);

    // nur titel bzw beschreibung updaten (wenn vorhanden)
    if (dto.title !== undefined) {
      auction.title = dto.title;
    }
    if (dto.description !== undefined) {
      auction.description = dto.description;
    }

    return this.auctionsRepository.save(auction);
  }

  // auktion löschen
  async remove(id: string, userId: string): Promise<void> {
    // auktion laden (nicht da? -> 404)
    const auction = await this.findOne(id);

    // user = verifzirter verkäufer? noch keine gebote?
    await this.checkCanChange(auction, userId);

    // auktion aus db löschen
    await this.auctionsRepository.remove(auction);
  }
}
