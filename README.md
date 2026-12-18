# BidCore

Auction app for vintage finds and new items. Sellers list items, others bid, and when the time is up the highest bid wins. A NestJS REST API enforces the bidding rules. A Next.js client talks to it from the server only, so the browser never sees the API or the token.

<img src="docs/screenshot-auctions.png" alt="Auction list in the BidCore web client" width="50%">

- **API:** NestJS · TypeScript · TypeORM · PostgreSQL · JWT + Argon2id · Docker · Vitest · Bruno
- **Web client:** Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · shadcn/ui · React Hook Form · Vitest

## Project structure

```
bidcore/
├── src/             NestJS API (port 4000)
│   └── migrations/  database migrations, run by the production image
├── test/            API end-to-end tests
├── bruno_api/       Bruno collection for manual API tests
├── docs/            Design decisions, screenshots
├── web/             Next.js web client (port 3000), with its own Dockerfile
├── public/          first prototype client, removal tracked in #51
├── compose.yaml     databases for development, the whole app in the profile prod
└── Dockerfile       image of the API
```

## Quick start with Docker

Only [Docker Desktop](https://www.docker.com/products/docker-desktop/) is needed. One command builds both images and starts the database, the API and the web client:

```bash
git clone https://github.com/uxbyweng/bidcore.git
cd bidcore
cp .env.docker.example .env.docker
docker compose --profile prod up -d --build --wait
```

Open http://localhost:3000 and sign up. Stop everything with `docker compose --profile prod down`. Details: [Run the whole app in Docker](#run-the-whole-app-in-docker).

## Getting started

You need Node.js 24 or newer, npm and [Docker Desktop](https://www.docker.com/products/docker-desktop/). PostgreSQL runs in containers, there is nothing else to install. API and web client run side by side in two terminals.

**1. Clone and start the databases**

```bash
git clone https://github.com/uxbyweng/bidcore.git
cd bidcore
docker compose up -d --wait
```

This starts two PostgreSQL 18 containers and returns once both accept connections. `db` (port 5432) keeps your data in a named volume, so it survives `docker compose down`. `db-test` (port 5433) is used by the end-to-end tests and lives in memory, so it is empty after every restart. The ports are published on `127.0.0.1` only, so other devices on your network can't reach them. After a restart of your machine, run `docker compose up -d --wait` again.

**2. API (terminal 1, in `bidcore`)**

```bash
npm ci
cp .env.example .env
npm run start:dev
```

The API runs on http://localhost:4000. Quick check: http://localhost:4000/auctions returns `[]`.

**3. Web client (terminal 2, from the folder you cloned into)**

```bash
cd bidcore/web
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000 and sign up, or load the demo data first.

**4. Demo data (optional, the API must be running)**

```bash
cd bidcore/web
npm run seed
```

Creates the users `retro_rita`, `synth_sam` and `pixel_pete` (password for all: `retro-demo-password`) and six auctions with product illustrations, uploaded through the API like everything else. Signed in as `retro_rita` you see every state: your own listing, leading, outbid, an auction ending within the hour, and one minute after seeding a won auction.

Running the seed again adds the auctions a second time. To start from an empty database, reset it first:

```bash
docker compose exec db psql -U postgres -d bidcore -c 'TRUNCATE users CASCADE;'
```

This empties every table, your own accounts included: `CASCADE` follows the foreign keys from users to auctions, bids and images. For the profile `prod`, `docker compose --profile prod down` is enough, because `db-prod` lives in memory.

## Environment variables

Both apps come with an example file. The values work locally as they are.

| File             | Variable                  | What it does                                                                                                                                |
| ---------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `.env`           | `DATABASE_URL`            | Connection to PostgreSQL, `postgres://postgres:postgres@localhost:5432/bidcore` for the `db` service                                        |
| `.env`           | `MIGRATIONS_DATABASE_URL` | Database the TypeORM CLI compares and migrates: `db-prod` on port 5434, see [Migrations](#migrations)                                       |
| `.env`           | `PORT`                    | Port of the API (default `4000`). If you change it, change `BIDCORE_API_URL` too.                                                           |
| `.env`           | `JWT_SECRET`              | Signs the login tokens, known only to the API. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `.env.docker`    | `JWT_SECRET`, `PORT`      | Same for the API container in the profile `prod`. Its `DATABASE_URL` is set by `compose.yaml` and points to `db-prod`.                      |
| `web/.env.local` | `BIDCORE_API_URL`         | Base URL of the API. Read on the server only, also used by `npm run seed`.                                                                  |

The end-to-end tests don't read `.env`. Their Vitest config points to `db-test` on port 5433.

## Run the whole app in Docker

The profile `prod` runs the production images the way a hosting platform would: built from the Dockerfiles, configured through environment variables only, and next to a database of its own, so your development data stays untouched.

```bash
cp .env.docker.example .env.docker
docker compose --profile prod up -d --build --wait
```

| Service   | Port             | What it is                                                           |
| --------- | ---------------- | -------------------------------------------------------------------- |
| `web`     | `127.0.0.1:3000` | Next.js standalone server, reaches the API by its service name `app` |
| `app`     | `127.0.0.1:4000` | NestJS API, runs pending migrations on start                         |
| `db-prod` | `127.0.0.1:5434` | PostgreSQL in memory, empty after every restart                      |

Each service starts once the one it depends on is healthy. `docker compose up` without the profile still starts only the two development databases.

- **Stop the dev servers first.** Docker publishes the ports on `127.0.0.1`, while `npm run start:dev` and `next dev` also listen on `::1`. Then `localhost` can silently reach a dev server instead of the container.
- **Demo data:** `cd web && npm run seed` talks to port 4000, which is now the API container.
- **Sign-in:** in production the session cookie is `Secure`. Chrome and Firefox accept it on `http://localhost`, Safari doesn't.
- **Stop:** `docker compose --profile prod down`

### Run the published image

To try the API without cloning the repository, start an empty database and run the image from Docker Hub. It is built for `linux/amd64` and `linux/arm64`.

```bash
docker run --name bidcore-demo-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=bidcore -p 127.0.0.1:5434:5432 -d postgres:18
docker run --name bidcore-api --init -p 127.0.0.1:4000:4000 \
  -e DATABASE_URL=postgres://postgres:postgres@host.docker.internal:5434/bidcore \
  -e JWT_SECRET=a-long-random-secret-for-local-use-only \
  -d uxbyweng/bidcore-api:1.1
```

Then open http://localhost:4000/auctions. The image creates its tables through migrations, so it needs an empty database, not the development database `db`, whose tables come from `synchronize`. Port 5434 is the same as `db-prod`, so stop the profile `prod` first.

## Migrations

Production gets its schema from migrations in `src/migrations`, development and tests keep `synchronize`. After changing an entity:

```bash
docker compose --profile prod up -d --wait db-prod
npm run migration:run
npm run migration:generate -- src/migrations/<Name>
```

`db-prod` lives in memory and is empty after every start, so `migration:run` first brings it to the current schema. The TypeORM CLI then compares the entities with it and writes only the difference. The next start of the production image runs the new migration. `npm run migration:revert` undoes the last one.

## Pages

| Page                                            | Guest      | Signed in                             |
| ----------------------------------------------- | ---------- | ------------------------------------- |
| `/` Auction list, open or ended                 | ✓          | ✓                                     |
| `/auctions/:id` Details, bid history, countdown | Read only  | Bid form, except on your own auctions |
| `/auctions/new` Create a listing                | → `/login` | ✓                                     |
| `/my-bids` Leading, outbid, won or lost         | → `/login` | ✓                                     |
| `/login`, `/register`                           | ✓          | → `/`                                 |

## API routes

| Method | Path                  | Token | What it does                                                                                         |
| ------ | --------------------- | ----- | ---------------------------------------------------------------------------------------------------- |
| POST   | `/auth/register`      | no    | Create a user (password 15–128 characters)                                                           |
| POST   | `/auth/login`         | no    | Returns `{ accessToken }`, valid for 1 hour                                                          |
| GET    | `/auctions`           | no    | List auctions. Filters: `?status=open\|closed`, `?maxPriceInCents=`                                  |
| GET    | `/auctions/:id`       | no    | One auction with current price, bid count, status and winner                                         |
| POST   | `/auctions`           | yes   | Create an auction (runs 3 days if no `endsAt` is given)                                              |
| PATCH  | `/auctions/:id`       | yes   | Change title/description (seller only, no bids yet)                                                  |
| DELETE | `/auctions/:id`       | yes   | Delete an auction (seller only, no bids yet)                                                         |
| POST   | `/auctions/:id/image` | yes   | Upload or replace the image (seller only, no bids yet). JPEG, PNG or WebP up to 5 MB, stored as WebP |
| GET    | `/auctions/:id/image` | no    | The image as WebP, cached for a year (the URL changes with every upload)                             |
| GET    | `/auctions/:id/bids`  | no    | All bids of an auction, highest first                                                                |
| POST   | `/auctions/:id/bids`  | yes   | Place a bid `{ amountInCents }`                                                                      |
| GET    | `/me/bids`            | yes   | My auctions with status `leading`, `outbid`, `won` or `lost`                                         |

Token = `Authorization: Bearer <accessToken>`. All prices are whole cents (`2500` = €25.00).

## Key decisions

- **The user comes from the token, never from the request body.** Unknown fields are rejected with 400, so nobody can act in someone else's name.
- **Private by default.** A global auth guard protects every route. Public routes need an explicit `@Public()`.
- **The current price is calculated, not stored.** The bids are the single source of truth, so nothing can get out of sync.
- **The browser never talks to the API.** The token sits in an httpOnly cookie, the API client is `server-only`, and changes go through Server Functions.
- **One set of form rules, checked three times.** In the form for instant feedback, in the Server Function, and finally by the API.
- **Accessibility is part of the design.** Text contrast meets WCAG AA, one visible focus style everywhere, state never shown by color alone, form errors linked to their fields.

All decisions with their reasoning, and the full list of known limits: [docs/decisions.md](docs/decisions.md)

## Known limits

- Two simultaneous bids can both pass the price check (no transaction yet).
- No bid increments, no extension for last-second bids.
- Tokens can't be revoked, no rate limiting on login.
- No pagination.
- No live prices: the page updates on reload or after your own bid (#48).

## Testing

- **Web client:** unit tests for formatting, form rules and status logic: `cd web && npm test`
- **API:** end-to-end tests with Vitest and Supertest against the `db-test` container: `npm run test:e2e`. Every test starts with empty tables, the files run one after another, and the time zone is fixed to `Europe/Berlin`, so time-zone bugs show up on every machine.
- **Manual:** Bruno collection in `bruno_api/` with happy paths and error cases (400–409)

## Workflow

Every feature is an issue with acceptance criteria, labels and a milestone ([v0.1 MVP](https://github.com/uxbyweng/bidcore/milestone/1), [PostgreSQL & Docker](https://github.com/uxbyweng/bidcore/milestone/3), [Docker Compose & Production Image](https://github.com/uxbyweng/bidcore/milestone/6), [v0.2](https://github.com/uxbyweng/bidcore/milestone/2)). One branch per issue.

## Author

Karsten Weng · [weng.eu](https://weng.eu) · [GitHub](https://github.com/uxbyweng)
