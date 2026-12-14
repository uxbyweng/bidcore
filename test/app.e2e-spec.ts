import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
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
});
