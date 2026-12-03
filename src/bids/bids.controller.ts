import { Controller } from '@nestjs/common';
import { Post, Body, Param, ParseUUIDPipe } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { CreateBidDto } from './dto/create-bid.dto.js';
import { BidResponseDto } from './dto/bid-response.dto.js';
import { BidsService } from './bids.service.js';

@Controller()
export class BidsController {
  constructor(private readonly bidsService: BidsService) {}

  // auktionsgebot abgeben (nur wenn eingekoggt)
  @Post('auctions/:id/bids')
  async placeBid(
    @Param('id', ParseUUIDPipe) auctionId: string,
    @Body() dto: CreateBidDto,
    @CurrentUser() user: AuthUser,
  ): Promise<BidResponseDto> {
    const bid = await this.bidsService.placeBid(
      auctionId,
      dto.amountInCents,
      user.id,
    );
    // nur die felder zurückgeben, die die api zeigen soll
    return BidResponseDto.fromEntity(bid);
  }
}
