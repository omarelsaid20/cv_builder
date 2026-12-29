/* Choosing a template for a new CV. */
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { EXAMPLES } from '../cv/examples.ts';
import { lists } from '../lists/index.ts';
import { Small } from '../page/Pages.tsx';
import { usePlace } from '../state/places.ts';
import { Back, LangSwitch, Notice, NotKept, useApp, useWide } from './parts.tsx';

export function Pick(): ReactNode {
  const { app, lang, t } = useApp(), { swap, back } = usePlace(), wide = useWide(), box = useRef<HTMLDivElement>(null), [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const fit = () => { const all = box.current!.clientWidth, n = all > 1000 ? 5 : all > 720 ? 4 : all > 520 ? 3 : 2; setWidth(Math.floor((all - (n - 1) * 20) / n)); };
    const watch = new ResizeObserver(fit);
    fit(); watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  /* Back from the editor then leads to the list */
  const choose = (template: string) => swap({ screen: 'edit', cv: app.create(template), tab: 'content' });
  return <div className={`app home ${wide ? 'wide' : 'narrow'}`}>
    <header className="top"><Back onClick={back} /><span className="brand">{t('app')}</span><span className="gap" /><LangSwitch /></header>
    <NotKept />
    <main className="scroll"><div className="pick">
      <h1 tabIndex={-1}>{t('pick')}</h1>
      <p>{t('pick2')}</p>
      <div className="grid" ref={box}>{width > 0 && lists.templates.map((x, n) => (
        <button key={x.key} type="button" className="sheetb" style={{ width }} onClick={() => choose(x.key)}><Small cv={EXAMPLES[(n + 1) % 2]} lang={lang} width={width} template={x.key} /><b>{x.name[lang]}</b></button>
      ))}</div>
    </div></main>
    <Notice />
  </div>;
}
