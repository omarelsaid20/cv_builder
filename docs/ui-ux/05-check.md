# The check of the test version

*Written on 30 December 2026. It goes with [the design](02-design.md#the-test-version-is-done-when) and [the product document](../business/02-product.md#in-the-test-version-10-to-20-people).*

A program did every check on this page, in Chrome and in Safari's engine on a Windows computer, as a computer and as a phone. **No real phone and no person has tried the website yet.** [The last part](#what-nobody-has-checked-yet) says what is still open.

How to run all of it: [the README](../../README.md#test-it).

## What the design asks

| The design says | Proved by | Result |
|---|---|---|
| 1. One language: a PDF, and no word about the other one | `download` "one language", `everyone` "one language on every screen" | Passed |
| 2. Same dates and contacts, whichever language was first | `download` "Arabic first, English first", which reads both PDFs | Passed |
| 3. Every template with every font, in both languages, in the right order | `pdf`: 10 templates and 24 fonts. A program reads the text of each PDF. Pictures of page and PDF are compared for every template with its own fonts, and for lines that mix Arabic and English | Passed |
| 4. Page breaks like the preview, with 24 jobs too | `pdf` and `page`, `breaks` | Passed |
| 5. A change of template and Undo give the same CV | `design` "a new template", `state` | Passed |
| 6. After closing the browser all CVs are there | `store` "after closing the browser", through our trial page. The website uses the same store | Passed |
| 7. A file from a phone gives the same PDF on a computer | `download` "phone to computer" | Passed with a program. Not yet with two real devices |
| 8. All widths, and a phone held sideways | `everyone` "every size": 320, 360, 390, 768, 1024, 1280 and 1440 pixels, and 844 x 390 sideways | Passed |
| 9. No screen holds both languages | `everyone` "one language on every screen" | Passed |
| 10. One line in the list is a new template | `page` "one new line in the list is a new template" | Passed |

## What the product asks

| Feature | Proved by | Result |
|---|---|---|
| 1. Start at once | `home` "2 taps" | Passed |
| 2. Any job | `content` and `forms`: every section and every field | Passed |
| 3. Two languages in one CV | `rules`, `content` "what is missing" and "a changed text" | Passed |
| 4. Templates | `page` and `pdf`: each one in both languages | Passed |
| 5. Fonts, sizes and layout | `design` "every choice changes the page" and "limits" | Passed |
| 6. Free PDF | `pdf` and `download` | Passed |
| 7. Saved on the device | `store`, `home` "copy, delete, Undo", `download` "phone to computer" | Passed |
| 8. Works on a phone | `everyone` "every size" | Passed |
| 9. Two interface languages | `cv` "every text is in both languages, and only there", `everyone` | Passed |

## Easy for everyone, and fast

The phone of the speed test is slowed down on purpose: slow internet (1.6 megabits per second) and a processor 4 times slower than this computer.

| The design says | Proved by | Result |
|---|---|---|
| WCAG 2.2 AA | `everyone` "axe": 16 views on a phone and 10 on a computer, in both languages, and 10 templates with 10 colours | No mistake found. A program finds only a part of all possible mistakes |
| Only with a keyboard | `everyone` "the keyboard alone": from "New CV" to the PDF | Passed |
| Text at double size | `everyone` "double-size text" and "the browser's own text size" | Passed |
| Less movement | `everyone` "less movement" | Passed |
| First screen in 2.5 seconds, nothing jumps | `speed` "first screen" | 1.4 to 1.6 seconds, nothing jumps |
| An answer in 0.2 seconds | `speed` "typing" and "the list" | Up to 0.06 for a key, and 0.18 for a tap in a list of 30 CVs with photos |
| A PDF within 5 seconds | `speed` "the PDF of ..." | 1.8 to 2.9 seconds the first time, then 0.4 or less. With 24 jobs up to 4.4, then 1.7 |
| Works without internet, once the website was open | `offline`, also on a phone that never opened Preview | Passed in Chrome. The test program cannot try it in Safari |
| Nothing from other companies | `nothing`, `headers`, `fonts` | Passed |

## What nobody has checked yet

- **The Arabic and English texts,** by a person who reads both.
- **A real Android phone and a real iPhone,** and Samsung Internet and Firefox. [The phone trial](04-phone-trial.md) has the list. Look closely at "جداً" and "دوراً" on the iPhone: our Safari on Windows lifts these words on the page. The PDF is right.
- **The keyboard of an iPhone.** We tried a small window in Chrome, where the open field stays in view. An iPhone moves the page in its own way.
- **Two files at once.** If a phone keeps only one of the two PDFs, tick one language at a time. The phone trial asks for this.
- **Links inside WhatsApp, Facebook and Instagram.** The website says "open it in your browser" inside Facebook, Instagram and TikTok, but no real app was tried.
- **A screen reader.** We read the names of all buttons and fields as a screen reader gets them. Nobody has listened to it. Use TalkBack or VoiceOver for one way: "New CV", one job, "Download".
- **The real address:** the safety rules, no internet, and one PDF.
- **People.** [The test with friends](03-test-with-people.md).
