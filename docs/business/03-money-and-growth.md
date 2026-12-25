# Money and growth

## The money rule

**Costs must stay small enough for the owner to pay alone.** Sponsors are a bonus, not the plan.

Two choices make this possible: CVs are saved on the user's device, so we need no database. PDFs are made on the user's device, so we need no strong server.

## What it costs

| Item | Cost at the start | Notes |
|---|---|---|
| Domain name | About $10 to $20 a year | Estimate. Depends on the name. |
| Hosting | $0 | Example: Cloudflare's free plan allows [100,000 requests a day](https://developers.cloudflare.com/workers/platform/pricing/). Its paid plan starts at $5 a month. |
| Database | $0 | Not needed without accounts. If we add accounts later, a service like [Supabase](https://supabase.com/pricing) is free up to 50,000 users a month, then from $25 a month. |
| Making PDFs | $0 | Done on the user's device. |
| AI translation | $0 now | Not in the test version. If we add it later, it is the only cost that grows with users. |

The host is chosen: Cloudflare Pages, for $0 ([why](05-what-we-need.md#the-technology)). Supabase and the AI models are examples for the budget.

### AI translation cost per month, if we add it later

| People per month | Small AI model | Medium AI model |
|---|---|---|
| 1,000 | $3.75 | $75 |
| 10,000 | $37.50 | $750 |
| 50,000 | $187.50 | $3,750 |

*How we got this: each person translates a full CV 3 times. Each time uses about 2,500 tokens in and 2,000 out (a token is a piece of a word). Real use will probably be lower. Prices are for Claude Haiku 5.5 (small) and Claude Sonnet 5.6 (medium), from the [official price list](https://platform.claude.com/docs/en/about-claude/pricing).*

**What this means:** the choice of model changes the cost 20 times. We would start with a small model, a daily limit per person, and a hard limit of **$20 a month**. That covers about 5,000 people a month.

## Where money can come from

| Option | Our view | Why |
|---|---|---|
| **Sponsors through GitHub** | Yes, after launch | No fee for sponsors with personal accounts. Ask the lawyer about this too, because some countries limit collecting money online. The owner can receive money in Egypt, Saudi Arabia, the UAE, Jordan, Morocco, Tunisia, Kuwait, Qatar, Bahrain and Oman. Algeria, Iraq, Lebanon and Palestine are not on the [list](https://docs.github.com/en/sponsors/getting-started-with-github-sponsors/about-github-sponsors). |
| **Free credits for open-source projects** | Maybe, after launch | [Cloudflare](https://blog.cloudflare.com/expanding-our-support-for-oss-projects-with-project-alexandria/) gives yearly credits, and says small projects can already run for free. [Vercel](https://vercel.com/open-source-program) has a program too, but it does not accept new projects today. |
| **A university or non-profit partner** | Yes, if one is interested | Can pay the small costs and also bring users. |
| **A "Donate" button** | Not before a lawyer says yes | In the UAE, using a website to collect donations without a permit can mean prison, a fine of AED 200,000 to 500,000, or both ([report](https://www.khaleejtimes.com/uae/legal/uae-up-to-dh500000-fine-for-illegally-raising-donations)). We did not confirm the rules in other countries. |
| **Ads or selling data** | Never | It breaks our promise. |

## Why open source

We suggest making the code public. It builds trust in "your CV stays with you", because anyone can check it. It opens the door to sponsors and free credits. And the tool can live on if the owner stops. The risk is that someone copies it. The licence, chosen in phase 3, can require copies to stay open too.

## How people find us

**First, the owner sends the link to friends and acquaintances.** That is enough for the test version. The rest of this part is only for a public launch.

There is no money for ads. FlowCV shows what can work for a tool with a good free plan. About 50% of its visits from computers come directly, and about 20% from Google ([Semrush estimate, November 2026](https://www.semrush.com/website/flowcv.com/overview/)). Direct visits usually mean that people already know the name. So a product that people like to share matters even more than Google.

In order of priority:

1. **Useful sample CVs on Google.** Pages like "Accountant CV in Arabic and English". Start with 10 good pages, each checked by hand. Do not make hundreds of empty ones.
2. **Universities and training centres** in the first country. Offer it to career offices and student groups.
3. **Job groups** on Facebook, LinkedIn, WhatsApp and Telegram. Share useful examples, not only the link.
4. **Short videos:** "From Arabic to an English CV in 5 minutes".
5. **A share button** after download. We never put our name on the user's CV.

## Launch in 4 steps

| Step | Who | Move on when |
|---|---|---|
| 1. Model | 10 friends with different jobs | 8 of 10 finish alone, and most of them would choose it over FlowCV |
| 2. Test version | 10 to 20 friends and acquaintances | 8 of 10 finish a CV without help |
| 3. Public launch, only if the owner wants it | One country | People finish and download without problems for a month |
| 4. More countries | Next countries, one by one | Someone who lives there checks the texts and the law |

## What we measure

**With friends:** how many finish their CV alone, and how many still ask the owner. No counting on the website is needed, the owner can ask them.

**After a public launch, the main number is finished CVs downloaded each month.**

| Supporting number | What it tells us |
|---|---|
| Visitors who start a CV | Is the first page clear? |
| People who start and also download | Is the form easy? |
| Downloads in both languages | Does our main idea matter? |
| Time from start to first PDF | Is it quick? |
| Answers to "Did this CV help you get an interview?", asked when people come back | Are we really helping? |

We only count events. We never record names or CV text.

## When to stop or change

With friends: if they go back to asking the owner, we find out why and fix it.

After a public launch we are honest about failure. If fewer than 100 CVs a month are downloaded 3 months after launch, or if testers prefer a tool that already exists, we stop building our own. We then offer the two-language idea to Reactive Resume, where it can still help people.
