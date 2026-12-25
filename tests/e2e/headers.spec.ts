import { expect, test } from '@playwright/test';

test('every answer has the rules', async ({ request }) => {
  const answer = await request.get('/lab.html'), h = answer.headers();
  expect(h['content-security-policy']).toBe("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  expect([h['x-content-type-options'], h['referrer-policy'], h['x-robots-tag']]).toEqual(['nosniff', 'no-referrer', 'noindex']);
  const [asset] = (await answer.text()).match(/\/assets\/[^"]+/)!;
  expect((await request.get(asset)).headers()['cache-control']).toBe('public, max-age=31556952, immutable');
});
