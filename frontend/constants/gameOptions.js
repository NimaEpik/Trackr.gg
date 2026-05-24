export const GENRES = [
  'Action',
  'Action RPG',
  'Adventure',
  'Battle Royale',
  'Fighting',
  'First Person Shooter (FPS)',
  'Horror',
  'MMORPG',
  'MOBA',
  'Music / Rhythm',
  'Open World',
  'Platformer',
  'Puzzle',
  'Racing',
  'RPG',
  'Sandbox',
  'Simulation',
  'Sports',
  'Stealth',
  'Strategy',
  'Survival',
  'Third Person Shooter (TPS)',
  'Tower Defense',
  'Visual Novel',
];

export const PLATFORMS = ['PC', 'Console', 'Mobile'];

export const STATUSES = ['Playing', 'Backlog', 'Finished'];

export const FILTER_TABS = ['All', 'Backlog', 'Playing', 'Finished'];

export function getPlatformIcon(platform) {
  switch (platform) {
    case 'PC':
      return 'desktop-outline';
    case 'Console':
      return 'game-controller-outline';
    case 'Mobile':
      return 'phone-portrait-outline';
    default:
      return 'hardware-chip-outline';
  }
}

export function getStatusIcon(status) {
  switch (status) {
    case 'Playing':
      return 'play';
    case 'Finished':
      return 'checkmark-done';
    case 'Backlog':
      return 'time-outline';
    default:
      return 'ellipse-outline';
  }
}
