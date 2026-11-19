/** The brand palette, offered as quick picks beside every colour control. */
export const PALETTE: { hex: string; name: string }[] = [
  { hex: '#fafafa', name: 'Paper' },
  { hex: '#0e0e0f', name: 'Ink' },
  { hex: '#6b6b6e', name: 'Stone' },
  { hex: '#b9b9bb', name: 'Mist' },
  { hex: '#5a5a5d', name: 'Mid wash' },
  { hex: '#cfcfd1', name: 'Pale wash' },
  { hex: '#f4f4f2', name: 'Night paper' },
  { hex: '#d6d6d8', name: 'Night stone' },
  { hex: '#f73c3c', name: 'Vermilion' },
  { hex: '#c8281e', name: 'Red text' },
  { hex: '#2f3f8f', name: 'Indigo' },
  { hex: '#b8892b', name: 'Gold' },
  { hex: '#5b7340', name: 'Moss' },
  { hex: '#86386a', name: 'Plum' },
]

/** Accent families: the mark colour and a darker one for red text that passes contrast on paper. */
export const ACCENTS: Record<string, { mark: string; text: string; label: string }> = {
  vermilion: { mark: '#f73c3c', text: '#c8281e', label: 'Vermilion' },
  indigo: { mark: '#3a4fb8', text: '#2f3f8f', label: 'Indigo' },
  gold: { mark: '#d4a12f', text: '#86621a', label: 'Gold' },
  moss: { mark: '#6f8d45', text: '#4b6331', label: 'Moss' },
  plum: { mark: '#a2407e', text: '#86386a', label: 'Plum' },
  cinnabar: { mark: '#e2542e', text: '#b23d1d', label: 'Cinnabar' },
  ink: { mark: '#0e0e0f', text: '#0e0e0f', label: 'Ink only' },
}
