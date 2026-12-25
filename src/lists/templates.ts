import type { Template, Values } from './index.ts';

export const base: Values = {
  columns: 1, sideAt: 'start', sideColour: 'none', head: 'start', titles: 'line', dateAt: 'end', dateForm: 'my', skills: 'line', photo: 'round', icons: 0,
  colour: '#17375E', fontAr: 'plex', fontEn: 'plexe', headFontAr: '', headFontEn: '',
  text: 10.5, titlePlus: 3, namePlus: 14, line: 1.5, gap: 16, marginX: 18, marginY: 16
};

/* A template says only what is different from base. */
export const templates: Template[] = [
  { key: 'clear', name: ['واضح', 'Clear'], values: { icons: 1 } },
  { key: 'colour', name: ['عمود ملوّن', 'Colour column'], values: { columns: 2, sideColour: 'full', titles: 'short', skills: 'list', icons: 1, fontAr: 'cairo', fontEn: 'mont', text: 10, namePlus: 16, marginX: 16, marginY: 15 } },
  { key: 'classic', name: ['كلاسيكي', 'Classic'], values: { head: 'center', titles: 'mid', colour: '#15171C', fontAr: 'amiri', fontEn: 'tinos', namePlus: 13, line: 1.4, gap: 9, marginY: 12, photo: 'square' } },
  { key: 'band', name: ['شريط علوي', 'Top band'], values: { head: 'band', titles: 'short', skills: 'tags', icons: 1, colour: '#7A1F3D', fontAr: 'almarai', fontEn: 'opens', marginY: 14 } },
  { key: 'soft', name: ['عمود هادئ', 'Soft column'], values: { columns: 2, sideAt: 'end', sideColour: 'soft', titles: 'over', skills: 'list', icons: 1, colour: '#0B6E75', fontAr: 'tajawal', fontEn: 'lato', marginX: 16 } },
  { key: 'margin', name: ['عناوين جانبية', 'Side titles'], values: { titles: 'margin', colour: '#15171C', fontAr: 'markazi', fontEn: 'garamond', namePlus: 20, gap: 20, photo: 'square' } },
  { key: 'dates', name: ['تواريخ جانبية', 'Dates first'], values: { dateAt: 'start', titles: 'box', skills: 'tags', colour: '#8A3B12', fontAr: 'readex', fontEn: 'source', gap: 13, marginY: 14, photo: 'square' } },
  { key: 'pair', name: ['عمودان', 'Two columns'], values: { columns: 2, sideAt: 'end', titles: 'line', skills: 'list', icons: 1, colour: '#0B5A4A', fontAr: 'vazir', fontEn: 'carlito' } },
  { key: 'compact', name: ['مضغوط', 'Compact'], values: { head: 'split', titles: 'over', colour: '#3B4657', fontAr: 'naskh', fontEn: 'arimo', text: 9.5, namePlus: 12, titlePlus: 2, line: 1.4, gap: 11, marginX: 14, marginY: 12 } },
  { key: 'plain', name: ['بسيط', 'Simple'], values: { titles: 'plain', dateAt: 'below', colour: '#1B5DB8', fontAr: 'alexandria', fontEn: 'roboto', titlePlus: 3, namePlus: 16, line: 1.4, gap: 13, marginX: 22, marginY: 14 } }
];
