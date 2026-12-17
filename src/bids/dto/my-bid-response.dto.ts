// ein eintrag in liste 'meine gebote' (GET /me/bids)
export class MyBidResponseDto {
  id: string; // id der auktion
  title: string;
  myHighestBidInCents: number;
  currentPriceInCents: number; // höchstes gebot insgesamt (oder startpreis)
  endsAt: Date;
  status: string; // 'leading', 'outbid', 'won' oder 'lost'
}
