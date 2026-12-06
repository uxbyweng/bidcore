# BidCore

A small auction platform as a side project: users list items, bid on them and see who won. With BidCore I wanted to build a REST API with real business rules (who may bid, when, how much) and a small, accessible client on top of it, written without a framework.

**Stack:** NestJS · TypeScript · TypeORM · SQLite · JWT + Argon2id · Vitest · Bruno · Vanilla HTML/CSS/JS

## Getting started

You need Node.js 24+ and npm. No database server needed, SQLite is just a file.

```bash
git clone https://github.com/uxbyweng/bidcore.git
cd bidcore
npm ci
cp .env.example .env
npm run start:dev
```

API: http://localhost:3000/auctions · Web client: http://localhost:3000/app/

**`.env`:** the values from `.env.example` work locally as they are.

- `DATABASE_PATH`: SQLite file, keep `data/bidcore.sqlite` (created on start)
- `PORT`: default `3000`
- `JWT_SECRET`: any long random string, e.g. from `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

**Try it:** the web client has no sign-up yet, so register users via the API (or use the [Bruno](https://www.usebruno.com/) collection in `bruno_api/`):

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"ada","password":"a-long-password-123"}'
```

Then log in at http://localhost:3000/app/.

## API routes

| Method   | Path                 | Token | What it does                                                         |
| -------- | -------------------- | ----- | -------------------------------------------------------------------- |
| `POST`   | `/auth/register`     | no    | Create a user (password min. 15 characters)                          |
| `POST`   | `/auth/login`        | no    | Returns `{ accessToken }`, valid for 1 hour                          |
| `GET`    | `/auctions`          | no    | Running auctions. Filters: `?status=open\|closed`, `?maxPriceInCents=` |
| `GET`    | `/auctions/:id`      | no    | One auction with current price, bid count, status and winner         |
| `POST`   | `/auctions`          | yes   | Create an auction (runs 3 days if no `endsAt` is given)              |
| `PATCH`  | `/auctions/:id`      | yes   | Change title/description (seller only, no bids yet)                  |
| `DELETE` | `/auctions/:id`      | yes   | Delete an auction (seller only, no bids yet)                         |
| `GET`    | `/auctions/:id/bids` | no    | All bids of an auction, highest first                                |
| `POST`   | `/auctions/:id/bids` | yes   | Place a bid `{ amountInCents }`                                      |
| `GET`    | `/me/bids`           | yes   | My auctions with status `leading`, `outbid`, `won` or `lost`         |
| `GET`    | `/`                  | yes   | Hello World from the Nest starter                                    |
| `GET`    | `/app/`              | no    | Web client (static files from `public/`)                             |

Token = `Authorization: Bearer <accessToken>`. All prices are whole cents (`2500` = 25,00 €).

## Design decisions

1. **Auctions reference users, the user comes from the token.** `seller` and `bidder` are relations to `User`. They are never read from the request body, so nobody can act in someone else's name. Responses only show the username, never the password hash.
2. **The current price is calculated, not stored.** Price = highest bid, or the starting price if there are no bids. The bids are the single source of truth, so nothing can get out of sync.
3. **Own module for bids.** All bidding rules live in `BidsService`. It may call `AuctionsService`, but not the other way around.
4. **Private by default.** The auth guard runs on every route. Public routes need an explicit `@Public()`, so a forgotten decorator means closed, not open.
5. **Order of checks for a bid:** `401` no token → `400` invalid input → `404` auction not found → `403` own auction → `409` auction ended → `409` amount too low. The most basic problem is reported first. PATCH/DELETE work the same way: `404` → `403` → `409`.
6. **`/me/bids` instead of `/users/me/bids`.** Short, and leaves room for `/me/auctions` later.
7. **Web client without framework.** API data is only rendered with `textContent` (no XSS), messages use `role="status"`, icon buttons have `aria-label`. All colors and fonts are CSS variables in `:root`.

## Known limits

- **Two bids at the same time** can both pass the check, because reading the highest bid and saving are not in one transaction.
- **No bid increments and no extension** for last-second bids. 1 cent more is enough, the auction ends exactly at `endsAt`.
- **Nothing happens when an auction ends.** The winner is only calculated when someone reads it.
- **Tokens can't be revoked** (no logout, no refresh token), and **no rate limiting** on login.
- **Usernames can be found out** via `409` on register.
- **SQLite and `synchronize: true`:** one instance, no migrations.
- **No pagination,** and `/me/bids` runs one query per auction (N+1).

## Testing

- Bruno collection in `bruno_api/` with happy paths and error cases (`400`–`409`)
- `npm run test:e2e` (Vitest + Supertest)
