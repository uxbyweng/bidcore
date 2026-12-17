// links der hauptnavigation (desktop + mobil)

type NavLink = {
  href: string;
  label: string;
};

export const NAV_LINKS: NavLink[] = [
  { href: '/', label: 'Auctions' },
  { href: '/my-bids', label: 'My bids' },
  { href: '/auctions/new', label: 'New listing' },
];

//  link aktiv?
export function isActiveLink(pathname: string, href: string): boolean {
  if (href === '/') {
    // startseite und detailseiten gehören zu "auctions", "new listing" nicht
    if (pathname === '/') {
      return true;
    }
    return pathname.startsWith('/auctions/') && pathname !== '/auctions/new';
  }

  return pathname === href;
}
