import Image from 'next/image';
import { ImageIcon } from 'lucide-react';
import { toImageSrc } from '@/lib/image';

type AuctionImageProps = {
  imageUrl: string | null;
  alt: string; // karte: "" (titel steht daneben), detailseite: beschreibend
  sizes: string; // wie breit das bild angezeigt wird -> next.js lädt die passende größe
  eager?: boolean; // true: sofort laden (oben auf der seite), sonst erst beim scrollen
};

// auktionsbild, füllt den eltern-container (der braucht "relative" und ein seitenverhältnis)
// ohne bild: neutraler platzhalter
export function AuctionImage({
  imageUrl,
  alt,
  sizes,
  eager = false,
}: AuctionImageProps) {
  if (!imageUrl) {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
        <ImageIcon className="size-10" aria-hidden="true" />
      </div>
    );
  }

  // standard lazy: bilder unterhalb des sichtbaren bereichs laden erst beim scrollen
  let loading: 'lazy' | 'eager' = 'lazy';
  if (eager) {
    loading = 'eager';
  }

  return (
    <Image
      src={toImageSrc(imageUrl)}
      alt={alt}
      fill
      sizes={sizes}
      loading={loading}
      className="object-cover"
    />
  );
}
