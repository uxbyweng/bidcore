import { Auction } from '../auction.entity.js';

export class AuctionResponseDto {
  id: string;
  title: string;
  description: string;
  startingPriceInCents: number;
  endsAt: Date;
  createdAt: Date;
  sellerUsername: string;
  currentPriceInCents: number;
  bidCount: number;
  status: string;
  winner: string | null;
  imageUrl: string | null;

  static fromEntity(auction: Auction): AuctionResponseDto {
    const dto = new AuctionResponseDto();
    dto.id = auction.id;
    dto.title = auction.title;
    dto.description = auction.description;
    dto.startingPriceInCents = auction.startingPriceInCents;
    dto.endsAt = auction.endsAt;
    dto.createdAt = auction.createdAt;
    dto.sellerUsername = auction.seller.username;
    // standardwerte: noch keine gebote -> preis = startpreis
    dto.currentPriceInCents = auction.startingPriceInCents;
    dto.bidCount = 0;

    // status:
    // wenn datum vor endsAt -> "open"
    // wenn datum gleich oder nach endsAt "closed"
    const now = new Date();
    if (auction.endsAt > now) {
      dto.status = 'open';
    } else {
      dto.status = 'closed';
    }
    dto.winner = null;
    // standard: kein bild (der controller trägt die url ein)
    dto.imageUrl = null;
    return dto;
  }
}
