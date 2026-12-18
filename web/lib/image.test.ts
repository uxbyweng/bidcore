import { describe, expect, it } from 'vitest';
import { toImageSrc } from './image';

describe('toImageSrc', () => {
  it('turns the api url into a route of the web client', () => {
    expect(toImageSrc('/auctions/abc/image?v=123')).toBe(
      '/api/auctions/abc/image/123',
    );
  });

  it('moves the version into the path, without a query string', () => {
    expect(toImageSrc('/auctions/abc/image?v=123')).not.toContain('?');
  });
});
