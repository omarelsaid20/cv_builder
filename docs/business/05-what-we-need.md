# What we need and the plan

## The parts to build

| Part | What it does | When |
|---|---|---|
| Website and editor | The list of CVs, the sections, the forms, the live page, and both interface languages | Test version |
| CV file | One file for each CV. It holds the facts once and the texts in two languages | Test version |
| Templates and design choices | 10 templates, 24 fonts, sizes, colours and layout, in both reading directions. All are lists that can grow | Test version |
| PDF maker | Turns the CV into a clean PDF on the user's device | Test version |
| Saving | Keeps the CVs on the device, plus a file to edit a CV later | Test version |
| Texts | Names of fields and buttons in both languages, and 2 example CVs | Test version |
| Translate service | A small server program that hides the AI key and applies the limits | Later, if people ask for it |
| Counting and error reports | Numbers only, no personal data | Public launch |
| Legal pages | Privacy, terms, contact | Public launch |

**Not needed in version 1:** accounts, database, payments, emails, admin pages. This keeps the project possible for one person.

## Build new or reuse

| Way | Good | Bad |
|---|---|---|
| **A. Build our own small product** (chosen) | The owner chooses the technology. Small code. No accounts, so low cost and fewer legal duties. | We must build the editor, templates and PDF ourselves. |
| **B. Start from Reactive Resume's code** | The MIT licence allows it. It already has an editor, 18 templates and Arabic. | The technology is already chosen (React, TypeScript, PostgreSQL). It is large, and built around accounts and a database. |
| **C. Add our idea to Reactive Resume** | The fastest way to help many people. No hosting cost. | It is not our own product, and its team must agree. |

The owner chose A on 24 December 2026, together with the first design, and it fits the new one too. It lets the owner choose the technology, and no accounts means less cost and risk. C is our backup if A does not work, because it is the fastest way to help many people.

## Technology choices for phase 3

These points matter most for this product.

| Choice | What it must do |
|---|---|
| Website framework | Handle right-to-left pages well, and load fast on phones |
| PDF maker | Write Arabic and English correctly, and run on the user's device |
| Hosting | Cheap or free, with a spending limit |
| Fonts | 24 fonts kept on our own website, loaded only when used, and the same in the page and the PDF |
| AI service (later) | Good Arabic, low price, no training on user text, spending limit |

The PDF maker is the hardest choice. Four options:

| Option | Runs on the user's device | Arabic | Note |
|---|---|---|---|
| [PDFKit](https://github.com/foliojs/pdfkit) with a small writer of our own | Yes, tried | Tried, see below | Copies the page as the browser drew it. 0.24 MB to load |
| [react-pdf](https://github.com/diegomura/react-pdf) | Yes | Handles mixed Arabic and English text | Designs are built with its own parts, not normal web pages |
| [Typst](https://typst.app/docs/reference/text/text/) | Possible, not tried | Has a right-to-left setting | Makes accessible PDFs by default. [About 8 MB](https://myriad-dreamin.github.io/typst.ts/cookery/get-started.html) to load, too much for a slow phone |
| [A Chromium browser on a server](https://playwright.dev/docs/api/class-page) | No | Uses normal web pages | The CV leaves the device, and the server costs money |

### The technology

The owner asked Claude for a proposal, and approved it on 25 December 2026.

| Part | Choice | Why |
|---|---|---|
| Website | [React](https://react.dev) with [TypeScript](https://www.typescriptlang.org), built with [Vite](https://vite.dev/guide/build) | The test model is already made with React, so much of it moves over. TypeScript finds many mistakes before people meet them. The result is only files. |
| PDF | PDFKit with a small writer of our own | See the trial below |
| Saving | The store that every browser has (IndexedDB) | No database and no account. It has room for photos. |
| Hosting | [Cloudflare Pages](https://developers.cloudflare.com/pages/functions/pricing/) | Free and without a limit on visits, for a website that is only files |
| Tests | [Playwright](https://playwright.dev) | It opens the website like a person, in Chrome and in Safari's engine, and downloads the PDF |

All of them are free, and nothing needs a server.

### The PDF trial, first half

On 24 and 25 December 2026 we made PDFs from the page of the test model, inside the browser: 10 templates in both languages, in the engines of Chrome and Safari, on a Windows computer.

- **The look:** the PDF has the same lines and page breaks as the screen, also for a CV with 24 jobs. At most 0.2% of the points differ.
- **The text:** in 260 PDFs one reader (pdf.js) gave back every word in the right order, in both languages. Chrome's own reader gives back the letters, but turns the order of words around in Arabic lines. It does the same with a PDF that Chrome makes.
- **The page breaks:** the test model lets the browser make them, and 67 of 200 test CVs broke at different places in the two engines. With breaks made by our own code, all 200 were the same.
- **The speed:** 0.03 to 0.4 seconds on this computer, with the fonts loaded. Not measured yet on a slow phone.

[The code and the results](../superpowers/plans/2026-12-25-pdf-trial/README.md) are kept.

How our writer works, for the builder:

1. It asks the browser where each piece of text stands, and writes the same piece at the same place. It knows nothing about templates, so a new template needs no change here.
2. Each code in the PDF stands for one letter and has the width of that letter. Joined letters such as لا become one drawing and one empty code. Loose dots and marks are drawn as shapes. Without this, some readers mix up Arabic letters. Chrome's own "print to PDF" has the same fault.
3. Brackets in Arabic lines are drawn mirrored, but keep their own code.
4. The page and the PDF use the same ready font files, without a change. A font has one file for Arabic letters and one for Latin letters. Fixed lists say which letter comes from which file.
5. The browser's own list points and lines have no place that can be read, so the page must draw them itself.
6. The website makes the page breaks with its own code, not with the browser's columns. It measures every piece, and a page may take 2 pixels more than its room. Without this, a file saved on a phone can give another PDF on a computer.

**The second half of this trial** is task 7 of [the build plan](../superpowers/plans/2026-12-25-cv-builder-test-version.md). Open the PDFs on a real Android phone and an iPhone, copy the text out, and check the order. Also open the website from a link inside Facebook and other apps, and check that saving and downloading work there. If PDFKit fails there, try react-pdf and Typst.

## Skills for Claude

A skill is a set of instructions that helps Claude do one job better. These 12 are now in this project's `.claude/skills` folder.

| Phase | Skills | Made by |
|---|---|---|
| Business | `create-prd`, `user-personas`, `user-stories`, `outcome-roadmap`, `north-star-metric`, `privacy-policy` | [phuryn/pm-skills](https://github.com/phuryn/pm-skills) |
| UI/UX | `frontend-design` | [Anthropic](https://github.com/anthropics/skills) |
| UI/UX | `accessibility` | [Addy Osmani](https://github.com/addyosmani/web-quality-skills) |
| Launch | `product-marketing`, `launch`, `programmatic-seo`, `copywriting` | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) |

We left out two kinds on purpose:

- The pricing and paywall skills, because the product is free.
- `resume-ats-optimizer`, a popular CV skill. It repeats the "75% of CVs are rejected by software" claim, which has no clear source.

## What the owner needs to prepare

- [ ] 10 friends or acquaintances with different jobs who agree to a 30-minute test ([the guide](../ui-ux/03-test-with-people.md))
- [ ] One person who reads Arabic and English well, to check the texts of the website
- [ ] A name, and a domain if you want your own address
- [ ] A free Cloudflare account, to put the website online
- [ ] Later: an account for the code (for example GitHub). Until then the code is only on this computer
- [ ] Only before a public launch: a lawyer for one short check

## The plan

We move to the next phase when the result is true, not on a date.

| Phase | Result we want | Move on when |
|---|---|---|
| **1. Business** | We agree on who, what and why | The owner approves these documents |
| **2. UI/UX** | People understand the design before we build it | The owner approves the second design (done on 24 December 2026), and 8 of 10 friends finish a CV. The owner chose to build first, so they try the real website |
| **3. Technology** | We know the hard part works | The stack is chosen (done on 25 December 2026), and the Arabic PDF trial passes on Android and iPhone |
| **4. Test version** (now) | Friends and acquaintances make real CVs alone | Features 1 to 9 work, and 8 of 10 testers finish without help |
| **5. Add good things** | It gets better with what people ask for | No end. New templates, fonts and sections come first, because they are easy to add |
| **6. Public launch** (only if the owner wants it) | Anyone can use it | The legal pages, a lawyer's check and 10 sample CV pages are ready |
