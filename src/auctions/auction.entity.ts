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

  // timestamptz: exakter zeitpunkt mit zeitzone (timestamp ohne zone liefert falsche zeiten)
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @Column({ type: 'timestamptz' })
  endsAt: Date;

  // Ein User/Verkäufer kann viele Auktionen haben
  @ManyToOne(() => User, { nullable: false, eager: true })
  seller: User;
}
