# User flow and screen rules

*Second design. Approved by the owner on 24 December 2026, together with [the design](02-design.md). Try it in [the test model](https://claude.ai/artifact/M2c58cmWGa7CSXHR4xLfNo) (private until the owner shares it). [The first design](first-design/01-user-flow.md) is kept.*

## Summary

The website works like FlowCV. A person picks a template, fills in the sections they need, and sees the CV page change. They choose the font, the sizes and the colours, and download a PDF. There are no ready sentences, so it fits an engineer, a doctor and anyone else. The website is in Arabic or in English, and one CV can have both languages.

## Rules for every screen

1. **No suggestions.** Every field starts empty and has only a name. We never guess the job, offer sentences or give tips.
2. **One language on a screen.** A switch turns the whole screen. It shows the name of the other language, so a person who cannot read this one finds the way out.
3. **The page is always near.** On a computer it stands beside the form. On a phone it is one tap away, and it stays on the screen while the design changes.
4. **Only what is written shows.** An empty section or field is never on the page.
5. **Nothing is required.** People fill in what they want, in any order.
6. **Everything can be undone.** Delete works at once, and Undo brings it back.
7. **Never lose work.** Every change is saved at once, on the device. There is no Save button.

## The path

```
Your CVs  ->  Template  ->  Content  ->  Design  ->  Download
```

Content and Design are two tabs. The person moves between them at any time.

## The screens

| Screen | What the person does |
|---|---|
| **Your CVs** | Starts a new CV, or opens, copies or deletes one. Opens a saved file. Two example CVs are there to try. |
| **Template** | Looks at 10 templates with an example CV inside, and taps one. |
| **Content** | Sees the personal details and the sections as cards. Opens one to fill it in. Adds, moves, renames, hides or deletes a section. |
| **Form** | Fills in one part, for example one job. The details can have bold text and bullets. |
| **Design** | Changes the template, font, sizes, colour, section titles and layout. |
| **Preview** (phone only) | Reads the pages. A tap on a part opens its form. |
| **Download** | Takes the PDF in one or both languages. Saves a file to edit the CV later. |

## What goes on the CV

**Personal details.** Photo, full name, job title, email, phone and city. The person can add LinkedIn, a website or link, date of birth, nationality, marital status, military service, driving licence, professional licence number, or a detail of their own.

**Sections.** A new CV starts with Profile, Work experience, Education, Skills and Languages. "Add a section" also has Certificates and licences, Projects, Courses, Publications, Volunteering, Awards, Memberships, References, Interests, and a section with any name.

Every section can be renamed. A doctor can write "Clinical experience" in place of "Work experience".

## One CV in two languages

A person who needs one language never has to think about the other.

| What happens | What we do |
|---|---|
| The person turns the switch | The screen and the CV page turn to the other language. |
| Dates, email, phone, photo or design change | They change in both. Only the font is chosen for each language. |
| Names, titles, places and details | The person writes them once in each language. |
| A skill in English letters, such as AutoCAD, on the Arabic screen | It goes into both. |
| Parts are missing in this language | "3 parts not in English yet", with a button that opens the first one. |
| A text changes after both are written | On the other one: "The Arabic text changed. Is the English text still right?" One tap on "Yes, it is right" removes the question. |

A missing part never stops the download. The Download screen says how many are missing.

## Arabic and English on the screen

- The website opens in the language of the phone or computer. The model always starts in Arabic.
- The whole page turns around in Arabic: text, order of buttons, back arrow.
- Email addresses, links, phone numbers and words such as PDF stay as they are, and read from left to right.
- We use the digits 0 to 9 in both languages.
- Months have the names used in Egypt and the Gulf (يناير), not the ones used in Jordan and Syria (كانون الثاني).
- Slanted text is only for English. Arabic letters do not slant well.

## Words

- Short, daily words. Buttons say what happens: "Add a job", "Download PDF".
- **Arabic texts do not guess if the reader is a man or a woman.** We say "إضافة وظيفة", not "أضف وظيفة".

## When something goes wrong

| Case | What the person sees |
|---|---|
| Deletes something | "Deleted", with Undo. For a whole CV, this message stays as long as the list is open. |
| Picks a photo that the browser cannot open | "This photo cannot be opened. Choose a JPG or PNG." The old photo stays. |
| Opens a wrong file | "This file is not a saved CV." Nothing changes. |
| The CV goes over one page | The next page appears. We never make the text smaller by ourselves. |
| The browser does not allow saving | "This browser will not keep your CV. Save a file before you close it." |
| Uses Safari, on an iPhone, an iPad or a Mac | Safari can delete what a website saved after 7 days of use without a visit to it ([WebKit](https://webkit.org/tracking-prevention/)). So the Download screen always offers the file too. |
| No internet | Everything works once the website is open. |

## Phone and computer

- **Phone:** three tabs at the bottom: Content, Design, Preview. A form fills the screen, with "Done" and "Preview" under it. In Design, the page stays on top and the choices are under it. The phone's own Back button goes one step back, like ours. Works from 360 pixels wide, with no sideways scrolling.
- **Computer:** the form or the design choices beside the page, on the left in English and on the right in Arabic. The page changes while the person types, and the open part is marked in blue.

## FlowCV and us

We opened FlowCV on 24 December 2026, without an account.

| FlowCV | We do |
|---|---|
| Template first, then sections as cards with the page beside them | The same |
| 15 kinds of sections | 15 kinds |
| Fonts, sizes, spacing, columns, colours, title styles | The same groups, with fewer settings in each |
| On a phone, the page is hidden while the design changes | The page stays on the screen |
| The menus we saw were in English. One CV has one language | The website is in Arabic or English. One CV can have both |
| The free plan has [1 CV](https://flowcv.com/pricing) | As many CVs as the person wants |
| Help lines and AI tools | None |

We take its way of working. The templates, texts, colours and name are our own.

## What we test with people

1. Can they make a CV alone, whatever their job is?
2. Do they find the template, the font and the text size?
3. Do they understand what is missing in the other language, if they want it?
4. Do they know their CV is only on this device, and what the saved file is for?

[The guide](03-test-with-people.md) says how.
