// bild-url der api -> adresse des bildes im web-client
// "/auctions/abc/image?v=123" -> "/api/auctions/abc/image/123"
// die version kommt in den pfad: next/image erlaubt keine wechselnden query-strings
export function toImageSrc(imageUrl: string): string {
  return '/api' + imageUrl.replace('?v=', '/');
}
