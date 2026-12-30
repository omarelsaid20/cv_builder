# Decisions made while building

*Written on 30 December 2026.* The plan left these points open, or something had to differ from it. Claude decided them. Say so if you want one of them another way.

## What people notice

| Decision | What it means for them |
|---|---|
| The first change of an example makes a copy | The first Undo gives the words of the example back. The copy stays in the list and can be deleted |
| Empty lines in a text are left out of the CV | No extra gap between two paragraphs |
| Text pasted into a list gets one bullet for each line | Also when the text had no bullets |
| A word in English letters, written on the Arabic screen, goes into the English CV too | "AutoCAD" is typed once. The English word stays when the Arabic one changes to Arabic letters |
| Hidden sections do not count as "written" | If all English words are hidden, the Download window has no tick for English |
| Both PDFs come from one button, 0.4 seconds apart | A phone may ask first, or keep only one file. Then tick one language at a time. The phone trial tells us if we need two buttons |
| Closing the Download window does not stop the PDF | The file can come a moment later |
| Without internet, a phone that never loaded the PDF part says only "The file was not made" | It does not say that internet is needed once |
| A template can show with the spare font without internet | The PDF then says that the font needs the internet |
| The small pictures of templates show your own font, sizes and colour | They look more alike |
| A phone held sideways shows the page beside the choices | Otherwise nothing of the choices fits |
| A new version of the website comes only when no window is in use | Somebody who never closes a busy second window stays on the old version |
| A wrong date, level or photo in a saved file is left out, and the rest opens | Nothing says that the photo is gone |
| After opening a CV the fonts of both languages are kept on the device | Up to about 130 kB more. Then the PDF works without internet |
| After 40 steps the Back button of the phone skips some | The way to "Your CVs" always works |

## Not perfect, and left for later

- **Two windows:** a CV is deleted in one and changed in the other. Undo then brings back the older words.
- **A newer file:** a file from a later version of the website will say "not a saved CV".
- **A damaged photo** inside a saved file stops the PDF, and the message does not say why.
- **An entry with only a date or a link** does not show on the page, and nothing says so.
- **A photo** chosen a moment before another CV is opened could land in the other one.
- **"Making your file"** may not end if drawing the page fails.
- **A private window** says that CVs are saved, but they are gone after closing it.
- **An emoji in an Arabic line** looks right, but Chrome's PDF reader copies it as another sign.
- **Copied text:** "(شركة النيل)" in an English PDF gets one more space beside the brackets.
- **The font Plex:** beside Arabic words Chrome draws its digits a little lower than the PDF. One sees it only in very large text.
- **iPhones without an update since spring 2023** (before iOS 16.4) cannot make the PDF.

## Inside the program

These change nothing for people.

- **Tests:** the pictures of page and PDF are made in double size and then halved. Since the review, each spot as big as a letter is compared too. The speed test runs after all others, one by one. The test version of Safari on Windows is left out where it draws something that a real one may not.
- **Files that the plan did not name:** `src/page/links.ts`, `src/page/Safe.tsx`, `src/pdf/load.ts`, `src/cv/change.ts` and `tests/help/cuts.ts`.
- **Saving:** a write that fails is tried once more, because iPhones cut the connection while a page sleeps.
- **Licences:** two small parts (`brotli` and `dfa`) come without a licence file. `licences.txt` holds the usual MIT words with the names of their authors. Before a public launch somebody should compare them.
- **Git:** the documents were the first commit on `main`, and the program is on `test-version`.
