# Users and first version

## Summary

We build a free, phone-friendly website that works like FlowCV. People pick a template, write their own words, choose fonts and sizes, and download a clean PDF. One CV can be in Arabic, in English or in both. The first version is small on purpose, because one person builds it with Claude.

## Goal

**Help a person leave with a good CV, for free, in one sitting, without asking someone else to make it.**

| How we know it works | First target |
|---|---|
| Test users who finish a CV without help | 8 of 10 |
| Friends who still ask the owner to make their CV | None |
| PDFs downloaded per month, 3 months after a public launch | 1,000 |

These targets are first guesses. We correct them after the test with real users.

## Who we help first

The owner knows these people. They already ask for CVs.

### 1. The friend who asks for a CV

- **Who:** any job and any age: an engineer, a doctor, a driver, a student. Often on a phone.
- **Problem:** has no easy tool, so asks the owner to make the CV.
- **Today:** sends the details in messages, waits, and asks again for every small change.
- **With us:** opens the link, picks a template, fills it in, and changes it alone at any time.

### 2. The person who needs two languages

- **Who:** someone who applies in Arabic to some employers and in English to others.
- **Problem:** two files that slowly become different. One gets a new job or phone number, the other does not.
- **Today:** two Word files, or two separate CVs in one tool.
- **With us:** one CV with two languages. Dates and contacts are shared, and a changed text marks the other language.
- **Why not another tool:** Taqdeem links the two versions, but charges for it. Sabbar gives both languages for free, but in a phone app and with its own name on the CV. In FlowCV one CV has one language.

Parts of these two profiles are our guess. We check them in the test with 10 people.

## How it works for the user

1. Start a new CV and pick a template.
2. Fill in the sections they need, in one language. Nothing is required.
3. Watch the CV page change.
4. Choose the font, sizes, colour and layout.
5. If they want the other language, turn the switch. The website shows what is missing.
6. Download the PDF, in one or both languages.
7. Save a file to edit the CV later on any device.

```
+------------------------------------------------------------+
|  Home   Content  Design          Undo   [Arabic]  Download |
+---------------------------+--------------------------------+
|  Mariam Hassan            |   +------------------------+   |
|  Civil Engineer           |   |  Mariam Hassan         |   |
|                           |   |  Civil Engineer        |   |
|  :: Profile               |   |                        |   |
|  :: Work experience       |   |  Work experience       |   |
|     Site Engineer         |   |  Site Engineer    2022 |   |
|     + Add a job           |   |  - ...                 |   |
|  :: Education             |   |                        |   |
|  [ + Add a section ]      |   +------------------------+   |
+---------------------------+--------------------------------+
```

This is a computer. On a phone, Content, Design and Preview are three tabs at the bottom. A screen shows one language only.

## Version 1: what we build

### In the test version (10 to 20 people)

| # | Feature | It is done when |
|---|---|---|
| 1 | **Start at once** | A new visitor reaches the editor in 2 taps: "New CV", then a template. No account, no email. |
| 2 | **Any job** | There are 15 kinds of sections, and one of them can have any name. Sections can be renamed, moved, hidden and deleted. Fields start empty, with no suggestions, and nothing is required. |
| 3 | **Two languages in one CV** | Changing a date or phone number updates both. The website lists what is missing in the other language, and marks a text when its other half changed. |
| 4 | **Templates** | 10 templates. Each one looks right in Arabic and in English. A new template is one new line in a list. |
| 5 | **Fonts, sizes and layout** | 12 fonts for each language, and another font for the name and titles. The person can change text size, title size, spacing, margins, colour, title style and layout. |
| 6 | **Free PDF** | No watermark and no limit. A test program reads the text of every template in the right order, in both languages. |
| 7 | **Saved on the device** | Several CVs are still there after closing the browser. The user can copy or delete each one, and save a file that opens on another device. |
| 8 | **Works on a phone** | Every step works on a screen 360 pixels wide, with no sideways scrolling. |
| 9 | **Two interface languages** | The whole website works in Arabic and in English. A screen never shows both. |

[The design](../ui-ux/02-design.md) has the exact lists and rules.

### Quality rules

- **Fast:** the main content shows within 2.5 seconds on a normal phone.
- **Easy for everyone:** follows WCAG 2.2 AA, the common standard for accessible websites.
- **Honest:** we never show fake scores or promise a job.

## Later, if users ask for it

More templates, fonts and sections, a name for each CV in the list, cover letters, sample CVs by job, reading an old CV, Word files, French, Hijri dates (some Saudi government forms ask for them), accounts to use the CVs on several devices.

**A Translate button** is also for later. It has three conditions:

- **Good:** in 20 test CVs, a person who knows both languages accepts 9 of 10 lines without changes.
- **Safe:** the user agrees before the first use. Name, phone, email, address and photo are never sent. Nothing goes on the CV until the user accepts it.
- **Cheap:** each person has a daily limit, and the project has a monthly limit. When the limit is reached, everything else still works.

## What we will not do

- Ask for money at download, or add a watermark.
- Show ads, or sell data.
- Copy the templates, texts or logo of FlowCV or any other tool.
- Build a job board, or tools that help employers choose people.
- Build phone apps for the stores. The website must work well on phones.

## What we still need to prove

| We believe | How we test it | When |
|---|---|---|
| People can write a CV without ready sentences | Watch 10 friends with different jobs | Before the build plan is final |
| They would choose this over FlowCV | 5 of the 10 try both | At the same time |
| Some people need both languages | Ask the 10, and look at their real CVs | At the same time |
| A phone can make a correct Arabic PDF | Small technical trial | Before any other code |
| People understand "saved on your device" | Watch testers close and reopen the site | Test version |
| People can find us among other tools | 10 search pages and posts in job groups | Only at a public launch |
