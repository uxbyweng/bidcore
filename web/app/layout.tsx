import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, DM_Mono, DM_Sans } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { WatchlistHydrator } from '@/components/watchlist-hydrator';
import { THEME_COLORS, THEME_STORAGE_KEY } from '@/lib/theme';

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

// farbe der browser-leiste, startet dunkel (dark ist der standard)
export const viewport: Viewport = {
  themeColor: THEME_COLORS.dark,
};

// läuft im browser, während das html gelesen wird, also bevor die seite gemalt wird.
// so flackert beim laden nichts dunkel auf, wenn jemand light gewählt hat.
// try/catch: localStorage kann gesperrt sein (z. b. strenge privatsphäre-einstellungen)
const themeScript = `
  try {
    if (localStorage.getItem('${THEME_STORAGE_KEY}') === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  } catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${bricolage.variable} ${dmSans.variable} ${dmMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <WatchlistHydrator />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
