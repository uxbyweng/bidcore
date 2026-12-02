import { Bid } from '../bid.entity.js';

export class BidResponseDto {
  id: string;
  amountInCents: number;
  createdAt: Date;
  bidderUsername: string;

  // macht aus Bid (aus db) was die API zurückgibt
  static fromEntity(bid: Bid): BidResponseDto {
    const dto = new BidResponseDto();
    dto.id = bid.id;
    dto.amountInCents = bid.amountInCents;
    dto.createdAt = bid.createdAt;
    // nur Bietername
    dto.bidderUsername = bid.bidder.username;
    return dto;
  }
}