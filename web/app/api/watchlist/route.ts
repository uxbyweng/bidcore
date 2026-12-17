import type { NextRequest } from 'next/server';
import { ApiError, getAuction } from '@/lib/api';
import type { Auction } from '@/lib/types';
import { isUuid } from '@/lib/uuid';

// höchstens so viele ids pro anfrage (schutz vor riesigen listen)
const MAX_IDS = 50;

// eine auktion laden, null wenn es sie nicht mehr gibt (404)
async function findAuction(id: string): Promise<Auction | null> {
  try {
    return await getAuction(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    // alles andere (api aus, 500, ...) weiterwerfen
    throw error;
  }
}

// GET /api/watchlist?ids=a,b,c
// lädt die beobachteten auktionen serverseitig von der api
// antwort: { auctions: [...], missingIds: [...] }
export async function GET(request: NextRequest) {
  const text = request.nextUrl.searchParams.get('ids');

  // keine ids -> leere watchlist
  if (!text) {
    return Response.json({ auctions: [], missingIds: [] });
  }

  const ids = text.split(',');
  if (ids.length > MAX_IDS) {
    return Response.json({ message: 'Too many ids' }, { status: 400 });
  }

  const validIds: string[] = [];
  const missingIds: string[] = [];

  // keine uuid -> gar nicht erst die api fragen, gilt als "gibt es nicht"
  for (const id of ids) {
    if (isUuid(id)) {
      validIds.push(id);
    } else {
      missingIds.push(id);
    }
  }

  // alle auktionen gleichzeitig laden
  const results = await Promise.all(validIds.map((id) => findAuction(id)));

  const auctions: Auction[] = [];
  for (let i = 0; i < validIds.length; i++) {
    const auction = results[i];
    if (auction === null) {
      missingIds.push(validIds[i]);
    } else {
      auctions.push(auction);
    }
  }

  return Response.json({ auctions, missingIds });
}
