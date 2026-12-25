# Privacy, legal and risks

*This is research, not legal advice. Ask a lawyer in the first country before the public launch.*

## Short answer

A CV holds a person's name, phone, address, work history and sometimes a photo. The laws about this are strict and getting stricter. **The safest choice is to never hold CVs at all.** So version 1 saves them only on the user's device.

## Laws to know

| Place | What matters for us |
|---|---|
| **Egypt** | The data law (151 of 2020) has been fully in force [since 1 November 2026](https://www.aoshearman.com/en/insights/ao-shearman-on-data/egypt-personal-data-protection-law-grace-period-ends-and-full-compliance-is-required). Anyone who controls or processes personal data needs a licence or permit. Sending data outside Egypt needs its own permission. Fines go from EGP 50,000 to EGP 5 million, and sending data abroad illegally can mean prison. We found [no easier rule for small projects](https://cms.law/en/are/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins). |
| **Saudi Arabia** | The data law is active: [48 decisions were issued by mid-January 2026](https://www.clydeco.com/en/insights/2026/03/enforcement-of-the-saudi-pdp-law). A [draft change from October 2026](https://www.clydeco.com/en/insights/2026/10/sdaia-publishes-draft-amendments-to-the-pdpl) would require storing personal data inside the country. We do not know yet if it was adopted. |
| **UAE** | It has its own data law. We have not checked the details. Collecting donations on a website without a permit is a crime (see [Money and growth](03-money-and-growth.md)). |
| **European Union** | Data law (GDPR) applies if we offer the tool to people there. The [AI law](https://artificialintelligenceact.eu/article/50/) says AI-written text must carry a hidden mark that software can read, except for simple editing help. Tools that choose or judge job applicants [get much stricter rules](https://artificialintelligenceact.eu/annex/3/). We do not build those. |

**Our plan:** do not aim at the European Union at launch. Check the first country's law before launch, and again before each new country.

## Our data rules

1. **CVs stay on the user's device.** We have no copy.
2. **Translate is a choice.** The user agrees first. We send only the text to translate, never the name, phone, email, address or photo. We do not store it.
3. **The AI company must not use the text to train its models.** We check this in the contract before we choose one.
4. **Count, do not follow.** We count downloads. We do not track people. One exception: to apply the daily Translate limit, the server must recognise a visitor for one day.
5. **Ask for less.** We never ask for religion or ID numbers. Birth date, marital status and nationality are optional.
6. **Delete means delete.** A deleted CV can come back with Undo as long as the list of CVs is open. After that nothing of it stays on the device.
7. **Other people's CVs.** If somebody makes a CV for a friend, it stays on that person's device. Save the file, send it to the friend, and delete the CV.
8. **No CV text in error reports.**

**One open legal point:** Translate sends work history to a company in another country. Even without a name, this may count as sending personal data abroad. In Egypt, breaking that rule can mean prison. So Translate stays off in each country until a lawyer there says it is fine.

## Before the public launch

- [ ] Privacy policy in Arabic and English, in simple words
- [ ] Terms of use in Arabic and English
- [ ] A notice that explains the AI
- [ ] A page that says who runs the site, with a contact email
- [ ] Minimum age decided
- [ ] Fonts with a free licence, and our own template designs
- [ ] A lawyer's short check for the first country

## Risks

| Risk | Chance | Damage | What we do |
|---|---|---|---|
| Other tools already do enough | High | High | Watch 10 friends use the model, and 5 of them FlowCV too. Follow the stop rule. |
| Arabic text in the PDF is saved in the wrong order, so job sites cannot read it. This is a [known problem](https://dev.to/support_confileo_ce7442eb/why-arabic-text-comes-out-backwards-when-you-extract-it-from-a-pdf-and-how-to-fix-it-548g). | Medium | High | Test it before writing any other code. Check every template automatically. |
| The user loses the CV because the browser was cleared. Safari can also delete what a website saved after 7 days of use without a visit to it ([WebKit](https://webkit.org/tracking-prevention/)). | Medium. High on iPhone | High | The Download screen always offers a file that brings the CV back. On an iPhone it says why. A website added to the home screen has no 7-day limit, but it keeps its own data, so a CV made in Safari is not there. |
| A wrong translation gives the user a bad CV | Medium | High | The user reads each translated line on its own screen, and accepts it before it goes on the CV. |
| Breaking a data law | Medium | High | Hold no CVs. Ask a lawyer. |
| Someone abuses the free AI | Medium | Medium | Daily limit per person and a monthly money limit. |
| The owner has no time to continue | Medium | High | Keep the product small. Open source and clear documents. |
| Breaking a donation law | Low | High | No "Donate" button before a lawyer says yes. |
