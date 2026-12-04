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

5. Wie soll BidCore aussehen und wo werden Farben und Schriften festgelegt?

- Alte Dinge verkaufen geht in Richtung 'Vintage'. dazu wäre ein eigener Look statt Standard-Blau cool
- farben, schriften besser an einer stelle vorhalten und nicht verstreut im CSS

> Entscheidung: Ein Papagei als App-Icon. Papagei „ruft die Gebote aus“. Farbkonzept Pflaume & Blutorange. Alle Farben und Schriften stehen als CSS-Variablen in `:root`. so hat auch das design seine single source of trueth

6. bei jedem Reload muss man sich neue einloggen. das nervt.

- eventuell wenn zeit noch ein Ticket schreiben und sessionStorage implementieren

> Entscheidung: noch nicht final entschieden. Erst die wichtigeren dinge umsetzen

7. Wie soll die neue Route heißen, wo die User ihre Gebote mit Status sehen?

- Vatiante 01: GET /me/bids
- Variante 02: GET /users/me/bids

> Entscheidung: GET /me/bids -> dann könnte es später perspektivisch auf eine profil dahsboard seite aufbauen mit /me/auctions, /me/settings etc ..

## Reihenfolge für Gebotsabgabe / mögliche status codes

- 1 Auktion laden -> 404 wenn es sie nicht gibt (unbekannt)
- 2 Auusschliessen dass Biieter nicht gleich Verkäufer ist -> 403
- 3 checken ob das Auktions Enddatum erreicht ist -> wenn ja 409
- 4 Mindestgebot ermitteln, (mit getBidInfo() aus dem AuctionsService)
  - 4.1 Wenn noch kein Gebot vorhanden dann -> gebot muss >= als der startpreis sein (genau der startpreis ist erlaubt)
  - 4.2 wenn bereits ein gebot abgeben worden ist -> gebot muss höher als das zuvor abgegebnee Gebot sein
  - 4.3 wenn fehler (z.b. weil gebot zuniedrig ist) dann -> 409
- 5 Gebot speichernn

## Reihenfolge für Auktion ändern / löschen (PATCH / DELETE)

- 1 Auktion laden -> 404 wenn es sie nicht gibt
- 2 checken ob der user der verkäufer ist -> wenn nicht 403
- 3 checken ob es schon gebote gibt -> wenn ja 409
- 4 PATCH: nur title und description übernehmen und mit save() speichern -> 200
- 4 DELETE: auktion löschen -> 204, danach gibt es 404

## Getting Started

```bash
git clone https://github.com/uxbyweng/bidcore.git
cd bidcore
npm ci
cp .env.example .env
npm run start:dev
```
