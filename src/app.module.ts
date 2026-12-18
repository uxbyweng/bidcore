import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { AuctionsModule } from './auctions/auctions.module.js';
import { BidsModule } from './bids/bids.module.js';

@Module({
  imports: [
    // Liest die .env-Datei ein
    ConfigModule.forRoot(),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        // im produktions-image ist NODE_ENV=production (siehe Dockerfile)
        const production = config.get('NODE_ENV') === 'production';

        return {
          type: 'postgres',
          url: config.getOrThrow<string>('DATABASE_URL'),
          autoLoadEntities: true,
          // entwicklung und tests: tabellen automatisch an die entities anpassen
          // produktion: nie, dort ändern nur migrationen das schema
          synchronize: !production,
          // die gebauten migrationen (src/migrations wird zu dist/migrations)
          migrations: ['dist/migrations/*.js'],
          // produktion: offene migrationen beim start ausführen
          migrationsRun: production,
        };
      },
    }),
    AuthModule,
    UsersModule,
    AuctionsModule,
    BidsModule,
  ],
  providers: [
    {
      // Prüft jeden Request-Body gegen sein DTO
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true, // Felder, die kein DTO kennt, werden entfernt …
        forbidNonWhitelisted: true, // … bzw. führen zu einem 400
        transform: true,
      }),
    },
  ],
})
export class AppModule {}
