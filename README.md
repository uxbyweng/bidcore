# BidCore

REST API for online auctions: users list items, place bids and see who won.

**Stack:** NestJS · TypeScript · TypeORM · SQLite · JWT + Argon2id · Swagger/OpenAPI · Vitest/Supertest

> **Work in progress.** Progress is tracked on the [Kanban board](https://github.com/users/uxbyweng/projects/9).

## Überlegungen & Entscheidungen

1. Wo sollen die Gebote leben? Im AuctionSmodule oder in einem eingenen BidsModule (src/bids) mit Bid-Entity, BidService und BidsController?

> Entscheidung: eigenes BidsModule, dadurch stehen die Bietregeln gesammelt an einer Stelle. Wichtig dabei: BidsService kann AuctionService aufrufen aber nicht umgekkehrt

2. Woher soll der Preis und die Anzhal der Gebote kommen?

> Entscheidung: Bei jedem Lesen berechnen, dadurch gibt es eine einzige Wahrheit. Keine doppelten Daten. Alles ist in den geboten und es kann nichts auseionandergehen

3. Was soll für ein Preis soll bei einer Auktion ohne Gebote angezeigt werden?

> Entscheidung: Der Startpreis -> currentPriceInCents = startingPriceInCents

4. Refactoring-Idee im BidsService - eventuell den höchsten Preis nur an einer Stelle anstatt an drei Stellen berechnen

- mit BidsService.placeBid() werden nochmal alle Gebote geholt und per Schleife der höchste Preis gesucht, obwohl AuctionsService.getBidInfo() genau das Gleiche macht.
- in findAll() mache ich das über SQL - aber das ist gut so ...
- Idee: placeBid() rauswerfen und einfach getBidInfo() wiederverwenden

> Entscheidung: ja, machen

## Reihenfolge für Gebotsabgabe / mögliche status codes

- 1 Auktion laden -> 404 wenn es sie nicht gibt (unbekannt)
- 2 Auusschliessen dass Biieter nicht gleich Verkäufer ist -> 403
- 3 checken ob das Auktions Enddatum erreicht ist -> wenn ja 409
- 4 Mindestgebot ermitteln,
  - 4.1 Wenn noch kein Gebot vorhanden dann -> gebot muss > als der startpreis sein
  - 4.2 wenn bereits ein gebot abgeben worden ist -> gebot muss höher als das zuvor abgegebnee Gebot sein
  - 4.3 wenn fehler (z.b. weil gebot zuniedrig ist) dann -> 400
- 5 Gebot speichernn

## Getting Started

```bash
git clone https://github.com/uxbyweng/bidcore.git
cd bidcore
npm ci
cp .env.example .env
npm run start:dev
```
