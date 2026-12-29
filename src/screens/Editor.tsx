import type { ReactNode } from 'react';
import { sectionName } from '../cv/shows.ts';
import { usePlace } from '../state/places.ts';
import { LangSwitch, useApp } from './parts.tsx';

export function Editor(): ReactNode {
  const { state, lang, t } = useApp(), { go } = usePlace(), cv = state.open!.now;
  return <div className="app"><header className="top"><button type="button" onClick={() => go({ screen: 'home' })}>{t('home')}</button><LangSwitch /><button type="button">{t('dl')}</button></header>{cv.sections.map((s) => <h2 key={s.id}>{sectionName(s, lang)}</h2>)}</div>;
}
