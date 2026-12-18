import { Controller } from '@nestjs/common';
import {
  Post,
  Body,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  FileTypeValidator,
  Res,
  NotFoundException,
  StreamableFile,
} from '@nestjs/common';
import { UpdateAuctionDto } from './dto/update-auction.dto.js';
import type { AuthUser } from '../auth/auth.types.js';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import { AuctionResponseDto } from './dto/auction-response.dto.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { AuctionsService } from './auctions.service.js';
import { Public } from '../auth/public.decorator.js';
import { FindAuctionsQueryDto } from './dto/find-auctions-query.dto.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuctionImagesService } from './auction-images.service.js';
import type { Response } from 'express';

// höchstens 5 mb pro bild
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

// hochgeladene datei, multer hält sie im arbeitsspeicher
type UploadedImage = {
  buffer: Buffer;
  mimetype: string;
  size: number;
};

@Controller('auctions')
export class AuctionsController {
  constructor(
    private readonly auctionsService: AuctionsService,
    private readonly auctionImagesService: AuctionImagesService,
  ) {}

  // Erstellt eine neue Auktion
  @Post()
  async create(@Body() dto: CreateAuctionDto, @CurrentUser() user: AuthUser) {
    const auction = await this.auctionsService.create(dto, user.id);
    return AuctionResponseDto.fromEntity(auction);
  }

  // Alle Auktionen, auch ohne Token
  @Public()
  @Get()
  async findAll(
    @Query() query: FindAuctionsQueryDto,
  ): Promise<AuctionResponseDto[]> {
    const results = await this.auctionsService.findAll(
      query.status,
      query.maxPriceInCents,
    );

    // jede auktion in ein dto umwandeln und preis + anzahl eintragen
    const list: AuctionResponseDto[] = [];
    // bild-urls aller auktionen mit einer abfrage holen
    const ids: string[] = [];
    for (const item of results) {
      ids.push(item.auction.id);
    }
    const imageUrls = await this.auctionImagesService.findUrls(ids);
    for (const item of results) {
      const dto = AuctionResponseDto.fromEntity(item.auction);
      dto.currentPriceInCents = item.currentPriceInCents;
      dto.bidCount = item.bidCount;

      // gewinner nur, wenn die auktion beendet ist
      if (dto.status === 'closed') {
        dto.winner = item.highestBidderUsername;
      }

      // bild-url, falls es ein bild gibt (sonst bleibt null)
      const imageUrl = imageUrls.get(dto.id);
      if (imageUrl !== undefined) {
        dto.imageUrl = imageUrl;
      }

      list.push(dto);
    }
    return list;
  }

  // eine Auktion, auch ohne Token
  @Public()
  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AuctionResponseDto> {
    const auction = await this.auctionsService.findOne(id);
    const bidInfo = await this.auctionsService.getBidInfo(auction);
    // console.log(bidInfo); -> { currentPriceInCents: 3000,  bidCount: 2,  highestBidderUsername: 'eva' }

    const dto = AuctionResponseDto.fromEntity(auction);
    // standardwerte mit den echten zahlen überschreiben
    dto.currentPriceInCents = bidInfo.currentPriceInCents;
    dto.bidCount = bidInfo.bidCount;

    // gewinner (nur wenn auktion beendet is)
    if (dto.status === 'closed') {
      dto.winner = bidInfo.highestBidderUsername;
    }

    dto.imageUrl = await this.auctionImagesService.findUrl(id);

    return dto;
  }

  // bild einer auktion, auch ohne token
  @Public()
  @Get(':id/image')
  async getImage(
    @Param('id', ParseUUIDPipe) id: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const image = await this.auctionImagesService.find(id);
    if (!image) {
      throw new NotFoundException('This auction has no image');
    }

    // erst hier, also nur wenn es ein bild gibt:
    // die url ändert sich bei jedem neuen bild (?v=...) -> browser darf ein jahr cachen
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

    // bytes direkt als datei schicken, nicht als json
    return new StreamableFile(image.data, {
      type: image.contentType,
      length: image.data.length,
    });
  }

  // titel bzw beschreibung updaten (nur verkäufer, nur ohne Gebote)
  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAuctionDto,
    @CurrentUser() user: AuthUser,
  ): Promise<AuctionResponseDto> {
    const auction = await this.auctionsService.update(id, dto, user.id);
    const response = AuctionResponseDto.fromEntity(auction);
    response.imageUrl = await this.auctionImagesService.findUrl(id);
    return response;
  }

  // bild hochladen oder ersetzen (nur verkäufer, nur ohne gebote)
  // multipart/form-data mit dem feld "image"
  @Post(':id/image')
  @UseInterceptors(
    FileInterceptor('image', { limits: { fileSize: MAX_IMAGE_SIZE } }),
  )
  async uploadImage(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          // typ aus dem dateiinhalt, nicht aus dem namen
          new FileTypeValidator({
            fileType: /^image\/(jpeg|png|webp)$/,
            errorMessage: 'Only JPEG, PNG and WebP images are allowed',
          }),
        ],
      }),
    )
    file: UploadedImage,
    @CurrentUser() user: AuthUser,
  ): Promise<AuctionResponseDto> {
    await this.auctionsService.uploadImage(id, file.buffer, user.id);
    // aktuelle auktion zurückgeben
    return this.findOne(id);
  }

  // auktion löshen (nur verkäufer, nur ohne gebote)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ): Promise<void> {
    await this.auctionsService.remove(id, user.id);
  }
}
