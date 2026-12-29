/* The Download window: a PDF for each language, and the file to edit later. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { fileName, toFile } from '../cv/file.ts';
import { missing, written } from '../cv/rules.ts';
import type { Lang } from '../cv/types.ts';
import { Icon } from '../page/icons.tsx';
import { FontMissing } from '../page/fonts.ts';
import { loadedPdf, preparePdf } from '../pdf/load.ts';
import { forgets } from '../state/device.ts';
import { save } from '../state/save.ts';
import { fill, partsOf } from '../texts.ts';
import { Dialog, useApp } from './parts.tsx';

export function Download({ close }: { close: () => void }): ReactNode {
  const { app, state, lang, t } = useApp(), cv = state.open!.now, other: Lang = lang ? 0 : 1;
  const [off, setOff] = useState<Lang[]>([]), [making, setMaking] = useState(false), [wrong, setWrong] = useState<'failed' | 'needsNet'>(), here = useRef(true);
  useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  const wanted = ([0, 1] as const).filter((l) => written(cv, l) && !off.includes(l));
  useEffect(() => preparePdf(cv, wanted), []);

  async function make() {
    setMaking(true); setWrong(undefined);
    try {
      const files: [Blob, string][] = [];
      for (const l of wanted) files.push([await loadedPdf(cv, l), fileName(cv, l ? 'English' : 'Arabic')]);
      for (const [n, file] of files.entries()) {
        if (n) await new Promise((done) => setTimeout(done, 400));      // some browsers drop the second of two files at once
        save(...file);
      }
    } catch (error) {
      const text = error instanceof FontMissing ? 'needsNet' : 'failed';
      if (here.current) setWrong(text); else app.tell({ text });
    }
    setMaking(false);
  }

  function row(l: Lang, name: string) {
    const there = written(cv, l), left = there ? missing(cv, l).length : 0;
    return <label className={`tick${there ? '' : ' no'}`}>
      <input type="checkbox" disabled={!there || making} checked={there && !off.includes(l)} onChange={(e) => setOff(e.currentTarget.checked ? off.filter((x) => x !== l) : [...off, l])} />
      <span>{name}{!there ? <small>{t('dlNo')}</small> : left > 0 && <small>{fill(t('gapsIn'), { parts: partsOf(left, lang) })}</small>}</span>
    </label>;
  }

  /* with one language there is nothing to choose, and no word about the other one */
  const both = written(cv, other);
  return <Dialog title={t('dlT')} close={close}>
    {(both || !written(cv, lang)) && row(lang, t('dlThis'))}
    {both && row(other, t('dlOther'))}
    {wrong && <p className="err" role="alert">{t(wrong)}</p>}
    <button type="button" className="go wideb" disabled={making || !wanted.length} onClick={make}>{!making && <Icon name="down" />}{t(making ? 'making' : wrong ? 'again' : 'dlB')}</button>
    <div className="keepf">
      <p>{t(state.kept ? 'only' : 'notKept')}</p>
      {state.kept && forgets(navigator) && <p>{t('safari')}</p>}
      <button type="button" className="alt wideb" onClick={() => save(new Blob([toFile(cv)], { type: 'application/json' }), fileName(cv, 'edit'))}>{t('keep')}</button>
    </div>
  </Dialog>;
}
