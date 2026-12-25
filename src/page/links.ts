/* Which address a text of the CV opens in the PDF. The text on the page stays as it was typed. */
function address(text: string): string | undefined {
  try { return new URL(text).href; } catch { return undefined; }
}

export const mailTo = (text: string): string | undefined => (/^[^\s@]+@[^\s@]+$/.test(text) ? address(`mailto:${text}`) : undefined);

/* a website: with a dot in its name, and no space */
export const webTo = (text: string): string | undefined => (/^(https?:\/\/)?[^\s/:@]+\.[^\s/:@]+(:\d+)?([/?#]\S*)?$/i.test(text) ? address(/^https?:\/\//i.test(text) ? text : `https://${text}`) : undefined);
