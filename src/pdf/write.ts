/* Writes what was read from the page into a PDF, at the same places. */
import PDFDocument from 'pdfkit';
import { toBlob } from 'pdfkit/output';
import { nameOf, SPARE, type FontNeed } from '../page/fonts.ts';
import { WIDE } from '../page/Pages.tsx';
import { fileOf } from './files.ts';
import { letterWriter, type LetterWriter } from './letters.ts';
import type { Mark } from './read.ts';

const A4 = 595.28;                           // the width of the page in points
const SHARP = 3;                             // points of a picture for each pixel of the page

const paint = (colour: string): [string, number] => [colour.slice(0, 7), colour.length > 7 ? parseInt(colour.slice(7), 16) / 255 : 1];

/* letters that none of our fonts has, such as an emoji, as the device draws them */
async function pictureOf(mark: Extract<Mark, { kind: 'text' }>, lang: string): Promise<{ bytes: ArrayBuffer; x: number; y: number; width: number; height: number }> {
  const canvas = document.createElement('canvas'), { size } = mark;
  canvas.width = Math.ceil((mark.width + 2 * size) * SHARP); canvas.height = Math.ceil(3 * size * SHARP);
  const brush = canvas.getContext('2d')!;
  if ('lang' in brush) brush.lang = lang;      // the device chooses its font by the language too
  brush.scale(SHARP, SHARP); brush.font = mark.css; brush.direction = mark.rtl ? 'rtl' : 'ltr'; brush.textAlign = 'left'; brush.fillStyle = mark.colour;
  brush.fillText(mark.text, size, 2 * size);
  const file = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
  if (!file) throw new Error('no picture of the letters');
  return { bytes: await file.arrayBuffer(), x: mark.x - size, y: mark.y - 2 * size, width: canvas.width / SHARP, height: canvas.height / SHARP };
}

export async function writePdf(pages: Mark[][], info: { title: string; lang: 'ar' | 'en' }): Promise<Blob> {
  const doc = new PDFDocument({ font: null as unknown as string, autoFirstPage: false, margin: 0, lang: info.lang, displayTitle: true, pdfVersion: '1.7', info: { Title: info.title, Producer: '', Creator: '' } }), file = toBlob(doc);
  const writers = new Map<string, LetterWriter>();
  const writerOf = async (need: FontNeed): Promise<LetterWriter> => {
    const name = nameOf(need);
    let writer = writers.get(name);
    if (!writer) { writer = letterWriter(doc, (await fileOf(need)).font); writers.set(name, writer); }
    return writer;
  };
  const fill = (colour: string) => doc.fillColor(...paint(colour)), stroke = (colour: string) => doc.strokeColor(...paint(colour));
  const shape = (m: { x: number; y: number; width: number; height: number }, round: number, less = 0) => {
    const at = [m.x + less, m.y + less, m.width - 2 * less, m.height - 2 * less] as const;
    return round > less ? doc.roundedRect(...at, round - less) : doc.rect(...at);
  };

  for (const marks of pages) {
    doc.addPage({ size: 'A4', margin: 0 });
    doc.scale(A4 / WIDE);
    for (const m of marks) switch (m.kind) {
      case 'text': {
        if (m.font) { const writer = await writerOf(m.font); fill(m.colour); writer.draw(m.text, m.x, m.y, m.size, m.width, m.rtl, m.space); break; }
        const p = await pictureOf(m, info.lang), writer = writers.values().next().value ?? (await writerOf({ key: SPARE, part: 'latin', weight: 400, italic: false }));
        doc.image(p.bytes, p.x, p.y, { width: p.width, height: p.height });
        const room = m.space ? m.size / 4 : 0;
        writer.hidden(m.text + (m.space ? ' ' : ''), m.rtl ? m.x - room : m.x, m.y, m.size, m.width + room, m.rtl);
        break;
      }
      case 'box':
        if (m.fill) { fill(m.fill); shape(m, m.round).fill(); }
        if (m.border) { stroke(m.border.colour); shape(m, m.round, m.border.width / 2).lineWidth(m.border.width).stroke(); }
        break;
      case 'photo':
        doc.save(); shape(m, m.round).clip();
        doc.image(m.src, m.x, m.y, { cover: [m.width, m.height], align: 'center', valign: 'center' });
        doc.restore();
        break;
      case 'lines':
        doc.save(); doc.translate(m.x, m.y).scale(m.scale); stroke(m.colour);
        for (const path of m.paths) doc.path(path).lineWidth(m.width).lineCap('round').lineJoin('round').stroke();
        doc.restore();
        break;
      case 'link': doc.link(m.x, m.y, m.width, m.height, m.to);
    }
  }
  for (const writer of writers.values()) writer.close();
  doc.end();
  return file;
}
