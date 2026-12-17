// links der hauptnavigation (desktop + mobil)

type NavLink = {
  href: string;
  label: string;
  forGuests: boolean; // auch ohne anmeldung sichtbar?
};

export const NAV_LINKS: NavLink[] = [
  { href: '/', label: 'Auctions', forGuests: true },
  { href: '/watchlist', label: 'Watchlist', forGuests: true },
  { href: '/my-bids', label: 'My bids', forGuests: false },
  { href: '/auctions/new', label: 'Sell an item', forGuests: false },
];

// links für angemeldete user oder gäste
export function getNavLinks(signedIn: boolean): NavLink[] {
  if (signedIn) {
    return NAV_LINKS;
  }
  return NAV_LINKS.filter((link) => link.forGuests);
}

//  link aktiv?
export function isActiveLink(pathname: string, href: string): boolean {
  if (href === '/') {
    // startseite und detailseiten gehören zu "auctions", "sell an item" nicht
    if (pathname === '/') {
      return true;
    }
    return pathname.startsWith('/auctions/') && pathname !== '/auctions/new';
  }

  return pathname === href;
}
