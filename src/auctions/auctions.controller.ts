import { Controller } from '@nestjs/common';
import { Post, Body } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import { AuctionResponseDto } from './dto/auction-response.dto.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { AuctionsService } from './auctions.service.js';

@Controller('auctions')
export class AuctionsController {
  constructor(private readonly auctionsService: AuctionsService) {}

  // Erstellt eine neue Auktion. Verkäufer ist der eingeloggte User. */
  @Post()
  async create(@Body() dto: CreateAuctionDto, @CurrentUser() user: AuthUser) {
    const auction = await this.auctionsService.create(dto, user.id);
    return AuctionResponseDto.fromEntity(auction);
  }
}
