/** Whose site this is, as the privacy page states it. */
export const business = {
  name: 'Yelsed',
  owner: 'Desley Langeveld',
  chamberOfCommerceNumber: '42164539',
} as const

/** The terms the page promises. The backend keeps to them: newsletter.retention in backend/config/newsletter.php. */
export const retention = { unconfirmedDays: 30 } as const

/** The parts of the page in order, each with its paragraphs: `privacy.<part>.<paragraph>`. */
export const privacyParts = [
  { id: 'who', paragraphs: ['text'] },
  { id: 'newsletter', paragraphs: ['what', 'why'] },
  { id: 'keeping', paragraphs: ['waiting', 'reading', 'left'] },
  { id: 'sharing', paragraphs: ['mail', 'server'] },
  { id: 'visit', paragraphs: ['cookies', 'address'] },
  { id: 'contact', paragraphs: ['text'] },
  { id: 'rights', paragraphs: ['ask', 'complain'] },
] as const
