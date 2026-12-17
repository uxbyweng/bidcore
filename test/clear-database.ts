import type { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';

// tabellen leeren, die typeorm kennt (users, auctions, bids)
// so startet test mit leerer datenbank
export async function clearDatabase(app: INestApplication): Promise<void> {
  const dataSource = app.get(DataSource);

  // tabellennamen in "...": postgres macht sonst kleinbuchstaben daraus,
  // und "user" wäre sogar ein reserviertes wort
  const tables: string[] = [];
  for (const entity of dataSource.entityMetadatas) {
    tables.push('"' + entity.tableName + '"');
  }

  // CASCADE: auch tabellen mitleeren, die per foreign key darauf zeigen (bids -> auctions)
  await dataSource.query('TRUNCATE ' + tables.join(', ') + ' CASCADE');
}
