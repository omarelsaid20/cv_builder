/* A Vite plugin: writes licences.txt, with the licence of every package and font that is really in the website. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

const IN_WORKER = ['workbox-core', 'workbox-precaching', 'workbox-routing', 'workbox-strategies'];      // in sw.js, which is made after the build

const MIT = (who: string) => `MIT License

Copyright (c) ${who}

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;

const read = (file: string) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

/* the folder of the package that holds this file */
const packageOf = (file: string): string | undefined => file.replace(/^\0/, '').replaceAll('\\', '/').match(/^(?:.*\/)?node_modules\/(?:@[^/]+\/)?[^/]+(?=\/)/)?.[0];

function entry(folder: string, files: string[]): { name: string; text: string } {
  const pack = JSON.parse(read(`${folder}/package.json`)), meta = `${folder}/metadata.json`;
  const name: string = existsSync(meta) ? JSON.parse(read(meta)).family : pack.name;      // a font has its real name
  const file = readdirSync(folder).find((x) => /^(licen[cs]e|copying)/i.test(x));
  let words: string;
  if (file) words = read(`${folder}/${file}`);
  else if (pack.license === 'MIT' && pack.author) {
    /* the package only says "MIT". Its files can say more about parts that others wrote */
    const others = new Set(files.flatMap((x) => read(x).match(/^\/\*[^]*?\*\//)?.[0] ?? []).filter((x) => /copyright/i.test(x)));
    words = [MIT((pack.author.name ?? pack.author).replace(/ *<.*/, '')), ...others].join('\n\n');
  } else throw new Error(`${pack.name} has no licence that can be written down: look at it by hand`);
  return { name, text: `# ${name} ${pack.version}\n\n${words.replace(/^#/gm, ' #').trim()}\n` };
}

export const licences = (): Plugin => ({
  name: 'licences',
  apply: 'build',
  generateBundle(_, bundle) {
    const used = new Map<string, string[]>(IN_WORKER.map((x) => [`node_modules/${x}`, []]));
    for (const file of Object.values(bundle).flatMap((x) => (x.type === 'chunk' ? Object.keys(x.modules) : x.originalFileNames))) {
      const folder = packageOf(file);
      if (!folder) continue;
      const here = folder.slice(folder.indexOf('node_modules/')), path = here + file.replace(/^\0/, '').replaceAll('\\', '/').slice(folder.length).replace(/\?.*$/, '');
      used.set(here, [...(used.get(here) ?? []), path]);
    }
    const all = [...used].map(([folder, files]) => entry(folder, files)).sort((a, b) => a.name.localeCompare(b.name, 'en'));
    this.emitFile({ type: 'asset', fileName: 'licences.txt', source: `This website uses these fonts and programs. Thank you to everybody who made them.\n\n${all.map((x) => x.text).join('\n\n')}` });
  }
});
