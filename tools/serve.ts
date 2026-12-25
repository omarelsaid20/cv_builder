/* Serves a built folder as Cloudflare Pages does: the rules of _headers, and compression.
   node tools/serve.ts dist-test --port 4173 --host        (--host: phones on the same Wi-Fi can open it) */
import { readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const { values, positionals } = parseArgs({ allowPositionals: true, options: { port: { type: 'string', default: '4173' }, host: { type: 'boolean', default: false } } });
const root = resolve(positionals[0] ?? 'dist'), port = Number(values.port);

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.woff': 'font/woff', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.wasm': 'application/wasm', '.pdf': 'application/pdf'
};

type Rule = { path: string; headers: [string, string][] };
function rulesOf(text: string): Rule[] {
  const rules: Rule[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) { rules.push({ path: line.trim(), headers: [] }); continue; }
    const at = line.indexOf(':');
    rules.at(-1)!.headers.push([line.slice(0, at).trim().toLowerCase(), line.slice(at + 1).trim()]);
  }
  return rules;
}
const fits = (rule: string, path: string) => { const [before, after] = rule.split('*'); return after === undefined ? path === rule : path.length >= before.length + after.length && path.startsWith(before) && path.endsWith(after); };

const read = (file: string): Buffer | undefined => { try { return statSync(file).isFile() ? readFileSync(file) : undefined; } catch { return undefined; } };
const packed = new Map<string, Buffer>();      // compressed once

createServer((request, response) => {
  let path: string;
  try { path = decodeURIComponent(new URL(request.url!, 'http://x').pathname); } catch { response.writeHead(400).end(); return; }
  let file = resolve(join(root, path.endsWith('/') ? `${path}index.html` : path));
  if (!extname(file)) file += '.html';      // /lab is lab.html
  let body: Buffer | undefined = file.startsWith(root + sep) && path !== '/_headers' ? read(file) : undefined, type = TYPES[extname(file)] ?? 'application/octet-stream';
  if (!body) { body = read(join(root, 'index.html')); type = TYPES['.html']; }      // Cloudflare answers with the website itself where there is no 404.html
  if (!body) { response.writeHead(404).end(); return; }
  const size = body.length, start = body.subarray(0, 2000).toString('latin1');

  const headers: Record<string, string> = { 'content-type': type, 'cache-control': 'public, max-age=0, must-revalidate', vary: 'accept-encoding' }, set = new Set<string>();
  for (const rule of rulesOf(read(join(root, '_headers'))?.toString() ?? '')) if (fits(rule.path, path)) for (const [name, value] of rule.headers) {
    headers[name] = set.has(name) ? `${headers[name]}, ${value}` : value; set.add(name);
  }
  const accepts = String(request.headers['accept-encoding'] ?? ''), way = /^(text|application\/(json|manifest|wasm))|svg/.test(type) ? (accepts.includes('br') ? 'br' : accepts.includes('gzip') ? 'gzip' : '') : '';
  if (way) {
    const key = `${way} ${file} ${size} ${start}`;
    let small = packed.get(key);
    if (!small) { small = way === 'br' ? brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }) : gzipSync(body); packed.set(key, small); }
    body = small; headers['content-encoding'] = way;
  }
  response.writeHead(200, { ...headers, 'content-length': body.length }).end(request.method === 'HEAD' ? undefined : body);
}).listen(port, values.host ? '0.0.0.0' : 'localhost', () => {
  console.log(`http://localhost:${port}/`);
  if (values.host) for (const one of Object.values(networkInterfaces()).flat()) if (one?.family === 'IPv4' && !one.internal) console.log(`http://${one.address}:${port}/`);
});
