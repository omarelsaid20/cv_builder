import type { ReactNode } from 'react';

/* each path is one stroke in a field of 24 x 24 */
const ICONS = {
  mail: ['M3 6h18v12H3z', 'M3.5 7l8.5 6 8.5-6'],
  phone: ['M7 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L16 12l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 4 6a3 3 0 0 1 3-3z'],
  city: ['M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  link: ['M9.5 14.5l5-5', 'M11 6.5l1.6-1.6a4 4 0 0 1 5.7 5.7L16.5 12.5', 'M13 17.5l-1.6 1.6a4 4 0 0 1-5.7-5.7L7.5 11.5'],
  /* only on the screens */
  home: ['M3.5 11.5L12 4l8.5 7.5', 'M6 9.5V20h12V9.5', 'M10 20v-6h4v6'],
  undo: ['M9 14L4 9l5-5', 'M4 9h10a6 6 0 0 1 0 12h-3'],
  redo: ['M15 14l5-5-5-5', 'M20 9H10a6 6 0 0 0 0 12h3'],
  plus: ['M12 5v14', 'M5 12h14'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  dots: ['M12 5.5v.01', 'M12 12v.01', 'M12 18.5v.01'],
  grip: ['M9 6v.01', 'M15 6v.01', 'M9 12v.01', 'M15 12v.01', 'M9 18v.01', 'M15 18v.01'],
  back: ['M15 5l-7 7 7 7'],
  text: ['M5 6h14', 'M5 12h14', 'M5 18h9'],
  brush: ['M4 20c3 0 5-1.5 5-4a2.5 2.5 0 0 0-5 0c0 2-1 3-1 3', 'M9.5 13.5L19 4l1.5 1.5-9 9.5'],
  page: ['M6 3h8l4 4v14H6z', 'M9 12h6', 'M9 16h6'],
  down: ['M12 4v11', 'M7 10.5l5 5 5-5', 'M5 20h14'],
  pen: ['M4 20l1-4L16 5l3 3L8 19z']
};

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, stroke = 2 }: { name: IconName; size?: number; stroke?: number }): ReactNode {
  return (
    <svg className={`icon icon-${name}`} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={name === 'dots' || name === 'grip' ? 3 : stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
