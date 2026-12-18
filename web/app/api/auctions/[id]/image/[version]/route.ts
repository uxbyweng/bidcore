import { fetchAuctionImage } from '@/lib/api';
import { isUuid } from '@/lib/uuid';

type RouteProps = {
  params: Promise<{ id: string; version: string }>;
};

// GET /api/auctions/:id/image/:version
// holt das bild serverseitig von der api, der browser spricht nie direkt mit ihr
// version steht nur in der url: ein neues bild bekommt eine neue adresse
export async function GET(_request: Request, { params }: RouteProps) {
  const { id } = await params;

  // keine uuid -> gar nicht erst die api fragen
  if (!isUuid(id)) {
    return new Response(null, { status: 404 });
  }

  const apiResponse = await fetchAuctionImage(id);

  // kein bild (404) oder fehler der api -> status weitergeben, ohne cache-header
  if (!apiResponse.ok) {
    return new Response(null, { status: apiResponse.status });
  }

  // bytes direkt durchreichen (stream), nicht erst komplett in den speicher laden
  let contentType = apiResponse.headers.get('Content-Type');
  if (!contentType) {
    contentType = 'image/webp';
  }

  return new Response(apiResponse.body, {
    headers: {
      'Content-Type': contentType,
      // die adresse ändert sich mit jedem neuen bild -> ein jahr cachen ist sicher
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
