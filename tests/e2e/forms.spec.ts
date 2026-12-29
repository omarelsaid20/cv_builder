import { expect, test, type Page } from '@playwright/test';
import { newSection } from '../../src/cv/make.ts';
import type { Cv } from '../../src/cv/types.ts';
import { lists, type Kind } from '../../src/lists/index.ts';
import { field, fresh, kept, load, press } from '../help/app.ts';
import { bullets, named } from '../help/cvs.ts';

const section = async (page: Page) => (await kept(page))[0].sections[0], first = async (page: Page) => (await section(page)).items[0], me = async (page: Page) => (await kept(page))[0].me;
const one = (kind: Kind): Cv => ({ ...named('', 'Sara Adel'), sections: [newSection(kind)] });
const undoOff = (page: Page) => expect(page.getByRole('button', { name: 'Undo', exact: true })).toBeDisabled();

/* a new job, with the cursor in Details */
async function job(page: Page) {
  await load(page, one('work'));
  await press(page, 'Add a job');
  await field(page, 'Details').click();
}
const details = (page: Page) => expect.poll(async () => (await first(page)).text[1]);

for (const k of lists.kinds.filter((k) => !k.form)) test(`every field of ${k.key} reaches the CV`, async ({ page }) => {
  await load(page, one(k.key as Kind)); await press(page, k.add![1]);
  const from = k.dates === 2 ? 'From' : 'Date';
  const typed = { [k.first![1]]: 'One', [k.second![1]]: 'Two', ...(k.city && { City: 'Cairo' }), ...(k.contact && { Phone: '0100', Email: 'a@b.co' }), ...(k.link && { Link: 'b.co/a' }) };
  for (const [label, value] of Object.entries(typed)) await field(page, label).fill(value);
  if (k.dates) { await field(page, `${from} Month`).selectOption('03'); await field(page, `${from} Year`).selectOption('2020'); }
  if (k.dates === 2) await field(page, 'To Year').selectOption('2021');
  if (k.details) { await field(page, 'Details').click(); await page.keyboard.type('Three'); }
  await expect.poll(() => first(page)).toMatchObject({
    title: ['', 'One'], second: ['', 'Two'], city: ['', k.city ? 'Cairo' : ''], phone: k.contact ? '0100' : '', email: k.contact ? 'a@b.co' : '', link: k.link ? 'b.co/a' : '',
    from: k.dates ? '2020-03' : '', to: k.dates === 2 ? '2021' : '', text: [[], !k.details ? [] : k.details === 'bullets' ? bullets('Three') : [{ spans: [{ text: 'Three' }] }]]
  });
});

test('every personal detail reaches the CV', async ({ page }) => {
  await fresh(page); await press(page, 'Personal details');
  for (const [label, v] of [['Full name', 'Sara Adel'], ['Job title', 'Nurse'], ['Email', 'a@b.co'], ['Phone', '0100'], ['City', 'Cairo']]) await field(page, label).fill(v);
  for (const d of lists.details) { await press(page, d.name[1]); await expect(field(page, d.name[1])).toBeFocused(); await field(page, d.name[1]).fill(d.date ? '1998-04-12' : 'x'); }
  await expect.poll(() => me(page)).toMatchObject({
    name: ['', 'Sara Adel'], job: ['', 'Nurse'], email: 'a@b.co', phone: '0100', city: ['', 'Cairo'],
    details: lists.details.map((d) => ({ kind: d.key, fact: d.words ? '' : d.date ? '1998-04-12' : 'x', words: ['', d.words ? 'x' : ''] }))
  });
  await press(page, 'Delete: LinkedIn');
  await expect.poll(async () => (await me(page)).details.length).toBe(lists.details.length - 1);
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click();
  await expect(field(page, 'LinkedIn')).toHaveValue('x');
});

test('the profile, and a section with a name of its own', async ({ page }) => {
  await fresh(page); await press(page, 'Write');
  await field(page, 'Profile').click(); await page.keyboard.type('Nurse'); await page.keyboard.press('Enter'); await page.keyboard.type('Cairo');
  await expect.poll(async () => (await section(page)).text[1]).toEqual([{ spans: [{ text: 'Nurse' }] }, { spans: [{ text: 'Cairo' }] }]);
  await press(page, 'Done'); await press(page, 'Add a section'); await press(page, 'Another section');
  await expect(field(page, 'Section name')).toBeFocused();
  await page.keyboard.type('Hobbies'); await field(page, 'Title').fill('Chess');
  await expect.poll(async () => (await kept(page))[0].sections.at(-1)).toMatchObject({ kind: 'own', name: ['', 'Hobbies'], items: [{ title: ['', 'Chess'] }] });
});

test('Arabic digits', async ({ page }) => {
  await fresh(page); await press(page, 'Personal details');
  const phone = field(page, 'Phone');
  await phone.click(); await page.keyboard.type('٠١٠٠ ٥٥٥ ٠١٣٤');
  await expect(phone).toHaveValue('0100 555 0134');
  await phone.evaluate((x: HTMLInputElement) => x.setSelectionRange(0, 0));
  await page.keyboard.type('٢'); await page.keyboard.type('٣');
  await expect(phone).toHaveValue('230100 555 0134');
  await expect.poll(async () => (await me(page)).phone).toBe('230100 555 0134');
});

const paste = (page: Page, label: string, text: string, html = '') => field(page, label).evaluate((box, [text, html]) => {
  const data = new DataTransfer();
  data.setData('text/plain', text); data.setData('text/html', html);
  box.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
}, [text, html]);

test('text from Word', async ({ page }) => {
  await job(page);
  await paste(page, 'Details', '•\tOne\r\n•\tTwo', '<p style="color:red">•\tOne</p><p>•\tTwo</p>');
  await details(page).toEqual(bullets('One', 'Two'));
});

test('a paste with and without bullets, into the profile', async ({ page }) => {
  await fresh(page); await press(page, 'Write'); await field(page, 'Profile').click();
  await paste(page, 'Profile', 'Nurse\n- One\n- Two\nThanks');
  await expect.poll(async () => (await section(page)).text[1]).toEqual([{ spans: [{ text: 'Nurse' }] }, ...bullets('One', 'Two'), { spans: [{ text: 'Thanks' }] }]);
});

test('bullets from an old CV', async ({ page }) => {
  await job(page);
  await paste(page, 'Details', '\uf0b7 One\n\u200f• Two\n● Three\n•Four\n➢ Five\n\uf0a7\tSix');      // the first and the last come from Word through a PDF, and no font draws them
  await details(page).toEqual(bullets('One', 'Two', 'Three', 'Four', 'Five', 'Six'));
});

/* the bar above the keyboard of a phone writes the text without a paste */
test('a bullet that comes without a paste', async ({ page }) => {
  await job(page);
  await page.keyboard.insertText('• One');
  await details(page).toEqual(bullets('One'));
  await fresh(page); await press(page, 'Write'); await field(page, 'Profile').click();
  await page.keyboard.insertText('- 5 degrees');
  await expect.poll(async () => (await section(page)).text[1]).toEqual([{ spans: [{ text: '- 5 degrees' }] }]);      // not in a list: as it was typed
});

test('a year of 5 digits', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Its test engine on Windows has no date field');
  await fresh(page); await press(page, 'Personal details'); await press(page, 'Date of birth');
  await field(page, 'Date of birth').focus(); await page.keyboard.type('04121998'); await page.keyboard.type('5');
  const seen = await field(page, 'Date of birth').inputValue();
  expect(seen).toMatch(/^\d{4}-04-12$/);
  await expect.poll(async () => (await me(page)).details[0].fact).toBe(seen);
});

test('bold', async ({ page }) => {
  await job(page);
  await page.keyboard.type('a'); await page.keyboard.press('Shift+ArrowLeft'); await press(page, 'Bold');
  await details(page).toEqual(bullets([{ text: 'a', bold: true }]));
  await expect(page.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
  const tools = page.locator('.tb').getByRole('button');
  await expect(tools).toHaveText(['Bold', 'Italic', 'Bullets']);
  await press(page, 'العربية');
  await expect(tools).toHaveText(['غامق', 'نقاط']);
});

test('a line of code', async ({ page }) => {
  const code = '<img src=x onerror=alert(1)>';
  await job(page);
  await page.keyboard.type(code);
  await details(page).toEqual(bullets(code));
  await page.reload();
  await expect(field(page, 'Details')).toHaveText(code);
  expect((await first(page)).text[1]).toEqual(bullets(code));
  await expect(page.locator('img')).toHaveCount(0);
});

/* 80 × 40, red on the left and blue on the right, and a note that says: turn it to the right */
async function onItsSide(page: Page): Promise<Buffer> {
  const url = await page.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 80; c.height = 40;
    const p = c.getContext('2d')!; p.fillStyle = 'red'; p.fillRect(0, 0, 40, 40); p.fillStyle = 'blue'; p.fillRect(40, 0, 40, 40);
    return c.toDataURL('image/jpeg', 1);
  });
  const plain = Buffer.from(url.split(',')[1], 'base64');
  const note = Buffer.from('457869660000' + '4d4d002a00000008' + '0001' + '0112' + '0003' + '00000001' + '00060000' + '00000000', 'hex'), size = Buffer.alloc(2);
  size.writeUInt16BE(note.length + 2);
  return Buffer.concat([plain.subarray(0, 2), Buffer.from('ffe1', 'hex'), size, note, plain.subarray(2)]);
}

test('a photo on its side, and then a file that is not a photo', async ({ page }) => {
  await fresh(page); await press(page, 'Personal details');
  const choose = page.locator('.photo input');
  await choose.setInputFiles({ name: 'side.jpg', mimeType: 'image/jpeg', buffer: await onItsSide(page) });
  await expect.poll(async () => (await me(page)).photo).toMatch(/^data:image\/jpeg;base64,/);
  const { photo } = await me(page);
  expect(await page.evaluate(async (url) => {
    const im = new Image(); im.src = url; await im.decode();
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const p = c.getContext('2d')!; p.drawImage(im, 0, 0);
    const at = (y: number) => { const [r, , b] = p.getImageData(20, y, 1, 1).data; return r > 200 && b < 60 ? 'red' : b > 200 && r < 60 ? 'blue' : `${r} ${b}`; };
    return [c.width, c.height, at(3), at(36)];
  }, photo)).toEqual([40, 40, 'red', 'blue']);

  await choose.setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('hello') });
  await expect(page.getByText('This photo cannot be opened. Choose a JPG or PNG.')).toBeVisible();
  expect((await me(page)).photo).toBe(photo);
  await press(page, 'Remove');
  await expect.poll(async () => (await me(page)).photo).toBe('');
});

test('dates', async ({ page }) => {
  await load(page, one('work')); await press(page, 'Add a job');
  await field(page, 'Job title').fill('Nurse');
  await field(page, 'From Month').selectOption({ label: 'Mar' });
  await expect(field(page, 'From Month')).toHaveValue('03');
  await expect.poll(async () => (await first(page)).title[1]).toBe('Nurse');
  expect((await first(page)).from).toBe('');
  const years = await field(page, 'From Year').locator('option').allTextContents(), top = new Date().getFullYear() + 6;
  expect(years.slice(1)).toEqual(Array.from({ length: top - 1949 }, (_, n) => String(top - n)));
  await field(page, 'From Year').selectOption('2020');
  await expect.poll(async () => (await first(page)).from).toBe('2020-03');
  await page.getByRole('checkbox', { name: 'Still here' }).check();
  await expect(field(page, 'To Year')).toBeDisabled();
  await expect.poll(async () => (await first(page)).now).toBe(true);
});

test('skills', async ({ page }) => {
  await load(page, one('skills')); await press(page, 'Add a skill');
  await page.keyboard.type('Revit'); await page.keyboard.press('Enter'); await page.keyboard.type('Excel');
  await page.getByRole('checkbox', { name: 'Show levels' }).check();
  await field(page, 'Level: Skill 1').selectOption({ label: 'Expert' });
  await expect.poll(() => section(page)).toMatchObject({ levels: true, items: [{ title: ['', 'Revit'], level: 0 }, { title: ['', 'Excel'], level: -1 }] });
  await page.getByRole('button', { name: 'Move: Skill 2' }).press('ArrowUp');
  await expect.poll(async () => (await section(page)).items.map((x) => x.title[1])).toEqual(['Excel', 'Revit']);
  await press(page, 'Delete: Excel');
  await expect.poll(async () => (await section(page)).items.map((x) => x.title[1])).toEqual(['Revit']);
});

test('Enter', async ({ page }) => {
  await fresh(page); await press(page, 'Personal details');
  await field(page, 'Full name').press('Enter');
  await expect(field(page, 'Job title')).toBeFocused();
});

test('an empty entry', async ({ page }) => {
  await load(page, one('work')); await press(page, 'Add a job');
  await field(page, 'Details').click();
  await press(page, 'Done');
  await expect.poll(async () => (await section(page)).items).toEqual([]);
  await undoOff(page);
});

test('one entry goes up, is hidden, and is deleted', async ({ page }) => {
  await load(page, one('work'));
  for (const title of ['One', 'Two']) { await press(page, 'Add a job'); await field(page, 'Job title').fill(title); await press(page, 'Done'); }
  const items = () => expect.poll(async () => (await section(page)).items.map((x) => x.title[1] + (x.hidden ? ' hidden' : '')));
  await page.getByRole('button', { name: 'Two' }).click();
  await press(page, 'Up'); await items().toEqual(['Two', 'One']);
  await press(page, 'Hide'); await items().toEqual(['Two hidden', 'One']);
  await press(page, 'Delete'); await items().toEqual(['One']);
  await expect(page.getByRole('button', { name: 'Add a section' })).toBeVisible();
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click();
  await items().toEqual(['Two hidden', 'One']);
});

test('Undo in an open form', async ({ page }) => {
  await fresh(page); await press(page, 'Personal details');
  const name = field(page, 'Full name'), title = field(page, 'Job title');
  await name.click(); await page.keyboard.type('Sara'); await title.click(); await page.keyboard.type('Nurse');
  await press(page, 'Undo');
  await expect(title).toHaveValue(''); await expect(name).toHaveValue('Sara');
  await press(page, 'Undo');
  await expect(title).toHaveValue(''); await expect(name).toHaveValue('');
});

test('Undo in Details', async ({ page }) => {
  await job(page);
  await page.keyboard.type('One');
  await details(page).toEqual(bullets('One'));
  await press(page, 'Undo');
  await expect(field(page, 'Details')).toHaveText('');
  await details(page).toEqual([]);
});
