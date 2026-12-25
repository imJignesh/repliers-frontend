// The details a visitor typed into the "Register to View All Photos" form, kept in this browser so the
// "Book a Viewing" form that replaces it can be sent in one click instead of asking for them again.
// Only what the visitor entered themselves is kept, on their own device; nothing here is sent anywhere.

export type SavedContact = {
  first_name: string
  last_name: string
  email: string
  phone: string
}

const KEY = 'pc_contact'

export const saveContact = (contact: SavedContact) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(contact))
  } catch {
    // storage blocked (private mode, quota): the booking form just asks again
  }
}

export const loadContact = (): SavedContact | null => {
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(KEY) : null
    if (!raw) return null
    const c = JSON.parse(raw)
    if (!c || typeof c !== 'object') return null
    const str = (v: unknown) => (typeof v === 'string' ? v : '')
    return { first_name: str(c.first_name), last_name: str(c.last_name), email: str(c.email), phone: str(c.phone) }
  } catch {
    return null
  }
}
