import type { Choice, Lists } from './index.ts';

/* The choices of the Design tab. */
export const titles: Choice[] = [
  { value: 'line', name: ['خط تحت العنوان', 'Line below'] },
  { value: 'over', name: ['خط فوق العنوان', 'Line above'] },
  { value: 'short', name: ['خط قصير', 'Short line'] },
  { value: 'box', name: ['خلفية', 'Background'] },
  { value: 'mid', name: ['في الوسط', 'Centred'] },
  { value: 'plain', name: ['بلا خط', 'No line'] },
  { value: 'margin', name: ['في الهامش', 'In the margin'] }
];

export const layout: Lists['layout'] = [
  { key: 'columns', name: ['الأعمدة', 'Columns'], choices: [{ value: 1, name: ['عمود واحد', 'One'] }, { value: 2, name: ['عمودان', 'Two'] }] },
  { key: 'sideAt', name: ['مكان العمود الجانبي', 'Side column'], columns: 2, choices: [{ value: 'start', name: ['يمين', 'Left'] }, { value: 'end', name: ['يسار', 'Right'] }] },
  { key: 'sideColour', name: ['لون العمود الجانبي', 'Side column colour'], columns: 2, choices: [{ value: 'none', name: ['بلا لون', 'None'] }, { value: 'soft', name: ['فاتح', 'Light'] }, { value: 'full', name: ['غامق', 'Dark'] }] },
  { key: 'head', name: ['أعلى الصفحة', 'Top of the page'], choices: [{ value: 'start', name: ['أول السطر', 'At the start'] }, { value: 'center', name: ['في الوسط', 'Centred'] }, { value: 'split', name: ['منقسم', 'Split'] }, { value: 'band', name: ['شريط ملوّن', 'Colour band'] }] },
  { key: 'dateAt', name: ['مكان التاريخ', 'Dates'], choices: [{ value: 'end', name: ['آخر السطر', 'End of the line'] }, { value: 'start', name: ['عمود وحده', 'Own column'] }, { value: 'below', name: ['تحت العنوان', 'Below'] }] },
  { key: 'dateForm', name: ['شكل التاريخ', 'Date form'], choices: [{ value: 'my', name: ['مارس 2024', 'Mar 2024'] }, { value: 'num', name: ['03/2024', '03/2024'] }, { value: 'y', name: ['2024', '2024'] }] },
  { key: 'skills', name: ['المهارات واللغات', 'Skills and languages'], choices: [{ value: 'line', name: ['في سطر', 'In a line'] }, { value: 'list', name: ['قائمة', 'List'] }, { value: 'tags', name: ['مربعات', 'Boxes'] }] },
  { key: 'photo', name: ['الصورة', 'Photo'], choices: [{ value: 'round', name: ['دائرة', 'Round'] }, { value: 'square', name: ['مربع', 'Square'] }, { value: 'none', name: ['بلا صورة', 'No photo'] }] },
  { key: 'icons', name: ['رموز التواصل', 'Contact icons'], choices: [{ value: 1, name: ['مع رموز', 'With icons'] }, { value: 0, name: ['بلا رموز', 'No icons'] }] }
];

export const sizes: Lists['sizes'] = [
  { key: 'text', from: 8, to: 13, step: 0.5 },
  { key: 'titlePlus', from: 0, to: 9, step: 1 },
  { key: 'namePlus', from: 4, to: 24, step: 1 },
  { key: 'line', from: 1.2, to: 2, step: 0.1 },
  { key: 'gap', from: 6, to: 30, step: 2 },
  { key: 'marginX', from: 8, to: 30, step: 2 },
  { key: 'marginY', from: 6, to: 28, step: 2 }
];
