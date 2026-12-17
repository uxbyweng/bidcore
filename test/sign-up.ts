import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';

const PASSWORD = 'a-long-password-123';

// user registrieren und einloggen, gibt den token zurück
export async function signUp(
  app: INestApplication<App>,
  username: string,
): Promise<string> {
  await request(app.getHttpServer())
    .post('/auth/register')
    .send({ username, password: PASSWORD })
    .expect(201);

  const response = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ username, password: PASSWORD })
    .expect(200);

  return response.body.accessToken;
}
