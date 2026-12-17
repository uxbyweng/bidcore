import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { clearDatabase } from './clear-database.js';
import { signUp } from './sign-up.js';

describe('App (e2e)', () => {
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

  it('GET / gibt es nicht mehr (404)', () => {
    return request(app.getHttpServer()).get('/').expect(404);
  });

  it('GET /auctions ist öffentlich (200)', () => {
    return request(app.getHttpServer()).get('/auctions').expect(200);
  });

  it('GET /me/bids ohne Token antwortet 401', () => {
    return request(app.getHttpServer()).get('/me/bids').expect(401);
  });

  it('POST /auth/register und /auth/login liefern einen Token', async () => {
    const user = { username: 'ada', password: 'a-long-password-123' };

    // registrieren -> 201
    await request(app.getHttpServer())
      .post('/auth/register')
      .send(user)
      .expect(201);

    // einloggen -> 200 mit token
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send(user)
      .expect(200);

    expect(typeof response.body.accessToken).toBe('string');
  });
  it('POST /auctions speichert createdAt mit der aktuellen Zeit', async () => {
    const token = await signUp(app, 'ada');

    const response = await request(app.getHttpServer())
      .post('/auctions')
      .set('Authorization', 'Bearer ' + token)
      .send({
        title: 'Atari 2600',
        description: 'Wood grain model with two joysticks.',
        startingPriceInCents: 5000,
      })
      .expect(201);

    // abstand zwischen createdAt und jetzt in millisekunden
    const createdAt = new Date(response.body.createdAt).getTime();
    const difference = Math.abs(Date.now() - createdAt);

    // höchstens 5 sekunden daneben
    expect(difference).toBeLessThan(5000);
  });
});
