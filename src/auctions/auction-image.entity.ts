import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Auction } from './auction.entity.js';

// bilder einer auktion in eigener tabelle -> später mehrere bilder pro auktion möglich
// pro auktion jede position nur einmal
@Entity('auction_images')
@Unique(['auctionId', 'position'])
export class AuctionImage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  auctionId: string;

  // auktion gelöscht -> ihre bilder auch
  @ManyToOne(() => Auction, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'auctionId' })
  auction: Auction;

  // reihenfolge, vorerst immer 0 (= hauptbild)
  @Column('integer', { default: 0 })
  position: number;

  // die bilddaten selbst
  // select: false -> nur laden, wenn wir sie wirklich brauchen (nicht bei jeder liste)
  @Column({ type: 'bytea', select: false })
  data: Buffer;

  @Column({ length: 50 })
  contentType: string;

  // ändert sich bei jedem neuen upload -> neue bild-url, der alte cache greift nicht mehr
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
