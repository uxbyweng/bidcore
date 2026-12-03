import { Controller } from '@nestjs/common';
import { Post, Body, Param, ParseUUIDPipe } from '@nestjs/common';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { CreateBidDto } from './dto/create-bid.dto.js';
import { BidsService } from './bids.service.js';

// alle routen hier fangen mit /auctions/<id>/bids an
@Controller()
export class BidsController {
  constructor(private readonly bidsService: BidsService) {}

  // auktionsgebot abgeben (nur wenn eingekoggt)
  @Post('auctions/:id/bids')
  async placeBid(
    @Param('id', ParseUUIDPipe) auctionId: string,
    @Body() dto: CreateBidDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.bidsService.placeBid(auctionId, dto.amountInCents, user.id);
  }
}
