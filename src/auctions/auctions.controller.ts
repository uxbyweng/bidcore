import { Controller } from '@nestjs/common';
import { ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Post, Body } from '@nestjs/common';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import { AuctionResponseDto } from './dto/auction-response.dto.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { AuthUser } from '../auth/auth-user.interface.js';
import { AuctionsService } from './auctions.service.js';

@Controller('auctions')
export class AuctionsController {
  constructor(private readonly auctionsService: AuctionsService) {}

  /** Erstellt eine neue Auktion. Verkäufer ist der eingeloggte User. */
  @ApiUnauthorizedResponse({ description: 'Nicht eingeloggt' })
  @Post()
  async create(
    @Body() dto: CreateAuctionDto,
    @CurrentUser() user: AuthUser,
  ): Promise<AuctionResponseDto> {
    return AuctionResponseDto.fromEntity(
      await this.auctionsService.create(dto, user.id),
    );
  }
}
