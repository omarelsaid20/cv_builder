import type { DetailKind } from './index.ts';

const list = <K extends string>(all: (DetailKind & { key: K })[]) => all;

/* Personal details that people add only if they want. The ones without words are facts, typed once. */
export const details = list([
  { key: 'linkedin', name: ['لينكدإن', 'LinkedIn'], ltr: true },
  { key: 'web', name: ['موقع أو رابط', 'Website or link'], ltr: true },
  { key: 'birth', name: ['تاريخ الميلاد', 'Date of birth'], date: true, label: true },
  { key: 'nationality', name: ['الجنسية', 'Nationality'], words: true, label: true },
  { key: 'marital', name: ['الحالة الاجتماعية', 'Marital status'], words: true, label: true },
  { key: 'military', name: ['الخدمة العسكرية', 'Military service'], words: true, label: true },
  { key: 'driving', name: ['رخصة القيادة', 'Driving licence'], words: true, label: true },
  { key: 'licence', name: ['رقم الترخيص المهني', 'Professional licence number'], ltr: true, label: true },
  { key: 'other', name: ['بيان آخر', 'Another detail'], words: true }
]);
