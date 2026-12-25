/* Everything that can grow is a list: a new template, section, font, colour or detail is one new line in its file. */
import type { Both } from '../cv/types.ts';
import { layout, sizes, titles } from './choices.ts';
import { colours } from './colours.ts';
import { details } from './details.ts';
import { fonts } from './fonts.ts';
import { kinds, levels, months, skillLevels } from './sections.ts';
import { base, templates } from './templates.ts';

export type SectionKind = {
  key: string; name: Both;
  form?: 'text' | 'list';                    // another form than a list of entries
  add?: Both;                                // the button for a new entry
  first?: Both; second?: Both;               // the names of the first two lines
  city?: true;
  dates?: 1 | 2;                             // one date, or from and to
  details?: 'bullets' | 'plain';             // how the details start
  link?: true;
  contact?: true;                            // phone and email
  levels?: Both[]; levelsOn?: true;          // levelsOn: they show from the start
  side?: true;                               // starts in the side column
};
export type DetailKind = { key: string; name: Both; words?: true; date?: true; ltr?: true; label?: true };      // words: different in each language. label: its name stands before it on the page
export type Font = { key: string; family: string; name: string; scale: number; like?: string };                 // scale: so that all fonts look the same size. like: a font people know
export type Choice = { value: string | number; name: Both };

/* What a template can say. Each value is also a choice of the Design tab. */
export type Values = {
  columns: 1 | 2; sideAt: 'start' | 'end'; sideColour: 'none' | 'soft' | 'full';
  head: 'start' | 'center' | 'split' | 'band';
  titles: 'line' | 'over' | 'short' | 'box' | 'mid' | 'plain' | 'margin';
  dateAt: 'end' | 'start' | 'below'; dateForm: 'my' | 'num' | 'y';
  skills: 'line' | 'list' | 'tags'; photo: 'round' | 'square' | 'none'; icons: 0 | 1;
  colour: string;
  fontAr: string; fontEn: string;
  headFontAr: string; headFontEn: string;    // for the name and the titles. '': the same font
  text: number; titlePlus: number; namePlus: number;      // points. Titles and the name are this much bigger than the text
  line: number; gap: number;                 // space between lines, and between sections
  marginX: number; marginY: number;          // mm
};
export type Template = { key: string; name: Both; values: Partial<Values> };

export type Lists = {
  kinds: SectionKind[]; details: DetailKind[]; fonts: Both<Font[]>; colours: { colour: string; name: Both }[];
  base: Values; templates: Template[];
  titles: Choice[]; layout: { key: keyof Values; name: Both; columns?: 2; choices: Choice[] }[];      // columns: only shown with two columns
  sizes: { key: keyof Values; from: number; to: number; step: number }[];
  levels: Both[]; skillLevels: Both[]; months: Both<string[]>;
};

export type Kind = (typeof kinds)[number]['key'];
export type DetailKey = (typeof details)[number]['key'];

export const lists: Lists = { kinds, details, fonts, colours, base, templates, titles, layout, sizes, levels, skillLevels, months };
