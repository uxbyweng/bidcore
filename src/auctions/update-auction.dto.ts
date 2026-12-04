import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

// Leerzeichen am Anfang und Ende entfernen
function trim(params: { value: unknown }) {
  const value = params.value;

  // checken, ob es ein string ist
  if (typeof value === 'string') {
    return value.trim();
  }

  return value;
}

// Nur title und description dürfen geändert werden - alles andere -> 400
export class UpdateAuctionDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title?: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description?: string;
}
