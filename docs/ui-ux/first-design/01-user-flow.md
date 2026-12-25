# First design: user flow and screen rules

*This is the first design. It is kept to look back at. [The new user flow](../01-user-flow.md) takes its place, because the owner asked for something closer to FlowCV. The test model now shows the new one. The canvas still shows this one.*

*Approved by the owner on 24 December 2026, together with [the design](02-design.md). The look is "Open page" and the colour is blue. Every screen and a model to try are on [the canvas](https://claude.ai/artifact/4uZNtG6QiVaRaLYsNW5kZF) (private, the owner can open it). The reasons, the exact rules and the sizes are in the design.*

## Summary

A person opens the website and answers one small question at a time, in Arabic or in English. The CV page fills up while they answer. Then they fill in only the words that are missing in the other language. The two languages are never on the same screen. They leave with clean PDFs and a backup file.

## Rules for every screen

1. **One language on a screen.** An Arabic screen is all Arabic. An English screen is all English. One switch turns the whole screen. The switch shows the name of the other language, so a person who cannot read this one can find the way out.
2. **One question at a time on a phone.** A small screen shows one clear thing to do.
3. **The CV page is there with every question.** A marked line shows where the answer goes. The whole page is one tap away.
4. **Show what to write.** Tasks, skills and "About you" have ready answers, not an empty box.
5. **Type facts once.** Dates, phone and email are shared by both languages.
6. **Skip anything except the name.** Nobody gets stuck.
7. **Never lose work.** Every answer is saved at once. There is no Save button.
8. **Be honest.** No fake scores, no "beat the robots", no promise of a job.

## The path

```
Start  ->  Questions  ->  My CV  ->  Design  ->  Download  ->  Backup
                          |   ^
                          v   |
                 The other language: only the
                 missing words, and the lines
                 that need a look
```

A person who wants one CV goes straight on to Design. The whole CV opens from any question. The person can leave at any point and come back to the same place.

## The screens

| Screen | What the person does | Main button |
|---|---|---|
| **Start** | Sees a finished CV and what the website does. Can open a backup file, or change the language with the switch. | Start |
| **Questions** | Answers one question. Taps a ready answer, or writes on the page. | Continue |
| **My CV** | Sees every section: done, empty, or with questions left in the other language. Opens or adds a section. | Continue to the next empty section |
| **One language is complete** | Sees "Your English CV is complete. 5 questions left in Arabic." | Continue in Arabic |
| **A question in the second language** | Writes only the missing words. Can look at the answer in the first language. | Continue |
| **A line that needs a look** | Reads, in one language, what is different: "The English says 30. The Arabic says 40." | Change 30 to 40 |
| **Whole CV** | Reads the whole page. The pencil beside each part opens its question. | Back to the question |
| **Design** | Picks one of 3 designs, then the colour, text size and spacing. | Done |
| **Download** | Chooses the Arabic PDF, the English PDF, or both. | Download both files |
| **After the download** | Keeps a file that brings the CV back. | Save a backup file |
| **Backup** | Sees where the CV is saved. Saves or opens a backup file, or deletes everything. | Save a backup file |
| **Welcome back** | Continues, opens a backup file, or deletes everything. | Continue to the next empty section |

The first question is one tap away. It is two taps if the person changes the language first.

## The questions, in order

| Section | Questions | Needed? |
|---|---|---|
| Job | The job they want, and its country | No |
| Contact | Name. Then phone, email and city. Then details that are common in that country, such as nationality | Only the name |
| Work | Where, what job, when. Then the tasks. Then "Any job before that?" | No. "No work yet" opens training, volunteering and study projects |
| Education | Certificate, school, year | No |
| Skills | Tap from a list for that job, or type | No |
| Languages | Which, how well | No |
| About you | Two lines, with ready texts. We ask this last, because it is the hardest part | No |

More sections (courses, projects, volunteering, awards, driving licence) are behind "Add another section".

## Ready sentences with blanks

A first-time writer does not know what to write. So we offer sentences with a blank to fill:

- Arabic: `خدمة ___ عميلاً في اليوم`
- English: `Served ___ customers a day`

We write each sentence in both languages ourselves. When someone picks one, **the other language is right at once, with no AI and no cost.** AI is only for sentences people write themselves.

In Arabic, the words around a number change. The app picks the right form each time:

| Number | Arabic | English |
|---|---|---|
| Left empty | خدمة العملاء يومياً | Served customers every day |
| 1 | خدمة عميل واحد في اليوم | Served 1 customer a day |
| 2 | خدمة عميلين في اليوم | Served 2 customers a day |
| 3 to 10 | خدمة 5 عملاء في اليوم | Served 5 customers a day |
| 11 to 99 | خدمة 80 عميلاً في اليوم | Served 80 customers a day |
| 100 | خدمة 100 عميل في اليوم | Served 100 customers a day |

Above 100, the last two digits decide: 105 is like 5, and 180 is like 80.

First step: 10 common first jobs with about 12 sentences each, and a set that fits any job. A person who reads both languages checks them all.

## How the two languages stay matched

| What changed | What we do |
|---|---|
| A fact (date, phone, email) | Change it in both. No question asked. |
| A ready sentence, or the number in its blank | Change it in both. No question asked. |
| A number inside the person's own sentence | Say it in the language of the screen, and offer one tap: "Change 30 to 40". |
| Other words in their own sentence | Mark the line in the other language: "The Arabic line changed. Does this one still say the same?" |
| A name, job title or place | Ask it again in the other language. |
| A new line in one language only | Keep a place for it in the other: "Write this line in English". It can also stay in one language. |
| A line is deleted | Delete it in both, and offer Undo. |

After the last question in one language, a small number on the switch says how many are left in the other.

A mark never blocks the download. The Download screen says it once: "5 questions left in Arabic", with a "Finish" button.

## Arabic and English on the screen

- The website opens in the language of the phone or computer.
- Email addresses, links and names such as PDF or Photoshop stay as they are on an Arabic screen.
- The whole page turns around in Arabic: text, order of buttons, back and forward arrows.
- These do not turn around: clocks, ticks, the X, plus signs, logos, and numbers.
- Phone numbers, emails and links always read from left to right.
- We use the digits 0 to 9 in both languages. If a person types ٤٠, we read it as 40.
- Months have the names used in Egypt and the Gulf (يناير), not the ones used in Jordan and Syria (كانون الثاني).
- Arabic letters are a little larger than English ones. No wide spacing between letters and no slanted text.

## The look

The screen is an open page and a marker pen. The question box and the line it fills have the same blue, and a band joins them. People see where their answer goes. A line that needs a look is coral, with words that say why. No yellow.

The colours, letters and sizes are in [the design](02-design.md#colours-letters-and-sizes).

## Words

- Short, daily words. Buttons say what happens: "Download the Arabic CV".
- **Arabic texts do not guess if the reader is a man or a woman.** Many Arabic websites say "اكتب", which speaks to a man. We say "لنبدأ", "متابعة", "ما كانت مهامك هناك؟", which fit everyone.
- For the CV itself, ready sentences start with an action noun (خدمة، تشغيل، تدريب). This is common in Arabic CVs and also fits everyone.

## When something goes wrong

| Case | What the person sees |
|---|---|
| Comes back after some days | "Welcome back. Your CV is here, as you left it." |
| Uses an iPhone | Safari can delete what a website saved after 7 days of use without a visit to it ([WebKit](https://webkit.org/tracking-prevention/)). So the backup step is a real step here, not a small link. |
| The browser does not allow saving | "This browser will not keep your CV. Save a backup file before you close it." |
| Opens a wrong file | "This file is not a CV Builder backup." The CV stays as it was. |
| Opens a backup file over another CV | "Replace the CV you have now?" We offer a backup first. |
| Deletes a line or a job | "Deleted in both languages", with Undo. |
| Deletes everything | We ask once, and offer a backup first. |
| The end date is before the start, or the email has no ending | One coral line says so. Continue still works. |
| No internet | Everything works except Translate. |
| The CV goes over 1 page | "Your CV is 2 pages. One is usually enough. Try smaller text or remove a line." |

Small cases without a drawing are in [the design](02-design.md#decided-but-not-drawn). Translate comes with the public launch, and we draw it then.

## Phone and computer

- **Phone:** the page on top, one question under it. Works from 360 pixels wide, with no sideways scrolling.
- **Computer:** the question beside the page, on the left in English and on the right in Arabic. The sections are tabs at the top. The page changes while the person types.

## What we saw in FlowCV

We opened it on 24 December 2026, without an account.

| FlowCV | We do |
|---|---|
| Asks for a template first | Ask for the job first. The design comes at the end. |
| Opens an empty form ("Describe your role and achievements") | Offer ready sentences for that job |
| 15 sections in one list, with one line of help each | 7 sections in a clear order, the rest behind one button |
| About 40 design settings | 3 designs, colour, text size, spacing |
| Arabic works: choosing it turns the page around. One CV has one language. | One CV has both languages |

## What we test with people

1. Can they reach the first question without help?
2. After the first language, do they understand what is left in the other one, and do they go on?
3. Do they understand "The English says 30. The Arabic says 40", and fix it?
4. Do they find the language switch, and where to download the second PDF?
5. Do they know their CV is only on this phone, and what the backup file is for?

We watch 10 people. We do not explain the screens to them. The design is ready when 8 of 10 finish. [The guide](../03-test-with-people.md) says how.
