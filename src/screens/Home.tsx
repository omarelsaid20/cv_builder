/* The list of CVs: the first screen. */
import { useState, type ChangeEvent, type ReactNode } from 'react';
import { EXAMPLES } from '../cv/examples.ts';
import { fromFile } from '../cv/file.ts';
import type { Cv } from '../cv/types.ts';
import { HIGH, Small, WIDE } from '../page/Pages.tsx';
import { inApp } from '../state/device.ts';
import { usePlace } from '../state/places.ts';
import { LangSwitch, nameOf, Notice, NotKept, Safe, useApp, useWide } from './parts.tsx';

const LARGEST = 5 * 1024 * 1024;

async function copyLink(): Promise<boolean> {
  try { await navigator.clipboard.writeText(location.href); return true; } catch { /* many browsers inside apps refuse this */ }
  const box = document.createElement('textarea');
  box.value = location.href;
  document.body.append(box); box.select();
  const done = document.execCommand('copy');
  box.remove();
  return done;
}

/* the website was opened inside another app */
function OpenIn(): ReactNode {
  const { app, t } = useApp(), [shown, setShown] = useState(false);
  return <div className="warn">
    <p>{t('openIn')}</p>
    <button type="button" onClick={async () => { if (await copyLink()) app.tell({ text: 'copied' }); else setShown(true); }}>{t('copyLink')}</button>
    {shown && <bdi dir="ltr">{location.href}</bdi>}
  </div>;
}

function Card({ cv, width, mine }: { cv: Cv; width: number; mine?: true }): ReactNode {
  const { app, lang, t } = useApp(), { go } = usePlace(), name = nameOf(cv, lang) || t('noname'), job = cv.me?.job?.[lang]?.trim();
  return <li style={{ width }}>
    <button type="button" className="sheetb" onClick={() => go({ screen: 'edit', cv: cv.id, tab: mine ? 'content' : 'design' })}>
      <Safe instead={<div className="small" style={{ width, height: width * HIGH / WIDE }} />}><Small cv={cv} lang={lang} width={width} /></Safe><b className="who">{name}</b>{job && <span>{job}</span>}
    </button>
    {mine && <div className="two">
      <button type="button" aria-label={`${t('copy')}: ${name}`} onClick={() => app.copy(cv.id)}>{t('copy')}</button>
      <button type="button" aria-label={`${t('del')}: ${name}`} onClick={() => { app.tell(null); app.remove(cv.id); }}>{t('del')}</button>
    </div>}
  </li>;
}

export function Home(): ReactNode {
  const { app, state, t } = useApp(), { go } = usePlace(), wide = useWide(), width = useWide(72.5) ? 250 : wide ? 200 : 156, rows = wide ? { maxWidth: 2 * width + 24 } : undefined;

  async function openFile(e: ChangeEvent<HTMLInputElement>) {
    const box = e.currentTarget, file = box.files?.[0];
    if (!file) return;
    const cv = file.size > LARGEST ? null : fromFile(await file.text().catch(() => ''));
    box.value = '';                          // the same file can be chosen again
    if (cv) go({ screen: 'edit', cv: app.add(cv), tab: 'content' });
    else app.tell({ text: 'badFile' });
  }

  return <div className={`app home ${wide ? 'wide' : 'narrow'}`}>
    <header className="top"><span className="brand">{t('app')}</span><span className="gap" /><LangSwitch /></header>
    {inApp(navigator.userAgent) ? <OpenIn /> : <NotKept />}
    <main className="scroll">
      <div className="hero">
        <div className="say">
          <h1 tabIndex={-1}>{t('h1')}</h1>
          <button type="button" className="go big" onClick={() => go({ screen: 'pick' })}>{t('fresh')}</button>
          <label className="alt big choose">{t('file')}<input type="file" onChange={openFile} /></label>
          <p>{t('free')}</p>
        </div>
        <div className="shelf">
          {state.saved.length > 0 && <section aria-labelledby="mine"><h2 id="mine">{t('mine')}</h2><ul style={rows}>{state.saved.map((x) => <Card key={x.id} cv={x.cv} width={width} mine />)}</ul></section>}
          <section aria-labelledby="examples"><h2 id="examples">{t('ex')}</h2><ul style={rows}>{EXAMPLES.map((cv) => <Card key={cv.id} cv={cv} width={width} />)}</ul></section>
        </div>
      </div>
      <p className="end"><a href="/licences.txt">{t('licences')}</a></p>
    </main>
    <Notice bin />
  </div>;
}
