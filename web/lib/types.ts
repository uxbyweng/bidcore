// datentypen (so wie bidcore api sie als json zurückgibt)
// datumswerte text (iso-string) -> "2026-12-20T18:00:00.000Z"

export type AuctionStatus = 'open' | 'closed';

export type Auction = {
  id: string;
  title: string;
  description: string;
  startingPriceInCents: number;
  currentPriceInCents: number;
  bidCount: number;
  sellerUsername: string;
  status: AuctionStatus;
  winner: string | null;
  endsAt: string;
  createdAt: string;
  imageUrl: string | null; // "/auctions/<id>/image?v=..." oder null ohne bild
};

export type Bid = {
  id: string;
  amountInCents: number;
  bidderUsername: string;
  createdAt: string;
};

// status "my bids"
export type MyBidStatus = 'leading' | 'outbid' | 'won' | 'lost';

export type MyBid = {
  id: string; // id der auktion
  title: string;
  myHighestBidInCents: number;
  currentPriceInCents: number;
  endsAt: string;
  status: MyBidStatus;
};
