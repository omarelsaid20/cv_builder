import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { lists } from '../../src/lists/index.ts';

/* the real build, in a folder of its own */
let folder = '', files: string[] = [];
const read = (file: string) => readFileSync(join(folder, file), 'utf8');

beforeAll(() => {
  folder = mkdtempSync(join(tmpdir(), 'cv-build-'));
  const { NODE_ENV: _, ...env } = process.env;               // Vitest says "test" here
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', folder, '--emptyOutDir', '--logLevel', 'error'], { env });
  files = readdirSync(folder, { recursive: true, encoding: 'utf8' }).map((x) => x.replaceAll('\\', '/'));
}, 120_000);
afterAll(() => rmSync(folder, { recursive: true, force: true }));

test('it has what it needs, and not the test page', () => {
  expect(files).toEqual(expect.arrayContaining(['index.html', '_headers', 'licences.txt', 'sw.js']));
  expect(files).not.toContain('lab.html');
  for (const file of files.filter((x) => /\.(js|html|css)$/.test(x))) expect(read(file), file).not.toMatch(/window\.lab\b/);
});

test('it cannot be installed as an app', () => {
  expect(files.filter((x) => /manifest/.test(x))).toEqual([]);
  expect(read('index.html')).not.toContain('manifest');
});

const named = () => new Set(read('licences.txt').split('\n').filter((x) => x.startsWith('# ')).map((x) => x.slice(2).replace(/ [^ ]+$/, '')));

test('licences.txt names every font and package', () => {
  const all = named();
  for (const { family } of lists.fonts.flat()) expect(all, family).toContain(family);
  for (const name of ['react', 'react-dom', 'scheduler', 'idb', 'pdfkit', 'fontkit', 'workbox-window']) expect(all, name).toContain(name);
});

test('also those inside the file that keeps the website', () => {
  const all = named(), inside = files.filter((x) => /^(sw|workbox-.*)\.js$/.test(x)).flatMap((x) => [...read(x).matchAll(/workbox:([a-z-]+):/g)].map((m) => `workbox-${m[1]}`));
  expect(inside).toContain('workbox-precaching');
  for (const name of inside) expect(all, name).toContain(name);
});

test('every licence has its words', () => {
  for (const part of read('licences.txt').split(/^# /m).slice(1)) expect(part.length, part.slice(0, 60)).toBeGreaterThan(400);
});
