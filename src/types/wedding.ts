export interface Person {
  firstName: string
  fullName: string
  role: string
  parents: string[]
  note: string
}

export interface WeddingEvent {
  id: string
  title: string
}

export interface GalleryPhoto {
  id: string
  src: string
  alt: string
  caption: string
  isPlaceholder: boolean
}

export interface GuestWish {
  id: string
  name: string
  message: string
  isExample: boolean
}

export interface WeddingContact {
  id: string
  name: string
  role: string
  phone: string
  email: string
}

export interface WeddingConfig {
  isDemo: boolean
  title: string
  childName: string
  groom: Person
  bride: Person
  date: string
  timeZone: string
  dateLabel: string
  weekday: string
  dateShort: string
  invitation: { greeting: string; message: string; quote: string; quoteAttribution: string }
  events: WeddingEvent[]
  venue: { name: string; address: string; mapUrl: string; note: string }
  rsvp: { deadline: string | null; formUrl: string }
  contribution: { formUrl: string }
  contacts: WeddingContact[]
  gallery: GalleryPhoto[]
  wishes: GuestWish[]
  music: { enabled: boolean; src: string; title: string }
  closingMessage: string
}
