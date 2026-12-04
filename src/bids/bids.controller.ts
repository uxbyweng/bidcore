import { Controller } from '@nestjs/common';
import { Post, Body, Param, ParseUUIDPipe, Get } from '@nestjs/common';
import { Public } from '../auth/public.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { CreateBidDto } from './dto/create-bid.dto.js';
import { BidResponseDto } from './dto/bid-response.dto.js';
import { BidsService } from './bids.service.js';
import { MyBidResponseDto } from './dto/my-bid-response.dto.js';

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

  // zeigealle gebote einer auktion (auch ohne token^)
  @Public()
  @Get('auctions/:id/bids')
  async findBids(
    @Param('id', ParseUUIDPipe) auctionId: string,
  ): Promise<BidResponseDto[]> {
    const bids = await this.bidsService.findBids(auctionId);

    // jedes gebot in ein dto umwandeln (ohne passwordHash)
    const result: BidResponseDto[] = [];
    for (const bid of bids) {
      result.push(BidResponseDto.fromEntity(bid));
    }
    return result;
  }

  // meine gebote: jede auktion einmal mit status (nur eingeloggt)
  @Get('me/bids')
  async findMyBids(@CurrentUser() user: AuthUser): Promise<MyBidResponseDto[]> {
    return this.bidsService.findMyBids(user);
  }
}
