import { DataSource } from 'typeorm';
import { User } from './users/user.entity.js';
import { Auction } from './auctions/auction.entity.js';
import { Bid } from './bids/bid.entity.js';
import { AuctionImage } from './auctions/auction-image.entity.js';

// Verbindung nur für die TypeORM-CLI (Migrationen erzeugen und ausführen).
// Die App selbst verbindet sich weiter über app.module.ts.

// .env einlesen: die CLI startet ohne Nest, also ohne ConfigModule
process.loadEnvFile();

const url = process.env.MIGRATIONS_DATABASE_URL;

// ohne URL gleich abbrechen, statt mit irgendeiner Datenbank zu arbeiten
if (!url) {
  throw new Error('MIGRATIONS_DATABASE_URL is missing in .env');
}

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: url,
  entities: [User, Auction, Bid, AuctionImage],
  // die gebauten Migrationen (src/migrations wird zu dist/migrations)
  migrations: ['dist/migrations/*.js'],
});
