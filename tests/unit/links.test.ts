import { expect, test } from 'vitest';
import { mailTo, webTo } from '../../src/page/links.ts';

test('an email can be tapped', () => {
  expect(mailTo('mariam@example.com')).toBe('mailto:mariam@example.com');
  expect(mailTo('mariam example')).toBeUndefined();
  expect(mailTo('')).toBeUndefined();
});
test('a link gets its https', () => {
  expect(webTo('linkedin.com/in/example')).toBe('https://linkedin.com/in/example');
  expect(webTo('http://example.com/a')).toBe('http://example.com/a');
  expect(webTo('HTTPS://example.com/a')).toBe('https://example.com/a');
  expect(webTo('example.com/سيرة')).toBe('https://example.com/%D8%B3%D9%8A%D8%B1%D8%A9');
});
test('what is no link stays a text', () => {
  expect(webTo('my page')).toBeUndefined();
  expect(webTo('portfolio')).toBeUndefined();
  expect(webTo('javascript:alert(1)')).toBeUndefined();
});
