import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { AuctionsModule } from './auctions/auctions.module.js';
import { BidsModule } from './bids/bids.module.js';

@Module({
  imports: [
    // Liest die .env-Datei ein
    ConfigModule.forRoot(),
    // Der Datenbankpfad kommt aus der Umgebung (DATABASE_PATH), nicht aus dem Code
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'better-sqlite3',
        database: config.getOrThrow<string>('DATABASE_PATH'),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    AuthModule,
    UsersModule,
    AuctionsModule,
    BidsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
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
