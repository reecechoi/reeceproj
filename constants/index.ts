import { Character } from '../types';

export const CHARACTERS: Character[] = [
  { id: 'warrior', name: 'Warrior', emoji: '⚔️', color: '#FF4444', description: 'Built for battle' },
  { id: 'scholar', name: 'Scholar', emoji: '📚', color: '#4488FF', description: 'Powered by knowledge' },
  { id: 'athlete', name: 'Athlete', emoji: '⚡', color: '#44DD88', description: 'Born to move' },
  { id: 'mystic', name: 'Mystic', emoji: '🔮', color: '#AA44FF', description: 'Sees the future' },
];

export const WORLDS = [
  { name: 'The Failure Zone', emoji: '💀', color: '#FF4466', min: -Infinity, max: -1 },
  { name: 'Ground Level',     emoji: '🌱', color: '#8B6914', min: 0,         max: 9 },
  { name: 'Rooftop',          emoji: '🏙️',  color: '#4682B4', min: 10,        max: 24 },
  { name: 'Sky Zone',         emoji: '☁️',  color: '#5BA8D4', min: 25,        max: 49 },
  { name: 'Cloud City',       emoji: '🌤️',  color: '#D4A800', min: 50,        max: 99 },
  { name: 'Stratosphere',     emoji: '⭐',  color: '#9400D3', min: 100,       max: Infinity },
];

export function getWorld(steps: number) {
  return WORLDS.find(w => steps >= w.min && steps <= w.max) ?? WORLDS[1];
}

export function getRank(steps: number, totalDays: number) {
  if (steps < 0) return { label: 'Being a Shitty Person 💀', color: '#FF4466' };
  if (totalDays === 0) return { label: 'Just Getting Started', color: '#888AAA' };
  const avg = steps / totalDays;
  if (avg < 1)  return { label: 'Small Steps 🐢', color: '#888AAA' };
  if (avg < 3)  return { label: 'Moving Up 📈', color: '#4488FF' };
  if (avg < 5)  return { label: 'Big Leaps 🚀', color: '#44DD88' };
  return             { label: 'Ascending Legend ⭐', color: '#FFD700' };
}

export const CATEGORY_LABELS: Record<string, string> = {
  work: '📚 Work',
  physical: '💪 Physical',
  productivity: '⚡ Productivity',
};

export const CATEGORY_COLORS: Record<string, string> = {
  work: '#4488FF',
  physical: '#44DD88',
  productivity: '#FF9944',
};
