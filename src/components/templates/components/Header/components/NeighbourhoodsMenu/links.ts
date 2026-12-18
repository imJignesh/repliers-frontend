import routes from '@configs/routes'

export type NavLink = { label: string; href: string }

const loc = (path: string) => `${routes.listings}/${path}`

// Hand-picked (brief of 11 Dec 2026): not derived from the area tree.
// London, Chatham-Kent and Kingston are left out on purpose (very few buildings).
export const torontoAll: NavLink = {
  label: 'All of Toronto',
  href: loc('toronto')
}

export const torontoDistricts: NavLink[] = [
  { label: 'Downtown', href: loc('toronto/downtown') },
  { label: 'East End', href: loc('toronto/east-end') },
  { label: 'East York', href: loc('toronto/east-york') },
  { label: 'Etobicoke', href: loc('toronto/etobicoke') },
  // The location is named "Midtown | Central"; the menu says "Midtown".
  { label: 'Midtown', href: loc('toronto/midtown-central') },
  { label: 'North York', href: loc('toronto/north-york') },
  { label: 'Scarborough', href: loc('toronto/scarborough') },
  { label: 'West End', href: loc('toronto/west-end') },
  { label: 'York Crosstown', href: loc('toronto/york-crosstown') }
]

export const cities: NavLink[] = [
  { label: 'Ajax', href: loc('durham/ajax') },
  { label: 'Barrie', href: loc('simcoe/barrie') },
  { label: 'Brampton', href: loc('peel/brampton') },
  { label: 'Burlington', href: loc('halton/burlington') },
  { label: 'Halton Hills', href: loc('halton/halton-hills') },
  // Region page, not /hamilton/hamilton-city (same buildings).
  { label: 'Hamilton', href: loc('hamilton') },
  { label: 'Markham', href: loc('york/markham') },
  { label: 'Milton', href: loc('halton/milton') },
  { label: 'Mississauga', href: loc('peel/mississauga') },
  { label: 'Newmarket', href: loc('york/newmarket') },
  { label: 'Oakville', href: loc('halton/oakville') },
  { label: 'Oshawa', href: loc('durham/oshawa') },
  { label: 'Ottawa', href: loc('ottawa') },
  { label: 'Pickering', href: loc('durham/pickering') },
  { label: 'Richmond Hill', href: loc('york/richmond-hill') },
  { label: 'Vaughan', href: loc('york/vaughan') },
  { label: 'Whitby', href: loc('durham/whitby') }
]

/** True when `pathname` is `href` or a page below it. */
export const isWithin = (pathname: string | null, href: string) =>
  !!pathname && (pathname === href || pathname.startsWith(`${href}/`))
