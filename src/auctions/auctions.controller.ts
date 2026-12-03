import { Controller } from '@nestjs/common';
import { Post, Body, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import { AuctionResponseDto } from './dto/auction-response.dto.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { AuctionsService } from './auctions.service.js';
import { Public } from '../auth/public.decorator.js';
import { FindAuctionsQueryDto } from './dto/find-auctions-query.dto.js';

@Controller('auctions')
export class AuctionsController {
  constructor(private readonly auctionsService: AuctionsService) {}

  // Erstellt eine neue Auktion
  @Post()
  async create(@Body() dto: CreateAuctionDto, @CurrentUser() user: AuthUser) {
    const auction = await this.auctionsService.create(dto, user.id);
    return AuctionResponseDto.fromEntity(auction);
  }

  // Alle Auktionen, auch ohne Token
  @Public()
  @Get()
  async findAll(
    @Query() query: FindAuctionsQueryDto,
  ): Promise<AuctionResponseDto[]> {
    const auctions = await this.auctionsService.findAll(query.status);
    return auctions.map((auction) => AuctionResponseDto.fromEntity(auction));
  }

  // Eine Auktion, auch ohne Token
  @Public()
  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AuctionResponseDto> {
    const auction = await this.auctionsService.findOne(id);
    const bidInfo = await this.auctionsService.getBidInfo(auction);

    const dto = AuctionResponseDto.fromEntity(auction);
    // standardwerte mit den echten zahlen überschreiben
    dto.currentPriceInCents = bidInfo.currentPriceInCents;
    dto.bidCount = bidInfo.bidCount;
    return dto;
  }
}
