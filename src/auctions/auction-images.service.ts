import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import sharp from 'sharp';
import { AuctionImage } from './auction-image.entity.js';

// maximale breite für gespeicherte bilder
const MAX_WIDTH = 1600;

// ein bild, wie es ausgeliefert wird
export type StoredImage = {
  data: Buffer;
  contentType: string;
};

// alles rund ums auktionsbild: umwandeln, speichern, laden
// soll später ein cloud-dienst die bilder speichern, ändert sich nur diese datei
@Injectable()
export class AuctionImagesService {
  constructor(
    @InjectRepository(AuctionImage)
    private readonly imagesRepository: Repository<AuctionImage>,
  ) {}

  // jpeg/png/webp -> webp, höchstens 1600px breit, ohne metadaten (exif, gps)
  private async convertToWebp(input: Buffer): Promise<Buffer> {
    return sharp(input)
      .rotate() // hochkant-fotos richtig drehen, bevor die exif-daten wegfallen
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  }

  // bild speichern, ein vorhandenes hauptbild wird ersetzt
  async save(auctionId: string, input: Buffer): Promise<void> {
    let data: Buffer;
    try {
      data = await this.convertToWebp(input);
    } catch {
      // richtiger dateityp, aber kaputte datei -> 400 statt 500
      throw new BadRequestException('The image could not be read');
    }

    // schon ein hauptbild da? -> überschreiben, sonst neu anlegen
    let image = await this.imagesRepository.findOneBy({
      auctionId: auctionId,
      position: 0,
    });
    if (!image) {
      image = this.imagesRepository.create({
        auctionId: auctionId,
        position: 0,
      });
    }

    image.data = data;
    image.contentType = 'image/webp';
    await this.imagesRepository.save(image);
  }

  // hauptbild mit daten laden (null = kein bild)
  async find(auctionId: string): Promise<StoredImage | null> {
    const image = await this.imagesRepository.findOne({
      where: { auctionId: auctionId, position: 0 },
      // data hat select: false -> hier ausdrücklich mitladen
      select: { id: true, data: true, contentType: true },
    });
    if (!image) {
      return null;
    }
    return { data: image.data, contentType: image.contentType };
  }

  // bild-urls für mehrere auktionen mit einer abfrage: auctionId -> url
  async findUrls(auctionIds: string[]): Promise<Map<string, string>> {
    const urls = new Map<string, string>();
    if (auctionIds.length === 0) {
      return urls;
    }

    // ohne bilddaten (select: false), nur id, auctionId, updatedAt usw.
    const images = await this.imagesRepository.find({
      where: { auctionId: In(auctionIds), position: 0 },
    });

    for (const image of images) {
      // ?v=... ändert sich bei jedem neuen upload -> browser lädt das neue bild
      const url =
        '/auctions/' +
        image.auctionId +
        '/image?v=' +
        image.updatedAt.getTime();
      urls.set(image.auctionId, url);
    }
    return urls;
  }

  // bild-url einer auktion (null = kein bild)
  async findUrl(auctionId: string): Promise<string | null> {
    const urls = await this.findUrls([auctionId]);
    const url = urls.get(auctionId);
    if (url === undefined) {
      return null;
    }
    return url;
  }
}
