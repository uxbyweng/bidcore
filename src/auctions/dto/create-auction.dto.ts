import { Transform, Type } from 'class-transformer';
import {
  IsDate,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinDate,
} from 'class-validator';

// Leerzeichen entfernen
const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateAuctionDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description: string;

  // Nur Ganze Cent: 1999 = 19,99 €
  @IsInt()
  @Min(1)
  startingPriceInCents: number;

  // Optional: wenn nicht da, setze es auf "jetzt + 3 Tage"
  @IsOptional()
  @Type(() => Date) // macht aus dem Text "2026-12-24T12:00:00Z" ein echtes Date
  @IsDate()
  @MinDate(() => new Date(), { message: 'endsAt must be in the future' })
  endsAt?: Date;
}
