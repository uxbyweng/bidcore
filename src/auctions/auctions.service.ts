import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { Auction } from './auction.entity.js';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import { Bid } from '../bids/bid.entity.js';

// 3 Tage ausrechnen in Millisekunden
const THREE_DAYS_IN_MS = 3 * 24 * 60 * 60 * 1000;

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

  async findAll(status: string | undefined): Promise<Auction[]> {
    const now = new Date();

    // abfrage für auctions-tabelle
    const query = this.auctionsRepository
      .createQueryBuilder('auction')
      // verkäufer holen (sellerUsername)
      .leftJoinAndSelect('auction.seller', 'seller');

    if (status === 'closed') {
      // beendete auktionen, die zuletzt beendete zuerst
      query.where('auction.endsAt <= :now', { now: now });
      query.orderBy('auction.endsAt', 'DESC');
    } else {
      // laufende auktionen (auch ohne status),
      // sortiert nach 'bald endende zuerst'
      query.where('auction.endsAt > :now', { now: now });
      query.orderBy('auction.endsAt', 'ASC');
    }

    // an db senen
    return query.getMany();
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
}
