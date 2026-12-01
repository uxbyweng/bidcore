import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Auction } from './auction.entity.js';
import { CreateAuctionDto } from './dto/create-auction.dto.js';

@Injectable()
export class AuctionsService {
    constructor(
    @InjectRepository(Auction)
    private readonly auctionsRepository: Repository<Auction>,
  ) {}


    async create(dto: CreateAuctionDto, sellerId: string): Promise<Auction> {
    const payload: Pick<Auction, 'title' | 'description' | 'startingPriceInCents' | 'endsAt'> = {
      title: dto.title,
      description: dto.description,
      startingPriceInCents: dto.startingPriceInCents,
      // wenn endsAt nicht angegeben ist, wird es auf 3 Tage ab jetzt gesetzt
      endsAt: dto.endsAt ?? new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    };
    return this.auctionsRepository.save(this.auctionsRepository.create({
      ...payload,
      sellerId,
    }));
  }

    /**
     * Ohne endsAt gilt new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).
     */

findAll()

findOne(id):

}
