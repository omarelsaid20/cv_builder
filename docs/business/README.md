# CV Builder: business overview

*Draft 2, 25 December 2026. "CV Builder" is a working name.*

## In one sentence

A free website where people make a CV for any job, in Arabic, in English or in both, choose how it looks, and download it as a clean PDF. It starts with the owner's friends and acquaintances.

## Our promise

- **Any job.** People write their own words, and choose the template, the fonts and the sizes.
- **One CV, two languages.** Type dates and contacts once. When you change one language, the other shows you what to check.
- **Free means free.** No watermark, no download limit, no trial, no bank card.
- **Your CV stays with you.** It is saved on your own device. No account needed.

## The business on one page

| Part | Our answer |
|---|---|
| Problem | People ask the owner to make their CVs. They could do it alone with an easy tool in their own language. Many "free" tools ask for money at download. |
| First users | Friends and acquaintances of the owner, with any job. Later, anyone who needs an Arabic or English CV. |
| Solution | It works like FlowCV: pick a template, fill in the sections, choose fonts and sizes, download the PDF. Works well on a phone. |
| Why us | The whole website is in Arabic or in English, one CV can have both languages, and all of it is free without an account. None of the tools we checked says it gives all of this together. |
| How people find us | The owner sends the link. Later: Google search, universities, job groups, and people telling friends. |
| Costs | Almost zero. If we add AI translation later, it has a monthly limit. |
| Income | None needed. Sponsors and free hosting credits can help later. |
| Main number | Friends who finish their CV alone. After a public launch: finished CVs downloaded each month. |

## Main warning

This field is busy. More than 20 tools already support Arabic, and several are free. FlowCV itself is free for 1 CV. Our lead is small, so 5 friends try our model and FlowCV before we build much. See [Market and competitors](01-market.md).

## Decisions

| Topic | Decision | Status |
|---|---|---|
| Goal | A free tool to help people | Decided by the owner |
| First users | Friends and acquaintances, with any job. In Arabic and English | Decided by the owner, 24 December 2026 |
| Who builds it | The owner, with Claude | Decided by the owner |
| How it works | Like FlowCV | Decided by the owner, 24 December 2026 |
| Suggestions | None. No ready sentences, because every job is different | Decided by the owner, 24 December 2026 |
| Look of the CV | Several templates and fonts, and a choice of text size | Decided by the owner, 24 December 2026 |
| Growing | New templates, sections and fonts must be easy to add | Decided by the owner, 24 December 2026 |
| Languages on the screen | One language on a screen, never both | Decided by the owner, 24 December 2026 |
| Colour of the website | Blue, and no yellow | Decided by the owner, 24 December 2026 |
| Technology (stack) | React, TypeScript and Vite for the website. PDFKit for the PDF. CVs in the browser's own store. Cloudflare Pages as the host ([why](05-what-we-need.md#the-technology)) | Proposed by Claude, approved by the owner, 25 December 2026 |
| Where CVs are saved | On the user's device, no accounts in version 1 | Approved with the first design, 24 December 2026 |
| New code or existing code | Build our own small product ([the three ways](05-what-we-need.md#build-new-or-reuse)) | Approved with the first design, 24 December 2026 |
| Number of CVs | Several on one device | Approved with [the second design](../ui-ux/02-design.md#the-main-choices), 24 December 2026 |
| Second language | A choice, in the same CV. The website shows what is missing | Approved with the second design, 24 December 2026 |

## Documents

1. [Market and competitors](01-market.md)
2. [Users and first version](02-product.md)
3. [Money and growth](03-money-and-growth.md)
4. [Privacy, legal and risks](04-privacy-legal-risks.md)
5. [What we need and the plan](05-what-we-need.md)

UI/UX:

1. [User flow and screen rules](../ui-ux/01-user-flow.md)
2. [The design](../ui-ux/02-design.md)
3. [Test with friends](../ui-ux/03-test-with-people.md)
4. [Trial on real phones](../ui-ux/04-phone-trial.md)
5. [The check of the test version](../ui-ux/05-check.md)
6. [Decisions made while building](../ui-ux/06-decisions.md)
6. [Test model](https://claude.ai/artifact/M2c58cmWGa7CSXHR4xLfNo) (private until the owner shares it), also [as a file](../ui-ux/test-model.html)
7. [The first design](../ui-ux/first-design/02-design.md) and [its screens](https://claude.ai/artifact/4uZNtG6QiVaRaLYsNW5kZF), to look back at

Building:

1. [The build plan](../superpowers/plans/2026-12-25-cv-builder-test-version.md)
2. [The PDF trial](../superpowers/plans/2026-12-25-pdf-trial/README.md), kept for the builder

## Open questions for the owner

What is the product name?

Only before a public launch: which country comes first, how much you can pay each month if we add AI translation (we assume $20), and whether the code is open for everyone to read and reuse.

## Next step

The test version is built, on this computer only. [What was checked, and what was not](../ui-ux/05-check.md).

1. **The owner tries it** on an Android phone and an iPhone. [The list](../ui-ux/04-phone-trial.md) has the steps.
2. **Somebody who reads both languages checks every text.**
3. **The owner chooses the name** and [puts the website online](../../README.md#put-it-online).
4. **5 friends make a real CV.** [The guide](../ui-ux/03-test-with-people.md) has the steps, the questions and a table to fill in.
