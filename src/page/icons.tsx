import type { ReactNode } from 'react';

/* each path is one stroke in a field of 24 x 24 */
const ICONS = {
  mail: ['M3 6h18v12H3z', 'M3.5 7l8.5 6 8.5-6'],
  phone: ['M7 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L16 12l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 4 6a3 3 0 0 1 3-3z'],
  city: ['M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  link: ['M9.5 14.5l5-5', 'M11 6.5l1.6-1.6a4 4 0 0 1 5.7 5.7L16.5 12.5', 'M13 17.5l-1.6 1.6a4 4 0 0 1-5.7-5.7L7.5 11.5']
};

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, stroke = 2 }: { name: IconName; size?: number; stroke?: number }): ReactNode {
  return (
    <svg className={`icon icon-${name}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
