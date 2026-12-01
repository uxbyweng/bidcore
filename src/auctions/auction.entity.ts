import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity.js';

@Entity('auctions')
export class Auction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  title: string;

  @Column({ length: 2000 })
  description: string;

  // Preise immer ohne Komma in ganzen Cent -> 1999 = 19,99 €
  @Column('integer')
  startingPriceInCents: number;

  // Wird beim Speichern automatisch auf "jetzt" gesetzt
  @CreateDateColumn()
  createdAt: Date;

  @Column('datetime')
  endsAt: Date;

  // Viele Auktionen gehören zu einem User (dem Verkäufer)
  @ManyToOne(() => User, { nullable: false, eager: true })
  seller: User;
}
