import type { Both } from '../cv/types.ts';

/* Dark enough for small text on white, and never yellow. */
export const colours: { colour: string; name: Both }[] = [
  { colour: '#15171C', name: ['أسود', 'Black'] },
  { colour: '#3B4657', name: ['رمادي', 'Grey'] },
  { colour: '#17375E', name: ['كحلي', 'Navy'] },
  { colour: '#1B5DB8', name: ['أزرق', 'Blue'] },
  { colour: '#0B6E75', name: ['أزرق مخضر', 'Teal'] },
  { colour: '#0B5A4A', name: ['أخضر', 'Green'] },
  { colour: '#5A3E85', name: ['بنفسجي', 'Purple'] },
  { colour: '#7A1F3D', name: ['نبيتي', 'Burgundy'] },
  { colour: '#B3261E', name: ['أحمر', 'Red'] },
  { colour: '#8A3B12', name: ['بني', 'Brown'] }
];
