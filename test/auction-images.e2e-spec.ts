import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import sharp from 'sharp';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { clearDatabase } from './clear-database.js';
import { signUp } from './sign-up.js';

// testbild: einfarbiges jpeg mit exif-daten, die nach dem upload weg sein müssen
async function createJpeg(width: number, height: number): Promise<Buffer> {
  return sharp({
    create: { width, height, channels: 3, background: '#ff5a30' },
  })
    .jpeg()
    .withExif({ IFD0: { Copyright: 'BidCore test' } })
    .toBuffer();
}

describe('Auction images (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    // alle tests mit leeren tabellen starten lassen
    await clearDatabase(app);
  });

  afterEach(async () => {
    await app.close();
  });

  // auktion anlegen, gibt die id zurück
  async function createAuction(token: string): Promise<string> {
    const response = await request(app.getHttpServer())
      .post('/auctions')
      .set('Authorization', 'Bearer ' + token)
      .send({
        title: 'Atari 2600',
        description: 'Wood grain model with two joysticks.',
        startingPriceInCents: 5000,
      })
      .expect(201);
    return response.body.id;
  }

  // bild als multipart-feld "image" hochladen
  function uploadImage(id: string, token: string, file: Buffer) {
    return request(app.getHttpServer())
      .post('/auctions/' + id + '/image')
      .set('Authorization', 'Bearer ' + token)
      .attach('image', file, 'photo.jpg');
  }

  it('speichert ein JPEG als WebP, höchstens 1600px breit und ohne Metadaten', async () => {
    const token = await signUp(app, 'ada');
    const id = await createAuction(token);

    const upload = await uploadImage(
      id,
      token,
      await createJpeg(2000, 1000),
    ).expect(201);
    expect(upload.body.imageUrl).toContain('/auctions/' + id + '/image?v=');

    const response = await request(app.getHttpServer())
      .get(upload.body.imageUrl)
      .expect(200);
    expect(response.headers['content-type']).toBe('image/webp');
    expect(response.headers['cache-control']).toBe(
      'public, max-age=31536000, immutable',
    );

    // 2000x1000 -> 1600x800, seitenverhältnis bleibt
    const metadata = await sharp(response.body as Buffer).metadata();
    expect(metadata.format).toBe('webp');
    expect(metadata.width).toBe(1600);
    expect(metadata.height).toBe(800);
    expect(metadata.exif).toBeUndefined();
  });

  it('ersetzt das Bild bei einem zweiten Upload', async () => {
    const token = await signUp(app, 'ada');
    const id = await createAuction(token);

    const first = await uploadImage(
      id,
      token,
      await createJpeg(2000, 1000),
    ).expect(201);
    const second = await uploadImage(
      id,
      token,
      await createJpeg(800, 600),
    ).expect(201);

    // neue url, damit der browser nicht das alte bild aus dem cache zeigt
    expect(second.body.imageUrl).not.toBe(first.body.imageUrl);

    // das neue bild wird ausgeliefert (kleiner als 1600 -> nicht vergrößert)
    const response = await request(app.getHttpServer())
      .get('/auctions/' + id + '/image')
      .expect(200);
    const metadata = await sharp(response.body as Buffer).metadata();
    expect(metadata.width).toBe(800);

    // weiterhin nur ein bild in der datenbank
    const rows = await app
      .get(DataSource)
      .query('SELECT COUNT(*) AS count FROM auction_images');
    expect(Number(rows[0].count)).toBe(1);
  });

  it('lehnt eine Textdatei mit .jpg-Endung ab (400)', async () => {
    const token = await signUp(app, 'ada');
    const id = await createAuction(token);

    const response = await uploadImage(
      id,
      token,
      Buffer.from('this is not an image'),
    ).expect(400);
    expect(response.body.message).toBe(
      'Only JPEG, PNG and WebP images are allowed',
    );
  });

  it('lehnt Dateien über 5 MB ab (413)', async () => {
    const token = await signUp(app, 'ada');
    const id = await createAuction(token);

    const tooLarge = Buffer.alloc(5 * 1024 * 1024 + 1);
    await uploadImage(id, token, tooLarge).expect(413);
  });

  it('erlaubt nur dem Verkäufer den Upload (403)', async () => {
    const adaToken = await signUp(app, 'ada');
    const bobToken = await signUp(app, 'bob');
    const id = await createAuction(adaToken);

    await uploadImage(id, bobToken, await createJpeg(800, 600)).expect(403);
  });

  it('antwortet ohne Bild mit 404 und ohne Cache-Header', async () => {
    const token = await signUp(app, 'ada');
    const id = await createAuction(token);

    const response = await request(app.getHttpServer())
      .get('/auctions/' + id + '/image')
      .expect(404);
    // ein "kein bild" darf nicht ein jahr im cache liegen
    expect(response.headers['cache-control']).toBeUndefined();
  });

  it('liefert imageUrl null ohne Bild', async () => {
    const token = await signUp(app, 'ada');
    const id = await createAuction(token);

    const response = await request(app.getHttpServer())
      .get('/auctions/' + id)
      .expect(200);
    expect(response.body.imageUrl).toBeNull();
  });
});
