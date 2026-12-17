# Design decisions

Why BidCore is built the way it is. Back to the [README](../README.md).

## Project setup

- **Two independent apps in one repository.** The API lives in the root, the web client in `web/`. Each has its own `package.json` and no workspaces are involved, so each app starts and builds on its own. The root `tsconfig.json` and Vitest config exclude `web/`.
- **The seed script only uses the public API.** It exercises the real endpoints and doesn't depend on the database schema.
- **The prototype client in `public/` stays until the end.** The visual design was taken over from it. Its removal is tracked in #51.

## Database and Docker

- **PostgreSQL instead of SQLite.** A hosting platform keeps no files between deploys, and two instances can't share one SQLite file. Locally PostgreSQL 18 runs in Docker, so the tests run against the same database as production. The `pg` driver is plain JavaScript, unlike `better-sqlite3`, which removes a native build step from the image.
- **A separate test database.** The end-to-end tests use `bidcore-db-test` on port 5433 and never touch the development data. Every test empties all tables with one `TRUNCATE … CASCADE`, and the test files run one after another, because parallel files would clear tables under each other.
- **Every date column is `timestamptz`.** `timestamp` has no time zone: PostgreSQL writes `now()` in UTC, the driver reads it back as local time, and `createdAt` was off by one hour. A test fixed to `Europe/Berlin` showed the bug first, then the column type fixed it.
- **Raw SQL quotes camelCase columns.** PostgreSQL lowercases unquoted names, so `bidderId` has to be written as `"bidderId"`.
- **The `.dockerignore` is an allowlist.** Only `src`, `public` and the package and config files reach the image. A new `.env` file or folder can't slip in by accident.
- **The Dockerfile installs before it copies the code.** `npm ci` stays cached as long as the dependencies don't change, so a rebuild after a code change takes seconds. `NODE_ENV=production` is set after the build, otherwise `npm ci` would skip the build tools. No secret is part of the image, configuration comes in at start time.
- **The published image is multi-platform.** It is built for `linux/amd64` and `linux/arm64`, so it runs on most servers and on ARM laptops.

## API

- **The user comes from the token, never from the request body.** `seller` and `bidder` are relations to `User` and are set from the token. The global `ValidationPipe` runs with `whitelist` and `forbidNonWhitelisted`, so an unknown field such as `seller` in the body is a 400.
- **Private by default.** A global auth guard protects every route. Public routes need an explicit `@Public()`, so a forgotten decorator means closed, not open.
- **Long passwords instead of composition rules.** 15–128 characters, no special-character rules, following NIST guidance. Passwords are hashed with Argon2id, responses show the username, never the hash.
- **The current price is calculated, not stored.** Price = highest bid, or the starting price if there are no bids. The same goes for open/closed: it is derived from `endsAt` on every read.
- **Prices are whole cents.** No floating-point rounding. They are only formatted for display, and price inputs accept a comma or a dot.
- **Bidding has its own module.** All bidding rules live in `BidsService`. It may call `AuctionsService`, never the other way round, so there are no circular dependencies.
- **The most basic problem is reported first.** Order of checks for a bid: 401 no token → 400 invalid input → 404 auction not found → 403 own auction → 409 auction ended → 409 amount too low. PATCH and DELETE follow the same order: 404 → 403 → 409.
- **Sorting follows what people need.** Open auctions ending soonest come first, ended ones latest first. Bids are listed highest first.
- **`/me/bids` instead of `/users/me/bids`.** Shorter, and leaves room for `/me/auctions`. It returns the current price and end date as well, so the client needs no extra request per auction.

## Web client

- **The browser never talks to the API.** `BIDCORE_API_URL` is not a `NEXT_PUBLIC_` variable, so there is no CORS setup and the token never leaves the server. `lib/api.ts` and `lib/session.ts` import `server-only`, so the build fails if browser code pulls them in.
- **The token lives in an httpOnly cookie.** `SameSite=Lax`, `Secure` in production, same lifetime as the token (1 hour). Browser JavaScript can't read it. The username in the header is read from the token payload without checking the signature, because only the API knows the secret. It is for display only, every protected action is checked by the API.
- **Server Components by default.** Pages load their data on every request, so prices and bids are never cached. Client components exist only where the browser has to do something: the forms, the countdown, the mobile menu and the desktop navigation. Sign-in, sign-up, new listings and bids go through Server Functions instead of extra API routes: less code and no additional public endpoint.
- **Filters live in the URL.** `/?status=closed` can be bookmarked and shared, the back button works, and there is no client state to manage.
- **One set of form rules, checked three times.** Forms use `noValidate` and plain rule functions in `web/lib/*-rules.ts` instead of browser messages, so the texts are consistent and testable. React Hook Form uses them for instant feedback, the Server Function checks again, and the API has the final say. Errors are mapped per status code. For 409 the API's message is shown, because 409 can mean "too low" or "ended".
- **After a bid, the page always reloads its data, even when the bid fails.** If someone outbid you in the meantime, you see the new price and the new minimum right away.
- **Errors end up in the right place.** An unknown auction shows its own not-found page, and an ID that isn't a UUID never reaches the API. A rejected token on page load leads to `/session-expired`, a route handler that deletes the cookie and redirects to `/login`. It has to be a route handler: pages can't delete cookies while rendering, and without it `/login` would send a user with a dead token straight back to `/`. Everything else lands in `error.tsx` with a retry button.
- **End dates are converted in the browser.** `datetime-local` has no time zone, so the form turns the value into an ISO string before sending it. The seller's local time is what counts.

## Design and accessibility

- **Brand colors are tokens.** `--plum`, `--blood-orange`, `--butter` and the rest are mapped onto the shadcn roles (`primary`, `accent`, `destructive` …). A new color means one change in one place.
- **Contrast is checked, not assumed.** Orange text uses `blood-orange-dark` at about 5:1 (WCAG AA) instead of `blood-orange` at about 3:1.
- **One focus style everywhere.** `:focus-visible` with a 3 px plum outline and 2 px offset replaces the shadcn focus ring.
- **State never relies on color alone.** The active link is also underlined and carries `aria-current="page"`, status badges have a text label.
- **Accessible forms and menus.** Hints and errors are linked with `aria-describedby`, invalid fields get `aria-invalid`, server errors use `role="alert"`, loading states `role="status"`. Character counters are `aria-hidden`, so screen readers announce the error, not every keystroke. The mobile menu sets `aria-expanded` and `aria-controls`, closes on Escape and returns focus to its button.
- **Self-hosted fonts.** Bricolage Grotesque for headings, DM Sans for text, DM Mono for prices, loaded through `next/font`, so the layout doesn't jump while fonts load.
- **Cards instead of a table on "My bids".** Five values per row are too tight on a phone.

## Known limits and next steps

| Limit | Next step |
|---|---|
| Two bids at the same time can both pass the price check, because reading the highest bid and saving are not one transaction. | Make check and save atomic: a conditional insert, or optimistic locking with a version column on the auction. |
| No bid increments and no extension for last-second bids. 1 cent more is enough, the auction ends exactly at `endsAt`. | Minimum increment per price range, extend `endsAt` when a bid comes in during the last minutes. |
| Nothing happens when an auction ends. The winner is only calculated when someone reads it. | Scheduled job that closes ended auctions and stores the winner. |
| Tokens can't be revoked. Signing out deletes the cookie, but the token stays valid at the API until it expires. No refresh token, so users sign in again after an hour. No rate limiting on login. | Short-lived access token plus refresh token with a denylist, `@nestjs/throttler` on `/auth/login`. |
| Register answers 409 when a username is taken. Login gives the same message for a wrong username and a wrong password. | Accepted: usernames are public anyway, they appear in every bid history. |
| `synchronize: true` changes the schema on every start, without migrations. Changing a column type can drop its data. | TypeORM migrations before the first deployment. |
| No pagination, and `/me/bids` runs one query per auction (N+1). | Pagination on list endpoints, one joined query for `/me/bids`. |
| Dates are formatted on the server, in the server's time zone. Locally that is your own, on a deployed server it may not be. The countdown runs in the browser and is not affected. | Format dates in the browser, or pass the user's time zone along. |
| No live data. Prices update on the next page load or after your own bid. When the countdown hits zero, the bid form stays until the page reloads; the API rejects late bids with 409. | Poll price and status on open auction pages (#48). |
| `/session-expired` signs out anyone who opens the link, also from another site. | Accepted: nothing happens beyond the sign-out. |
