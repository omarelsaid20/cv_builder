/* What we must know about the browser. */

/* The browser inside another app: it often cannot save or download. WhatsApp opens links in the real browser. */
export const inApp = (userAgent: string): boolean => /FBAN|FBAV|FB_IAB|Messenger|Instagram|\bLine\/|Snapchat|TikTok|musical_ly|BytedanceWebview/i.test(userAgent);

/* Safari deletes what a website keeps after 7 days of use without a visit. Every browser on an iPhone or iPad is Safari inside, and an iPad says that it is a Mac. */
export function forgets({ userAgent, maxTouchPoints }: { userAgent: string; maxTouchPoints: number }): boolean {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  return userAgent.includes('Macintosh') && (maxTouchPoints > 1 || /Version\/\S+ Safari/.test(userAgent));
}
