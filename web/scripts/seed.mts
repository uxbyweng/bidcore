// Fills a running bidcore API with demo users, auctions, images, and bids.
// Run it with: npm run seed (reads BIDCORE_API_URL from .env.local)
// It only uses the public HTTP API, no direct database access.

import { openAsBlob } from 'node:fs';

const apiUrl = process.env.BIDCORE_API_URL ?? 'http://localhost:4000';
const password = 'retro-demo-password';

type Listing = {
  title: string;
  description: string;
  startingPriceInCents: number;
  image: string; // file name in scripts/seed-images
  endsInMinutes?: number;
};

async function request(path: string, body: unknown, token?: string) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${apiUrl}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  if (!response.ok && response.status !== 409) {
    throw new Error(
      `POST ${path} answered ${response.status}: ${await response.text()}`,
    );
  }
  return response.json();
}

async function signIn(username: string): Promise<string> {
  // 409 means the user exists from an earlier run, the login still works
  await request('/auth/register', { username, password });
  const { accessToken } = await request('/auth/login', { username, password });
  return accessToken;
}

// uploads an illustration as multipart form, like a browser form would
async function uploadImage(token: string, auctionId: string, image: string) {
  const file = await openAsBlob(
    new URL(`./seed-images/${image}`, import.meta.url),
    {
      type: 'image/webp',
    },
  );
  const form = new FormData();
  form.append('image', file, image);

  // no Content-Type header: fetch sets multipart/form-data with its boundary itself
  const response = await fetch(`${apiUrl}/auctions/${auctionId}/image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!response.ok) {
    throw new Error(
      `Image upload answered ${response.status}: ${await response.text()}`,
    );
  }
}

async function list(token: string, listing: Listing): Promise<string> {
  const { endsInMinutes, image, ...fields } = listing;
  const endsAt = endsInMinutes
    ? new Date(Date.now() + endsInMinutes * 60_000).toISOString()
    : undefined;
  const auction = await request('/auctions', { ...fields, endsAt }, token);

  // the image has to come before the first bid, the API locks the auction after that
  await uploadImage(token, auction.id, image);
  return auction.id;
}

async function bid(token: string, auctionId: string, amountInCents: number) {
  await request(`/auctions/${auctionId}/bids`, { amountInCents }, token);
}

const rita = await signIn('retro_rita');
const sam = await signIn('synth_sam');
const pete = await signIn('pixel_pete');

// rita's own listing, runs 3 days
const c64 = await list(rita, {
  title: 'Commodore 64 with 1541 Floppy Drive',
  description:
    'Breadbin C64 from 1984, tested and working. Comes with the 1541 floppy drive, power supply and two joysticks.',
  startingPriceInCents: 12000,
  image: 'c64.webp',
});
// ends within the hour
const gameBoy = await list(pete, {
  title: 'Game Boy Color, Atomic Purple',
  description:
    'Light scratches on the screen cover, battery cover included. Tetris cartridge on top.',
  startingPriceInCents: 3500,
  image: 'gameboy.webp',
  endsInMinutes: 45,
});
const synth = await list(sam, {
  title: 'Roland Juno-106 Synthesizer',
  description:
    'All six voices work, serviced last year. A few scuffs on the side panels.',
  startingPriceInCents: 90000,
  image: 'synth.webp',
  endsInMinutes: 2 * 24 * 60,
});
const camera = await list(sam, {
  title: 'Polaroid SX-70 Instant Camera',
  description:
    'Folding instant camera, leather in good shape, shutter fires. Film not included.',
  startingPriceInCents: 9000,
  image: 'camera.webp',
  endsInMinutes: 24 * 60,
});
// no bids yet, shows the starting price
await list(pete, {
  title: 'Leather High-Top Sneakers, Size 43',
  description: 'Worn twice, white leather, original box.',
  startingPriceInCents: 6500,
  image: 'sneaker.webp',
});
// ends one minute after the seed, so there is an ended auction with a winner
const walkman = await list(sam, {
  title: 'Sony Walkman WM-2 Cassette Player',
  description:
    'New belt fitted, plays at the right speed. Belt clip and headphones included.',
  startingPriceInCents: 3000,
  image: 'walkman.webp',
  endsInMinutes: 1,
});

// signed in as retro_rita you see every state:
// own listing (c64), leading and ending soon (game boy), outbid (synth),
// leading (camera), won (walkman, after one minute)
await bid(sam, c64, 12000);
await bid(pete, c64, 13500);

await bid(rita, gameBoy, 3500);
await bid(sam, gameBoy, 4000);
await bid(rita, gameBoy, 4500);

await bid(rita, synth, 90000);
await bid(pete, synth, 95000);

await bid(pete, camera, 9000);
await bid(rita, camera, 9900);

await bid(pete, walkman, 3000);
await bid(rita, walkman, 3500);

console.log(
  `Seeded ${apiUrl}. Users retro_rita, synth_sam, and pixel_pete share the password "${password}".`,
);
