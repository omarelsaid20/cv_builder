# First design

*This is the first design. It is kept to look back at. [The new design](../02-design.md) takes its place, because the owner asked for something closer to FlowCV. The test model now shows the new one. The canvas still shows this one.*

*Approved by the owner on 24 December 2026. Four small rules were [added later that day](#added-after-the-approval). It goes with [the user flow](01-user-flow.md), which explains every screen, and [the canvas](https://claude.ai/artifact/4uZNtG6QiVaRaLYsNW5kZF), which shows them and has a model to try.*

## Summary

A free website that makes one CV in two languages. A person answers short questions in their own language and sees the CV page fill up. Then the website asks only for the words that are missing in the other language. They leave with two clean PDFs and a backup file. No account, no payment, and we never hold a CV.

This document covers the test version, features 1 to 9 in [the product document](../../business/02-product.md#in-the-test-version-10-to-20-people). The owner chooses the technology.

## The main choices

The owner decided the look, one language on a screen, no yellow, and the blue. The owner approved the points below together with this document.

| # | Choice | Why |
|---|---|---|
| 1 | **One language first, then the other.** The second round asks only for missing words. In our example that is 5 short questions. | The person can use the first CV at once. Answering everything twice is tiring. |
| 2 | **One CV on each device.** To help a second person, save a backup file and start again. | Much simpler to build and to understand. |
| 3 | **Personal details follow the country.** Egypt shows more of them than Saudi Arabia. All are optional. | Habits differ. The guides we found do not agree, so we ask people who hire. |
| 4 | **A marked line never stops the download.** | It is the person's CV. |
| 5 | **Newest job first**, by its dates. No other order. | It is the usual order, and one thing less to do. |
| 6 | **Digits 0 to 9 in both languages.** ٠ to ٩ is not a setting yet. | One thing less to choose. |
| 7 | **Paper size A4 only.** | It is the normal size in the first countries. |
| 8 | **We build our own small product.** | See [the three ways](../../business/05-what-we-need.md#build-new-or-reuse). |

## Goals

1. A person without a CV leaves with a good one in Arabic and in English, for free, in one sitting, on a phone.
2. The two CVs say the same thing, or we show where they do not.
3. The CV belongs to the person and stays with them.

**Not in the test version:** Translate or any other AI, accounts, more than one CV on a device, opening an old CV, Word files, cover letters, more designs. See [what comes later](../../business/02-product.md#later-if-users-ask-for-it).

**It has failed if one of these happens, even when every button works:**

- A job website reads the text of the PDF in the wrong order.
- A person loses a CV, and we did not warn them.
- The two CVs say different things, and nothing shows it.
- People need someone next to them to finish.
- The Arabic reads like a translation, or speaks only to men.
- The download brings a surprise: a price, a mark on the page, or a sign-up.

## Limits

- One person builds it, with Claude. So: little code, no accounts, no database.
- It costs almost nothing. The test version is only files on a simple host, with no server program.
- Everything happens on the person's device, also making the PDF.
- Phones come first: from 360 pixels wide, and on slow internet.
- Arabic and English are equal. No screen is made in English first and turned around later.

## The ways we looked at

| Choice | The ways | Picked | What it gives, and what it costs |
|---|---|---|---|
| The look | A. Road sign: one big sign shows what to do. B. Open page: the question and the CV on one screen. C. Two halves: every line joins an Arabic and an English piece. | **B**, by the owner | People see what each answer does to their CV. A phone has less room for the question. A hides the CV on a phone. C needs both languages on one screen. |
| The two languages | Both on every screen, or one at a time | **One at a time**, by the owner | Calm screens. But the person cannot see the other language, so a number on the switch and the My CV screen tell them what is missing. |
| Filling the second language | A. Ask each question twice. B. Let AI translate it all. C. Finish one language, then ask for the missing words. | **C**, approved | Works without AI, and one CV is ready early. Some people may stop after the first language. |
| Where the CV lives | On the device, or in an account | **On the device**, approved | Private, cheap, and few legal duties. The browser can lose it, so the backup file matters. |
| What we build on | Our own product, or the code of Reactive Resume | **Our own**, approved | The owner can choose the technology. More work for us. |

## Filling the second language

After the last question, My CV says: "Your English CV is complete. 5 questions left in Arabic." One button turns the screen to Arabic and opens the first of them. Each question shows how many are left, and has a button to see the answer in the first language.

If the person skipped a section, My CV does not say "complete". It says: "Next: the Arabic CV. 5 questions left in Arabic." The skipped section stays in the list as empty. It is asked again when no words are missing in either language.

| Carries over by itself | Asked again |
|---|---|
| Phone, email, dates, photo, personal details | Name |
| Ready sentences and ready texts | Job title and workplace, certificate and school |
| Jobs, cities and skills from our lists | Jobs, cities, skills, sentences and texts the person typed |
| Languages and levels | "Single", "Married" or a job title chosen in English, because Arabic has one word for a man and one for a woman |

It works the same way from Arabic to English.

## A line in two languages

[The user flow](01-user-flow.md#how-the-two-languages-stay-matched) shows what the person sees. These are the exact rules for a sentence the person wrote:

1. **Numbers.** We compare the numbers in the two sentences. ٤٠ and 40 are the same number. If one number differs on each side, we offer to change it. If only one side has a number, we treat it as changed words.
2. **Words.** When a finished sentence changes in one language, the other one gets a mark: "The Arabic line changed. Does this one still say the same?"
3. **A mark stays** until the person looks at that line. Changing something else does not remove it.
4. **Changed in both languages** counts as matched, if the numbers agree.
5. **"Keep it as it is"** is remembered for exactly these two sentences. If one of them changes again, we ask again.
6. **One language only.** The person can keep a line in one CV. We do not ask again.
7. **Delete** removes the line in both languages. Undo brings back both, and stays until the next step.
8. **Names, titles and places** work the same way. If one language changes, the other is asked again, with the old text still in the field.

## What the CV file holds

| Part | Kept once | Kept in each language |
|---|---|---|
| Job | Country, and the job if it is on our list | A job the person typed |
| Contact | Phone, email, photo | Name, city. A city on our list fills both |
| Personal details | Birth date, nationality, marital status, military status, residence | |
| Each work entry | Kind (job, training, volunteering, study project), start, end, "still there" | Title, place |
| Each line under it | Ready sentence: which one, and the number in its blank | Own sentence, and its mark |
| Each certificate | Year | Certificate, school |
| Skills | Skills from our list | Skills the person typed. On an Arabic screen, a word in English letters, such as Photoshop, goes to both |
| Languages | Language and level | |
| About you | Which ready text | Own text |
| Each entry in an extra section | Kind, year | Name, place |
| Design | Design, colour, text size, spacing | |

The file also remembers which questions are answered in which language, which ones were skipped, and has a version number. A newer website must open older files.

## Personal details by country

| Country | Shown at once | Behind "Add another detail" |
|---|---|---|
| Egypt | Photo, birth date, nationality, marital status, military status | |
| Saudi Arabia, UAE | Photo, nationality, residence | Birth date, marital status |
| Jordan and other countries | Photo, nationality | Birth date, marital status, residence |

All are optional, and an empty one never shows on the CV. We never ask for religion or ID numbers.

These lists come from career websites, not from official rules: [Egypt](https://africarrieres.com/egypt/en/guide/pratique/writing-cv), Saudi Arabia ([one](https://saudilifeguide.com/saudi-cv-format/), [two](https://sabbar.com/blog/personal-data-in-a-cv)), [the UAE](https://jobxdubai.com/knowledge-hub/jobs-careers/uae-cv-format-guide) and [Arab countries in general](https://www.jobseeker.com/ar/sirat-dhatia/makalet/al-malumat-al-shakhsiyya-fi-al-seera-al-dhatiyya). They do not agree with each other. We found no good guide for Jordan.

## The CV page and the PDF

One column of real text, in the font Markazi Text for both languages. The preview and the PDF are the same, line by line.

| Part | Size in points, middle setting |
|---|---|
| Page | A4, 595 by 842. Margins 40 above and below, 52 at the sides |
| Name | 36 |
| Job under the name | 19 |
| Section title | 21, with 16 of space above |
| Text | 16 in English, 17 in Arabic. Each line is 22.5 high |
| Photo | 76 by 92 |

- **Text size** has 3 steps: 1 point smaller or bigger. **Spacing** has 3 steps: 1.5 less or more for a line, 4 less or more above a section title.
- **3 designs:** Simple. Lines, with a line under each section title. Band, with the name on a band of colour.
- **5 colours:** black `#15171C`, navy `#1D3F77`, green `#0B5A4A`, burgundy `#7A1F3D`, brown `#8A3B12`.
- **Page breaks:** a section title, a job title or a date moves to the next page together with the line after it.
- **Length:** a CV with two jobs fits on one page. We never make text smaller by ourselves. On two pages we say so, and how to shorten it.
- Empty sections do not show. Nothing on the page says who made it.
- **File names** use English letters when we know the English name: `Salma-Adel-CV-Arabic.pdf` and `Salma-Adel-CV-English.pdf`. These are the safest for upload forms.

## Saving

- Every change is saved at once, on the device. The website also remembers its language and the last question. We ask the browser to [keep it for good](https://web.dev/articles/persistent-storage), where the browser allows that.
- If the website is open twice, the newest change wins.
- After each download, a backup file is the next step, because Safari can delete the CV after 7 days of use without a visit to our website ([WebKit](https://webkit.org/tracking-prevention/)).
- We do not tell people to add the website to the home screen. That copy keeps its own data, apart from Safari (same source), so the CV would seem lost.
- The backup file holds the whole CV and the photo, and opens on any device. Opening it over another CV asks first. A wrong file changes nothing.
- "Delete everything" removes the CV from the device. It offers a backup first.

## Decided, but not drawn

| Case | What happens |
|---|---|
| Fields | They start empty. In the model they hold an example, so people can try it without typing. |
| Our lists | The model has a few examples. The product needs 10 first jobs with about 12 sentences and 10 skills each, ready texts for "About you", all nationalities, the main cities of the Arab countries, and about 20 languages. |
| Country | Guessed from the phone's settings, without asking a server. The person can change it. |
| The phone's keyboard is open | The CV page gets shorter first. The field and its label always stay in view. |
| The phone is held sideways | The question sits beside the page, as on a computer. |
| The phone's own Back button | Does the same as our Back. |
| Enter, or Go on the phone's keyboard | Goes to the next field, then does the same as Continue. |
| Typing a job, city or skill | Up to 3 matches from our lists show under the field. If the typed words are on a list, both languages are filled. |
| Job titles in Arabic | Our list has a form for a man and one for a woman (موظف مبيعات، موظفة مبيعات). The person picks one. A job title chosen in English is asked again in Arabic. |
| A job we do not know | Ready sentences that fit any job. |
| The person changes the job later | Only the examples change. Nothing on the CV is removed. |
| A photo | Cut to the shape of the box, around the middle, and made smaller. A wrong file says "This file is not a photo" (هذا الملف ليس صورة). |
| The PDF is being made | The button says "Making your file" (جارٍ تجهيز الملف) and cannot be pressed twice. |
| The PDF failed | "The file was not made" (لم يكتمل تجهيز الملف), with the button "Try again" (إعادة المحاولة). |
| Long texts | They wrap. Nothing is cut or hidden. |

## Colours, letters and sizes

| Use | Value |
|---|---|
| Question box and marked line | `#9FD2FF` |
| Main button, and text in the box | `#10264A`. Under the mouse: `#28426E` |
| CV page | White, text `#15171C`, small text `#565C68`, empty headings `#656C79` |
| Around the page | `#E1E3E4` |
| Needs a look | `#FF9E87`, always with words, never only the colour |
| Delete | `#A3190F` |
| Letters in the app | IBM Plex Sans Arabic, 16 pixels or more. Notes and field labels 15 |
| Titles and the CV page | Markazi Text |
| Buttons and fields | 44 pixels high or more. Main button 56 |
| Corners | 4 to 6 pixels |
| Movement | Only the marker, and the page that moves to it, 0.3 seconds. None if the device asks for less movement |

Both fonts are free to use in a product and in a PDF ([IBM Plex Sans Arabic](https://github.com/google/fonts/tree/main/ofl/ibmplexsansarabic), [Markazi Text](https://github.com/google/fonts/tree/main/ofl/markazitext)).

## Easy for everyone, and fast

- [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/), the common standard for accessible websites. In the model, the weakest text has a contrast of 4.9 to 1. The standard asks for 4.5.
- Every step works with a keyboard and with a screen reader, and with text at double size.
- [Fast enough](https://web.dev/articles/vitals) on a normal phone: the first screen in 2.5 seconds, an answer to a tap in 0.2 seconds, and nothing jumps.
- A PDF is ready within 5 seconds on a normal phone. This is our own target.
- It works in Chrome, Safari, Samsung Internet, Edge and Firefox, in versions from the last 3 years.

The model has not been tested on a real phone, with a screen reader, or with text at double size. The test version must be.

## What the technology must do

No product names here. The owner chooses.

1. Make the PDF on the device. Arabic letters join, both languages can stand in one line, and copied text has the right order.
2. Show the same lines and page breaks on the screen and in the PDF.
3. Use a second font when a letter is missing in the first. No empty boxes.
4. Turn whole pages from left-to-right to right-to-left.
5. Keep working without internet once the page is open, also for the PDF.
6. Load nothing from other companies: no fonts, scripts or counters. The test version counts nothing.
7. Give each language its own address, so Google can show the right one.
8. Let a program test it: open the site, answer, download, and read the PDF.

If no tool makes a good Arabic PDF on the device, stop and ask the owner. The other way is a server that makes the file and keeps nothing. It costs money and changes our promise.

**The builder decides the rest:** how the data is stored, how the page is drawn, the icons, the names in the code, and the order of the work.

## Before any code

- [x] The owner approves this document. Done on 24 December 2026.
- [ ] 10 job seekers try the model ([the guide](../03-test-with-people.md)). Fix what stops them.
- [ ] A person who reads both languages checks every text. Nobody has done this yet.
- [ ] The owner chooses the technology.
- [ ] A small trial shows that an Arabic PDF works on Android and iPhone.
- [ ] The same trial opens the website from a link inside Facebook and other apps. If saving or downloading does not work there, the first screen must say "Open in Safari or Chrome" before the person types anything.

## Added after the approval

We tried the model with empty fields and found four gaps. These rules fill them. The owner can change any of them.

1. A skipped section waits until no words are missing in either language. Before, it hid the way to the other language.
2. A skill typed on an English screen is asked again in Arabic. Before, the English word went into the Arabic CV.
3. A job title chosen in English is asked again in Arabic, because Arabic has a form for a man and one for a woman.
4. Enter goes to the next field, then does the same as Continue.

Rule 3 works only in [the test model](https://claude.ai/artifact/M2c58cmWGa7CSXHR4xLfNo). The others work in both models.

## The test version is done when

It passes the list in [the product document](../../business/02-product.md#in-the-test-version-10-to-20-people), and these:

1. A person who skips everything except the name still gets a PDF.
2. A CV made in Arabic first and one made in English first end with the same facts in both PDFs.
3. Each kind of mark appears, can be solved, and stays solved: missing, different number, changed words, one language only.
4. After both CVs are finished, a new date changes both, and a new name is asked again in the other language.
5. Delete and Undo give back exactly the same CV.
6. After closing the browser, the person returns to the same place.
7. A backup from a phone opens on a computer and gives the same PDF.
8. A program reads every design in both languages in the right order, and the page breaks match the preview.
9. Every screen works at 360, 390, 768, 1024, 1280 and 1440 pixels, with no sideways scrolling.
10. No screen holds both languages, except the name of the other one on the switch.

## Open questions for the owner

The four questions in [the overview](../../business/README.md#open-questions-for-the-owner) are still open: first country, monthly limit, open source, product name. They do not stop the design. The first country decides which jobs and details we check first. "CV Builder" (منشئ السيرة) is a stand-in name, kept in one place in the code.
