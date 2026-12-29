/* A text box with bold, italic and bullets. The browser edits it, and we read only words, bold, italic, bullets and lines out of it. */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ClipboardEvent, type ReactNode } from 'react';
import { asText, pasted, unsigned, withoutIcons } from '../cv/rich.ts';
import type { Block, Rich, Span } from '../cv/types.ts';
import type { TextKey } from '../texts.ts';
import { useApp } from './parts.tsx';

type Command = 'bold' | 'italic' | 'insertUnorderedList';
type Look = { bold: boolean; italic: boolean; bullet: boolean };

/* execCommand is old, but every browser has it, and nothing newer does this */
const run = (command: Command | 'insertText' | 'insertParagraph', text?: string) => document.execCommand(command, false, text);
const is = (command: Command) => { try { return document.queryCommandState(command); } catch { return false; } };

function draw(rich: Rich): Node {
  const all = document.createDocumentFragment();
  let list: HTMLElement | null = null;
  for (const { bullet, spans } of rich) {
    const line = document.createElement(bullet ? 'li' : 'div');
    for (const { text, bold, italic } of spans) {
      let inside: Node = document.createTextNode(text);
      for (const tag of [italic && 'i', bold && 'b']) if (tag) { const around = document.createElement(tag); around.append(inside); inside = around; }
      line.append(inside);
    }
    if (!bullet) { list = null; all.append(line); continue; }
    if (!list) { list = document.createElement('ul'); all.append(list); }
    list.append(line);
  }
  return all;
}

/* Lines without words are left out. The bar above the keyboard of a phone writes a kept text without a paste, so the signs of bullets are taken out here too. */
function read(box: HTMLElement): Rich {
  const all: Block[] = [];
  let spans: Span[] = [];
  function end(bullet: boolean) {
    if (spans.length) { const first = unsigned(spans[0].text, bullet); bullet ||= first.bullet; spans = [{ ...spans[0], text: first.text }, ...spans.slice(1).map((s) => ({ ...s, text: withoutIcons(s.text) }))].filter((s) => s.text); }
    if (spans.some((s) => s.text.trim())) all.push({ ...(bullet && { bullet: true as const }), spans });
    spans = [];
  }
  function add(text: string, { bold, italic }: Look) {
    if (!text) return;
    const last = spans.at(-1);
    if (last && !!last.bold === bold && !!last.italic === italic) spans[spans.length - 1] = { ...last, text: last.text + text };
    else spans.push({ text, ...(bold && { bold: true as const }), ...(italic && { italic: true as const }) });
  }
  function walk(node: Node, look: Look) {
    for (const x of node.childNodes) {
      if (x instanceof Text) x.data.replace(/\u00a0/g, ' ').split(/\r?\n/).forEach((text, n) => { if (n) end(look.bullet); add(text, look); });
      if (!(x instanceof HTMLElement)) continue;
      if (x.tagName === 'BR') { end(look.bullet); continue; }
      const { fontWeight: weight, fontStyle: style } = x.style, block = /^(DIV|P|LI|UL|OL|H\d|BLOCKQUOTE|PRE)$/.test(x.tagName);
      if (block) end(look.bullet);
      const inside = {
        bold: weight ? weight === 'bold' || Number(weight) >= 600 : look.bold || /^(B|STRONG)$/.test(x.tagName),
        italic: style ? style === 'italic' : look.italic || /^(I|EM)$/.test(x.tagName),
        bullet: look.bullet || x.tagName === 'LI'
      };
      walk(x, inside);
      if (block) end(inside.bullet);
    }
  }
  walk(box, { bold: false, italic: false, bullet: false });
  end(false);
  return all;
}

/* A command does nothing here: when a mouse brings the focus, the cursor comes later. */
function firstBullet(box: HTMLElement) {
  const list = document.createElement('ul'), line = document.createElement('li');
  line.append(document.createElement('br')); list.append(line);
  box.replaceChildren(list);
  getSelection()?.collapse(line, 0);
}

/* bullets: an empty box starts with a bullet. The value comes in once, a new key brings a new one. */
export function RichField({ label, value, bullets, italic, quiet, onChange }: { label: string; value: Rich; bullets: boolean; italic: boolean; quiet?: true; onChange: (value: Rich) => void }): ReactNode {
  const { t } = useApp(), id = useId(), box = useRef<HTMLDivElement>(null), last = useRef(JSON.stringify(value)), [on, setOn] = useState<Command[]>([]);
  const commands: [Command, TextKey, string][] = [['bold', 'bold', 'bold'], ...(italic ? [['italic', 'ital', 'italic'] as [Command, TextKey, string]] : []), ['insertUnorderedList', 'bul', '']];

  useLayoutEffect(() => { box.current!.replaceChildren(draw(value)); }, []);
  useEffect(() => {
    const it = box.current!, look = () => { if (document.activeElement === it) setOn((['bold', 'italic', 'insertUnorderedList'] as const).filter(is)); };
    /* the menus of phones and some keys also offer underline and more */
    const before = (e: InputEvent) => { if (e.inputType.startsWith('format') && !(e.inputType === 'formatBold' || (italic && e.inputType === 'formatItalic'))) e.preventDefault(); };
    document.addEventListener('selectionchange', look); it.addEventListener('beforeinput', before);
    return () => { document.removeEventListener('selectionchange', look); it.removeEventListener('beforeinput', before); };
  }, [italic]);

  const nothing = () => !asText(read(box.current!));
  function send() {
    const next = read(box.current!), text = JSON.stringify(next);
    if (text === last.current) return;
    last.current = text;
    onChange(next);
  }
  function press(command: Command) {
    box.current!.focus();
    run(command);
    setOn((['bold', 'italic', 'insertUnorderedList'] as const).filter(is));
    send();
  }
  function paste(e: ClipboardEvent) {
    e.preventDefault();
    const list = is('insertUnorderedList');      // inside a list every line gets a bullet
    pasted(e.clipboardData.getData('text/plain')).forEach((line, n) => {
      if (n) run('insertParagraph');
      if (is('insertUnorderedList') !== (list || line.bullet)) run('insertUnorderedList');
      run('insertText', line.text);
    });
    send();
  }

  return <div className={`f${quiet ? ' quiet' : ''}`}>
    <span id={id} onClick={() => box.current!.focus()}>{label}</span>
    <div className="rt">
      <div className="tb">{commands.map(([command, text, look]) => <button key={command} type="button" className={look} aria-pressed={on.includes(command)} onMouseDown={(e) => e.preventDefault()} onClick={() => press(command)}>{t(text)}</button>)}</div>
      <div className="ed" ref={box} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-labelledby={id} onInput={send} onPaste={paste} onDrop={(e) => e.preventDefault()}
        onFocus={() => { if (bullets && nothing()) firstBullet(box.current!); }}
        onBlur={() => { if (nothing()) box.current!.replaceChildren(); setOn([]); }} />
    </div>
  </div>;
}
