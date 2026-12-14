import 'server-only';
import { getToken } from '@/lib/session';
import type { Auction, AuctionStatus, Bid } from '@/lib/types';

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
  console.log('API request:', getBaseUrl() + path);

  // wenn eingeloggt: token mitschicken
  const headers: Record<string, string> = {};
  const token = await getToken();

  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
    console.log('API auth: with token', token.slice(0, 12) + '...'); // TEST
  } else {
    console.log('API auth: no token'); // TEST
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

  console.log('API response status:', response.status);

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
