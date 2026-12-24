export interface AvatarPalette {
  bg: string;
  border: string;
}

// Curated matte tabletop / risograph studio pigments (zero neon)
export const AVATAR_PALETTES: AvatarPalette[] = [
  { bg: '#D95D39', border: '#9A381D' }, // Terracotta
  { bg: '#E3A83B', border: '#A37219' }, // Mustard Ochre
  { bg: '#3B7A57', border: '#224E35' }, // Botanical Pine
  { bg: '#3F6C99', border: '#25476B' }, // Denim Cobalt
  { bg: '#8C4A6B', border: '#5D2B44' }, // Mulberry Plum
  { bg: '#C96A5B', border: '#8F3F33' }, // Clay Coral
  { bg: '#5B8266', border: '#385741' }, // Sage Leaf
  { bg: '#2F6F73', border: '#1B494C' }, // Deep Teal
  { bg: '#B55239', border: '#7D321F' }, // Brick Red
  { bg: '#6C5E96', border: '#463A69' }, // Wisteria Slate
];

export const AVATAR_LABELS = [
  'Fox',
  'Cat',
  'Panda',
  'Alien',
  'Ghost',
  'Frog',
  'Bear',
  'Robot',
  'Duck',
  'Octo',
  'Bunny',
  'Agent',
] as const;

export const AVATAR_COUNT = AVATAR_LABELS.length;
export const COLOR_COUNT = AVATAR_PALETTES.length;
