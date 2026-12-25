# The design

*Second design. Approved by the owner on 24 December 2026. [The user flow](01-user-flow.md) explains the screens, and [the test model](https://claude.ai/artifact/M2c58cmWGa7CSXHR4xLfNo) shows them. The same model is a file in this folder: [test-model.html](test-model.html).*

*[The first design](first-design/02-design.md) was approved earlier the same day. Then the owner asked for something closer to FlowCV, so this one takes its place.*

## Summary

A free CV website for the owner's friends and acquaintances, for any job. It works like FlowCV: template, content, design, download. People write their own words and choose the template, the fonts and the sizes. There is no account, and every CV stays on the person's device.

This covers the test version, features 1 to 9 in [the product document](../business/02-product.md#in-the-test-version-10-to-20-people). [The technology](../business/05-what-we-need.md#the-technology) was approved on 25 December 2026.

## The main choices

**Decided by the owner on 24 December 2026:**

- It works the same way as FlowCV.
- No ready sentences and no suggestions. They confuse people, because every job is different.
- Several templates, several fonts, and a choice of text size.
- It is for friends and acquaintances, who make their CV alone.
- Good things can be added later without starting again.
- One language on a screen. Blue, and no yellow.

**Proposed by Claude, and approved with the whole design the same day:**

| # | Choice | Why |
|---|---|---|
| 1 | **Several CVs on one device.** Each one can be copied. | One person may need two versions, and people help each other. |
| 2 | **Arabic and English in one CV.** The second language is a choice. | Dates and contacts are typed once. |
| 3 | **A new template keeps the chosen font, sizes and colour.** "Back to the template" removes them. | People can try templates without losing their choices. |
| 4 | **One font for Arabic and one for English.** The name and titles can have another font. | Few fonts look good in both languages. |
| 5 | **No question about the country.** All personal details are in one list, and all are optional. | One question less, and it fits every country. |
| 6 | **The person decides the order** of sections and jobs. Nothing is sorted by itself. | A doctor may want certificates first. |
| 7 | **A4 paper and digits 0 to 9 only.** | Fewer choices. The same as in the first design. |

## Goals

1. A person who used to ask the owner for a CV makes it alone, in one sitting, on a phone or a computer.
2. The CV looks the way the person wants.
3. The CV belongs to the person and stays with them.

**Not in the test version:** Translate or any other AI, accounts, cover letters, reading an old CV, Word files. See [what comes later](../business/02-product.md#later-if-users-ask-for-it).

**It has failed if one of these happens, even when every button works:**

- People still ask the owner to make their CV.
- A job website reads the text of the PDF in the wrong order.
- A person loses a CV, and we did not warn them.
- The PDF does not look like the page on the screen.
- A new template or section needs changes in many places.
- The download brings a surprise: a price, a mark on the page, or a sign-up.

## Limits

- One person builds it, with Claude. So: little code, no accounts, no database.
- It costs almost nothing. The test version is only files on a simple host, with no server program.
- Everything happens on the person's device, also making the PDF.
- It works on phones from 360 pixels wide, and on slow internet.
- Arabic and English are equal. No screen is made in English first and turned around later.

## The ways we looked at

| Way | Good | Bad |
|---|---|---|
| A. One question at a time, with ready sentences (the first design) | Helps a person who does not know what to write | The sentences fit only the jobs we know, and confuse everybody else |
| **B. Like FlowCV: sections as cards, the page beside them** (the owner's choice) | Fits any job. The person controls the whole look | The person must know what to write. More choices on a screen |
| C. Send people to FlowCV | Nothing to build | The menus we saw were in English, and [the free plan](https://flowcv.com/pricing) has 1 CV |

## What can grow

Templates, sections, fonts, colours and personal details are lists. A new one is one new line in its list, with a name in both languages. No screen changes.

A template is not a drawing of its own. It is a set of values for the same choices the person has in Design. So a new template works at once with every font, every size and both languages.

A program must check every line of these lists: the names in both languages, the fonts, the colours and the limits.

## Templates

| Template | What is special |
|---|---|
| Clear (واضح) | One column, a line under each title |
| Colour column (عمود ملوّن) | A dark side column with the photo, contacts, skills and languages |
| Classic (كلاسيكي) | Everything centred at the top, black, book letters |
| Top band (شريط علوي) | The name on a band of colour |
| Soft column (عمود هادئ) | A light side column |
| Side titles (عناوين جانبية) | Section titles in the margin |
| Dates first (تواريخ جانبية) | Dates in a column of their own |
| Two columns (عمودان) | Two columns without colour |
| Compact (مضغوط) | Small letters and small margins, for long CVs |
| Simple (بسيط) | No lines and no icons |

The exact values are in the list `TPLS` in [the model file](test-model.html). All templates are our own. We do not copy FlowCV's templates, texts, logo or name.

## Fonts and sizes

- **Arabic, 12:** IBM Plex Sans Arabic, Cairo, Tajawal, Almarai, Noto Kufi Arabic, Readex Pro, Alexandria, Vazirmatn, El Messiri, Noto Naskh Arabic, Amiri, Markazi Text.
- **English, 12:** IBM Plex Sans, Source Sans, Lato, Open Sans, Roboto, Montserrat, Carlito, Arimo, Tinos, Lora, EB Garamond, Merriweather.

All 24 have the same free licence, the SIL Open Font License ([Google Fonts](https://github.com/google/fonts/tree/main/ofl)). Carlito, Arimo and Tinos take the same space as Calibri, Arial and Times New Roman, so the list says "like Calibri".

Some fonts look smaller than others at the same size. We draw each one a little bigger or smaller, so size 10 looks the same in all of them. The numbers are in the list `FONTS`.

| Setting | From | To | Step |
|---|---|---|---|
| Text size | 8 points | 13 points | 0.5 |
| Title size | Same as the text | 9 points more | 1 |
| Name size | 4 points more than the text | 24 points more | 1 |
| Line spacing | 1.2 | 2 | 0.1 |
| Space between sections | 6 points | 30 points | 2 |
| Side margins | 8 mm | 30 mm | 2 |
| Top and bottom margins | 6 mm | 28 mm | 2 |

## Colour, titles and layout

- **10 colours:** black, grey, navy, blue, teal, green, purple, burgundy, red, brown. No yellow. Each one is strong enough for text on white, and for white text on it.
- **7 title styles:** line below, line above, short line, background, centred, no line, in the margin. The last one needs one column.
- **Layout:** one or two columns, place and colour of the side column, top of the page, place of the dates, form of the dates (Mar 2024, 03/2024 or 2024), skills and languages (in a line, a list or boxes), photo (round, square or none), icons.

In two columns, any section can move to the side column. Skills, Languages and Interests start there.

## The page and the PDF

1. The preview and the PDF are the same, line by line and page by page.
2. The text in the PDF is real text, in this order: name, job title, contacts, main column, side column. Email and links can be tapped.
3. A section title or a job title never stays alone at the bottom of a page. The last two bullets of a job stay together.
4. If the CV is longer than one page, the next page starts by itself. We never make the text smaller by ourselves.
5. Empty and hidden parts do not show. Nothing on the page says who made it.
6. File names use English letters when we know the English name: `Mariam-Hassan-CV-Arabic.pdf` and `Mariam-Hassan-CV-English.pdf`. These are the safest for upload forms.
7. Long words and links wrap. Nothing on the page is cut.

## What the CV file holds

| Part | Kept once | Kept in each language |
|---|---|---|
| Personal details | Photo, email, phone, links, date of birth, licence number | Name, job title, city, nationality and other words |
| Section | Kind, place in the order, column, hidden or not, levels on or off | Its name, if the person changed it. The text of Profile |
| Entry, such as a job | Dates, link, level, hidden or not, phone and email of a reference | Title, second line, city, details |
| Design | Template, and only the settings the person changed | Fonts |

The file also has a version number. A newer website must open older files.

## Exact rules

1. **A changed text.** When a text changes in one language, and the same part is written in the other, the other one gets a mark. The mark is on the whole part, for example one job. It goes away when the person says "Yes, it is right", or changes that text. Dates, links and contacts never make a mark.
2. **A missing part** is a part with words in the other language and none in this one. Hidden parts do not count.
3. **A skill in English letters** on the Arabic screen goes into the English CV too, until the person writes another word there. A word typed on the English screen does not go into the Arabic CV. These copied words alone do not make a second CV.
4. **Undo** goes back up to 80 steps, for words, design and deleted parts. Typing in one field is one step. It works as long as this CV is open.
5. **An entry left empty** goes away when its form closes.
6. **Details** can have bold text and bullets, and slanted text in English. Pasted text loses every other style.
7. **Levels** (such as "Very good") show for languages from the start. For skills the person turns them on.
8. **A new template** keeps the font, sizes, spacing, margins, colour, form of the dates and the photo choice. Everything else comes from the template.

## Added after the approval

Small rules that were missing. Claude wrote them while checking this document against the model. The model does all of them except numbers 5 and 10.

1. **Photo.** It is cut to a square, a little above the middle because the face is there, and made 480 pixels wide. The rest of the picture is not kept.
2. **Dates.** The month is a choice. With only a year, the page shows the year.
3. **Download.** With one language there is one button and nothing to choose. With two, the person ticks one or both, and each language is a file of its own.
4. **A deleted CV** can come back with Undo as long as the list of CVs is open. The message does not go away by itself.
5. **No English name.** Then the files are `CV-Arabic.pdf` and `CV-English.pdf`.
6. **Phone or computer.** From 900 pixels wide, the form stands beside the page. Below that, it is the phone layout.
7. **When a changed text makes a mark.** Only when words that were already there are different now. The first words in a language make no mark, and bold or bullets do not either. Changing a text because of its mark makes no new mark on the other language.
8. **Skills, languages and interests** have one mark for the whole list. A word that both languages share, such as AutoCAD, makes none.
9. **A section of one's own without a name in this language** has no title on the page, and it counts as not written.
10. **An opened file** goes straight to the editor. A file with a template that we do not have opens in Clear.
11. **A photo that cannot be opened** says so: "This photo cannot be opened. Choose a JPG or PNG." (لا يمكن فتح هذه الصورة. من الأفضل اختيار صورة JPG أو PNG.)

## Saving

- Every change is saved at once, on the device. The website also remembers its language. We ask the browser to [keep it for good](https://web.dev/articles/persistent-storage), where the browser allows that.
- "Save a file to edit later" holds one CV with both languages, the photo and the design. Opening it adds a CV to the list. It never replaces another one.
- The Download screen always offers this file, because Safari can delete the CVs after 7 days of use without a visit to our website ([WebKit](https://webkit.org/tracking-prevention/)). In Safari, on a phone or a Mac, it says so.
- We do not tell people to add the website to the home screen. That copy keeps its own data, apart from Safari (same source), so the CVs would seem lost.
- If the website is open twice, the newest change wins.
- A deleted CV can come back with Undo as long as the list of CVs is open. After that nothing of it stays on the device.

## Decided, but not in the model

| Case | What happens |
|---|---|
| The website opens | In the language of the phone or computer. The model starts in Arabic. |
| The phone's keyboard is open | The field and its label always stay in view. |
| The Download screen in Safari | "Safari can delete your CV if you do not open this website for 7 days. Keep the file." (قد يحذف Safari السيرة إذا مرت 7 أيام دون فتح الموقع. من الأفضل حفظ الملف.) |
| The PDF is being made | The button says "Making your file" (جارٍ تجهيز الملف) and cannot be pressed twice. |
| The PDF failed | "The file was not made" (لم يكتمل تجهيز الملف), with the button "Try again" (إعادة المحاولة). |
| The list of fonts | Each name shows in its own font. We load only the letters of these names, and the full font only after it is chosen. |

## Colours, letters and sizes of the screens

| Use | Value |
|---|---|
| Behind the cards, and the open part on the page | `#9FD2FF` |
| Main button and text | `#10264A`. Under the mouse: `#28426E` |
| Around the page | `#E1E3E4` |
| Small text | `#565C68` |
| Something is missing or changed | `#FF9E87`, always with words |
| Delete | `#A3190F` |
| Letters | IBM Plex Sans Arabic, 16 pixels for text and fields. Notes 13 or more |
| Titles | Markazi Text |
| Buttons and fields | 44 pixels high or more |
| Movement | Only the page that moves to the open part. None if the device asks for less movement |

## Easy for everyone, and fast

- [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/), the common standard for accessible websites. We checked the contrast of every text in the model, also in all 10 templates with all 10 colours. All pass 4.5 to 1.
- Every step works with a keyboard and with a screen reader, and with text at double size. A card moves with the arrow keys or with "Up" and "Down", not only by dragging.
- [Fast enough](https://web.dev/articles/vitals) on a normal phone: the first screen in 2.5 seconds, an answer to a tap in 0.2 seconds, and nothing jumps.
- A PDF is ready within 5 seconds on a normal phone. This is our own target.
- It works in Chrome, Safari, Samsung Internet, Edge and Firefox, in versions from the last 3 years.

The model was tested only with a program in Chrome. It has not been tested on a real phone, with a screen reader, or with text at double size. The test version must be.

## What the technology must do

This list has no product names, so that it can judge any technology. [The one we use](../business/05-what-we-need.md#the-technology) must pass it.

1. Make the PDF on the device. Arabic letters join, both languages can stand in one line, and copied text has the right order.
2. Show the same lines and page breaks on the screen and in the PDF, with all 24 fonts.
3. Use a second font when a letter is missing in the first. No empty boxes.
4. Turn whole pages from left-to-right to right-to-left.
5. Keep working without internet once the website is open, also for the PDF.
6. Load nothing from other companies: no fonts, scripts or counters. The test version counts nothing.
7. Let a program test it: open the website, fill in a CV, download, and read the PDF.

If no tool makes a good Arabic PDF on the device, stop and ask the owner. The other way is a server that makes the file and keeps nothing. It costs money and changes our promise.

**The builder decides the rest:** how the data is stored, how the page is drawn, the names in the code, and the order of the work.

## Before any code

- [x] The owner approves this document (24 December 2026).
- [x] The owner chooses the technology (25 December 2026).
- [ ] A person who reads both languages checks every text. Nobody has done this yet.
- [ ] 5 friends try the model ([the guide](03-test-with-people.md)). Fix what stops them.
- [ ] A small trial shows that an Arabic PDF works on Android and iPhone.
- [ ] The same trial opens the website from a link inside WhatsApp, Facebook and other apps. If saving or downloading does not work there, the first screen must say "Open in Safari or Chrome" before the person types anything.

## The test version is done when

It passes the list in [the product document](../business/02-product.md#in-the-test-version-10-to-20-people), and these:

1. A person with one language gets a PDF and never sees a word about the other language, except the switch.
2. A CV made in Arabic first and one made in English first end with the same dates and contacts in both PDFs.
3. Every template works with every font, in both languages, and a program reads the PDF text in the right order.
4. The page breaks in the PDF match the preview, for a CV with 24 jobs too.
5. A change of template and Undo give back exactly the same CV.
6. After closing the browser, all CVs are still there.
7. A saved file from a phone opens on a computer and gives the same PDF.
8. Every screen works at 360, 390, 768, 1024, 1280 and 1440 pixels, and on a phone held sideways, with no sideways scrolling.
9. No screen holds both languages, except the name of the other one on the switch.
10. One new line in the list of templates gives a new template, and no other file changes.
