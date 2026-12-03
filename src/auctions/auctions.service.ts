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
      // Ohne endsAt endet die Auktion drei Tage nach dem Anlegen
      endsAt: dto.endsAt ?? new Date(Date.now() + THREE_DAYS_IN_MS),
      seller: { id: sellerId },
    });
    const saved = await this.auctionsRepository.save(auction);
    // Neu laden, damit der Verkäufer (eager) mit Username dabei ist
    return this.findOne(saved.id);
  }

  findAll(): Promise<Auction[]> {
    return this.auctionsRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Auction> {
    const auction = await this.auctionsRepository.findOneBy({ id });
    if (!auction) {
      throw new NotFoundException(`Auction ${id} not found`);
    }
    return auction;
  }
}
