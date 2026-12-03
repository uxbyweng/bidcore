import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Min } from 'class-validator';

export class FindAuctionsQueryDto {
  @IsOptional() // GET /auctions ohne parameter funktioniert weiter
  @IsIn(['open', 'closed'], { message: 'status must be "open" or "closed"' })
  status?: string;

  // optional: höchster aktueller preis in cent
  @IsOptional() // GET /auctions ohne parameter funktioniert weiter
  @Type(() => Number) // aus der url kommt immer text: "5000" -> 5000
  @IsInt()
  @Min(0)
  maxPriceInCents?: number;
}
