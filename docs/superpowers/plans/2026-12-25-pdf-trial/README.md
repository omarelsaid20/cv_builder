# The PDF trial, kept for the builder

Throwaway code from 24 and 25 December 2026. It is here so that the builder can read how the hard parts were solved. **It is not product code. Do not import it.** [The build plan](../2026-12-25-cv-builder-test-version.md) says what the product must do in another way.

| File | What it shows |
|---|---|
| [letters.js](letters.js) | The letter writer. Every code in the PDF is one letter, as wide as on the page |
| [read-page.js](read-page.js) | Reads the CV page as the browser drew it: texts, boxes, photo, icons, points |
| [page-breaks.js](page-breaks.js) | `place`: which piece goes on which page |
| [fonts-and-pages.js](fonts-and-pages.js) | Ready font files for the page and the PDF, with fixed lists of letters. Pages as windows over one long column |

## Results

All on one Windows computer, in the engines of Chrome and Safari.

| Question | Result |
|---|---|
| Do programs read the text? | 260 PDFs in three runs: 10 templates, 2 languages, 3 CVs, 2 engines, then fixed letter lists, then slanted English. pdf.js gave back every word in the right order in all of them. It has to count empty room between two texts as a space |
| What does Chrome's own PDF reader do? | It gives back the letters, but turns the order of words around in Arabic lines, and brackets too. It does the same with a PDF made by Chrome. A word with a small mark, such as والحضّانات, comes back in two parts |
| Is Chrome's "print to PDF" better? | No. On the same Arabic page all three readers broke words apart. Ours was right in two of them |
| Does the PDF look like the page? | At most 0.2% of the points differ. One exception, see below |
| Do lines break at the same places? | Yes: 2,014 texts, in the test Chrome, in a real Edge and in Safari's engine, on screens from 1 to 3 dots per pixel |
| How fast is it? | 0.03 to 0.4 seconds here with the fonts loaded. Not measured on a slow phone with this version |

**The exception:** the Windows test version of Safari's engine draws Noto Naskh Arabic at jumping heights. The PDF is right. So this font is compared in Chrome only, and somebody must look at it on a real iPhone. Added later the same day: it also lifts words that end with a small mark, such as جداً, in most Arabic fonts. Those are few on a page, so the comparison passes, but they need the same look on an iPhone.

**Not tried:** a real phone, links inside WhatsApp and Facebook, Firefox.
