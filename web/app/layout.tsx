import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Mono, DM_Sans } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { WatchlistHydrator } from '@/components/watchlist-hydrator';

// headlines
const bricolage = Bricolage_Grotesque({
  variable: '--font-bricolage',
  subsets: ['latin'],
});

// fließtext
const dmSans = DM_Sans({
  variable: '--font-dm-sans',
  subsets: ['latin'],
});

// preise und ids
const dmMono = DM_Mono({
  variable: '--font-dm-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: 'BidCore',
  description: 'Bid on vintage finds and brand-new items.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${bricolage.variable} ${dmSans.variable} ${dmMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <WatchlistHydrator />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
