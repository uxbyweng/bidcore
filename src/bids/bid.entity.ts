import {
  CreateDateColumn,
  Column,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Auction } from '../auctions/auction.entity.js';
import { User } from '../users/user.entity.js';

@Entity('bids')
export class Bid {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // nur ganze Cent wie bei auction
  @Column('integer')
  amountInCents: number;

  // timestamptz: exakter zeitpunkt mit zeitzone
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  // bieter
  @ManyToOne(() => User, { nullable: false, eager: true })
  bidder: User;

  @Index()
  @ManyToOne(() => Auction, { nullable: false, onDelete: 'CASCADE' })
  auction: Auction;
}
