import { lists, type Values } from '../lists/index.ts';
import type { Look } from './types.ts';

/* the template, and over it what the person changed */
export function valuesOf(look: Look): Values {
  const template = lists.templates.find((t) => t.key === look.template) ?? lists.templates[0];
  const values: Values = { ...lists.base, ...template.values, ...look.changes };
  return values.columns === 2 && values.titles === 'margin' ? { ...values, titles: 'plain' } : values;      // two columns leave no margin for titles
}
