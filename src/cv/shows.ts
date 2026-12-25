/* What of a CV is written, and so what its page shows. */
import { lists, type SectionKind } from '../lists/index.ts';
import { asText } from './rich.ts';
import type { Item, Lang, Section } from './types.ts';

export const kindOf = (section: Section): SectionKind => lists.kinds.find((k) => k.key === section.kind)!;

export function itemShows(item: Item, kind: SectionKind, lang: Lang): boolean {
  if (kind.form === 'list') return !!item.title[lang].trim();
  return [item.title, item.second, item.city].some((w) => w[lang].trim()) || !!asText(item.text[lang]);
}

export function sectionShows(section: Section, lang: Lang): boolean {
  const kind = kindOf(section);
  return kind.form === 'text' ? !!asText(section.text[lang]) : section.items.some((x) => !x.hidden && itemShows(x, kind, lang));
}

/* '' for a section of one's own without a name in this language: the page then draws no title */
export function sectionName(section: Section, lang: Lang): string {
  return section.name[lang].trim() || (section.kind === 'own' ? '' : kindOf(section).name[lang]);
}
