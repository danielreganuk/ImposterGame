export interface AvatarPalette {
  bg: string;
  ring: string;
  shadow: string;
}

export const AVATAR_PALETTES: AvatarPalette[] = [
  { bg: 'from-rose-400 to-pink-600', ring: '#FB7185', shadow: '#BE123C' },
  { bg: 'from-amber-300 to-orange-500', ring: '#FBBF24', shadow: '#C2410C' },
  { bg: 'from-emerald-400 to-teal-600', ring: '#34D399', shadow: '#0F766E' },
  { bg: 'from-sky-400 to-blue-600', ring: '#38BDF8', shadow: '#1D4ED8' },
  { bg: 'from-violet-400 to-purple-600', ring: '#A78BFA', shadow: '#6D28D9' },
  { bg: 'from-fuchsia-400 to-pink-600', ring: '#E879F9', shadow: '#A21CAF' },
  { bg: 'from-lime-400 to-emerald-500', ring: '#A3E635', shadow: '#15803D' },
  { bg: 'from-cyan-300 to-teal-500', ring: '#22D3EE', shadow: '#0E7490' },
  { bg: 'from-orange-400 to-red-500', ring: '#FB923C', shadow: '#B91C1C' },
  { bg: 'from-indigo-400 to-blue-600', ring: '#818CF8', shadow: '#3730A3' },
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
