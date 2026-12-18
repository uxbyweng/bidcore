import 'server-only';
import { getToken } from '@/lib/session';
import type { Auction, AuctionStatus, Bid, MyBid } from '@/lib/types';

// http-status- error codes (404, 401, 500, ...)
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// optionen für anfragen ohne GET
type RequestOptions = {
  method?: string;
  body?: unknown;
};

// helper function fur alle api anfragen
async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  // wenn eingeloggt: token mitschicken
  const headers: Record<string, string> = {};
  const token = await getToken();

  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }

  // standard ist GET
  let method = 'GET';
  if (options.method) {
    method = options.method;
  }

  // body (json) mitschicken
  let body: string | undefined = undefined;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  const response = await fetch(getBaseUrl() + path, { method, headers, body });

  if (!response.ok) {
    let message = response.statusText; //  { message: '...' } oder { message: ['...', '...'] }

    try {
      const body = await response.json();
      if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      } else if (body.message) {
        message = body.message;
      }
    } catch {
      // wenn kein json -> statusText behalten
    }

    throw new ApiError(response.status, message);
  }

  return response.json();
}

function getBaseUrl(): string {
  const baseUrl = process.env.BIDCORE_API_URL;

  if (!baseUrl) {
    throw new Error('BIDCORE_API_URL is not set');
  }

  return baseUrl;
}

// GET /auctions bzw /auctions?status=open
export async function getAuctions(status?: AuctionStatus): Promise<Auction[]> {
  let path = '/auctions';

  if (status) {
    path = path + '?status=' + status;
  }

  return request<Auction[]>(path);
}

// GET /auctions/:id
export async function getAuction(id: string): Promise<Auction> {
  return request<Auction>('/auctions/' + encodeURIComponent(id));
}

// GET /auctions/:id/bids
export async function getBids(auctionId: string): Promise<Bid[]> {
  return request<Bid[]>('/auctions/' + encodeURIComponent(auctionId) + '/bids');
}

type LoginResponse = {
  accessToken: string;
};

// POST /auth/login
export async function login(
  username: string,
  password: string,
): Promise<LoginResponse> {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { username, password },
  });
}

// POST /auth/register
export async function register(
  username: string,
  password: string,
): Promise<void> {
  await request('/auth/register', {
    method: 'POST',
    body: { username, password },
  });
}

// data für neue auktion
type NewAuction = {
  title: string;
  description: string;
  startingPriceInCents: number;
  endsAt?: string; // optional -> wenn leer setzt api selbst +3 tage
};

// POST /auctions -> gibt neue auktion (mit id) zurück
export async function createAuction(data: NewAuction): Promise<Auction> {
  return request<Auction>('/auctions', {
    method: 'POST',
    body: data,
  });
}

// POST /auctions/:id/bids -> gibt neues gebot zurück
export async function placeBid(
  auctionId: string,
  amountInCents: number,
): Promise<Bid> {
  return request<Bid>('/auctions/' + encodeURIComponent(auctionId) + '/bids', {
    method: 'POST',
    body: { amountInCents },
  });
}

// GET /me/bids -> alle auktionen, auf die ein eingeloggter user geboten hat
export async function getMyBids(): Promise<MyBid[]> {
  return request<MyBid[]>('/me/bids');
}

// bild einer auktion: rohe antwort mit bytes, kein json
// der aufrufer prüft response.ok selbst
export async function fetchAuctionImage(id: string): Promise<Response> {
  return fetch(getBaseUrl() + '/auctions/' + id + '/image');
}
