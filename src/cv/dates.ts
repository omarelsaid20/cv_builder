import { lists, type Values } from '../lists/index.ts';
import { TEXTS } from '../texts.ts';
import type { Item, Lang } from './types.ts';

/* value: '2024', '2024-03' or '2024-03-15' */
export function showDate(value: string, lang: Lang, form: Values['dateForm']): string {
  const [year, month, day] = value.split('-');
  if (!year) return '';
  if (day) return `${Number(day)} ${lists.months[lang][Number(month) - 1]} ${year}`;
  if (!month || form === 'y') return year;
  return form === 'num' ? `${month}/${year}` : `${lists.months[lang][Number(month) - 1]} ${year}`;
}

export function showRange(item: Item, dates: 1 | 2, lang: Lang, form: Values['dateForm']): string {
  const from = showDate(item.from, lang, form);
  if (dates === 1) return from;
  if (item.now) return from && `${from} – ${TEXTS.present[lang]}`;
  const to = showDate(item.to, lang, form);
  return from && to && from !== to ? `${from} – ${to}` : from || to;
}
