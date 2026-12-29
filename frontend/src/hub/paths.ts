// Stable destination IDs. Series controls belong inside the destination.
export const paths = [
  { id: 'world', title: 'Explore the World', seriesControl: 'local-era' },
  { id: 'books', title: 'Journey Through the Books', seriesControl: 'optional-filter' },
  { id: 'characters', title: 'Character Chronicles', seriesControl: 'optional-filter' },
  { id: 'elements', title: 'Master the Elements', seriesControl: 'none' },
  { id: 'echoes', title: 'Echoes Across Generations', seriesControl: 'none' },
  { id: 'legacy', title: 'The Avatar Legacy', seriesControl: 'none' },
] as const

export type PathId = typeof paths[number]['id']
