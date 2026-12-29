/* CVs for the tests */
import { EXAMPLES } from '../../src/cv/examples.ts';
import { newCv, newItem, newSection } from '../../src/cv/make.ts';
import type { Both, Cv, Item, Lang, Rich, Span } from '../../src/cv/types.ts';

export const [E1, E2] = EXAMPLES as [Cv, Cv];

/* example 1 with this many jobs. They have different lengths, so that pages end at different places */
export function longCv(jobs: number): Cv {
  const items = Array.from({ length: jobs }, (_, n) => newItem({
    id: `q${n}`, title: [`وظيفة رقم ${n + 1}.`, `Job number ${n + 1}.`], second: ['شركة النيل للإنشاءات', 'Nile Construction'], from: '2010-01', to: '2012-02',
    text: [
      bullets('سطر أول يوضح ما تم في هذه الوظيفة بالتفصيل حتى يمتد على أكثر من سطر في الصفحة الواحدة', ...['سطر ثانٍ قصير', 'سطر ثالث عن المتابعة اليومية', 'سطر رابع'].slice(0, n % 4)),
      bullets('A first line that says what was done in this job in detail, so that it runs over more than one line on a page', ...['A short second line', 'A third line about daily follow-up', 'A fourth line'].slice(0, n % 4))
    ]
  }));
  return { ...E1, sections: E1.sections.map((s) => (s.kind === 'work' ? { ...s, items } : s)) };
}

/* an empty CV with this name */
export function named(ar: string, en: string, template = 'clear'): Cv {
  const cv = newCv(template);
  return { ...cv, me: { ...cv.me, name: [ar, en] } };
}

/* Sara Adel, only in English, with one job */
export function withJob(more: Partial<Item>): Cv {
  return { ...named('', 'Sara Adel'), sections: [newSection('work', { items: [newItem({ title: ['', 'Nurse'], ...more })] })] };
}

export const bullets = (...lines: (string | Span[])[]): Rich => lines.map((x) => ({ bullet: true, spans: typeof x === 'string' ? [{ text: x }] : x }));

/* without the words of the other language */
export function onlyIn(cv: Cv, lang: Lang): Cv {
  const one = (w: Both): Both => (lang ? ['', w[1]] : [w[0], '']), rich = (w: Both<Rich>): Both<Rich> => (lang ? [[], w[1]] : [w[0], []]);
  return {
    ...cv, me: { ...cv.me, name: one(cv.me.name), job: one(cv.me.job), city: one(cv.me.city), details: cv.me.details.map((d) => ({ ...d, words: one(d.words) })) },
    sections: cv.sections.map((s) => ({ ...s, name: one(s.name), text: rich(s.text), items: s.items.map((x) => ({ ...x, title: one(x.title), second: one(x.second), city: one(x.city), text: rich(x.text) })) }))
  };
}

/* example 1 half in English: without the English words of the job title, the first job, the degree, the third skill and the project, and the project is hidden */
export const HALF: Cv = ((): Cv => {
  const bare = onlyIn(E1, 0), gone = ['w1', 'e1', 's3', 'p1'];
  return {
    ...E1, me: { ...E1.me, job: bare.me.job },
    sections: E1.sections.map((s, n) => ({ ...s, items: s.items.map((x, k) => (gone.includes(x.id) ? { ...bare.sections[n].items[k], hidden: x.id === 'p1' } : x)) }))
  };
})();

/* the same thing without any id, to compare two CVs */
export function noIds(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(noIds);
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'id').map(([k, v]) => [k, noIds(v)]));
  return x;
}
