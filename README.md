# CV Builder

A free website that makes a CV in Arabic, in English or in both, and downloads it as a PDF. Everything happens in the browser. There is no server, no account and no counter. "CV Builder" is a working name.

- What we build and why: [docs/business](docs/business/README.md)
- How it looks and works: [the design](docs/ui-ux/02-design.md)
- What was checked: [the check](docs/ui-ux/05-check.md)
- What was decided while building, and what is not perfect: [the decisions](docs/ui-ux/06-decisions.md)

## Run it

It needs Node 24.

```powershell
npm install
```

```powershell
npm run dev
```

It prints the address of the website. Changes in the code show at once.

## Test it

| Command | What it does |
|---|---|
| `npm run types` | Checks the types |
| `npm test` | Tests without a browser, and the lists |
| `npm run e2e` | Tests in Chrome and in Safari's engine, as a computer and as a phone. It also makes and reads PDFs |
| `npm run speed` | Only the speed on a slow phone. Do nothing else on the computer meanwhile |

The browsers of the tests are downloaded once with `npx playwright install chromium webkit`. If the computer has little memory, add `-- --workers=2` to `npm run e2e`.

## Put it online

The website is at https://my-cv-builder.pages.dev. It is a Cloudflare Pages project with the name `my-cv-builder`, connected to the GitHub repository.

**Every push to `main` puts the new version online by itself.** So run the tests first. Cloudflare runs `npm run build` and takes the folder `dist`, with the version of Node in `.node-version`. The file `_headers` in `dist` holds the safety rules, and it asks search engines not to list the test version.

The address must stay the same: people's CVs are saved in their browser under this address.

`dist-test` is not for friends: it also holds the pages of the tests. Only [the phone trial](docs/ui-ux/04-phone-trial.md) uses it.

People who have the website open get a new version at their next visit.

**The name** stands in two places: `app` in [src/texts.ts](src/texts.ts) and the title in [index.html](index.html).

## Add to the lists

Everything that can grow is a list in [src/lists](src/lists). `npm test` says in one sentence what is wrong with a new line.

- **A template:** one line in [templates.ts](src/lists/templates.ts). It says only what is different from `base`. No other file changes.
- **A section:** one line in [sections.ts](src/lists/sections.ts), with its names in both languages.
- **A colour:** one line in [colours.ts](src/lists/colours.ts). Dark enough for small text on white, and not yellow.
- **A font:**
  1. Install its package from `@fontsource`, for example `npm install --save-exact @fontsource/cairo`. The licence must allow it inside a PDF.
  2. Add one line in [fonts.ts](src/lists/fonts.ts). `scale` makes it look as big as the other fonts.
  3. Look at it in the preview and in the PDF.

Never change or remove a `key`: saved CVs use it.

## Where things are

| Folder | What is in it |
|---|---|
| `src/cv` | What a CV is: its types, the saved file, what is missing in the other language |
| `src/lists` | Templates, sections, fonts, colours, sizes |
| `src/page` | Draws the CV page, for the preview, the small pictures and the PDF |
| `src/pdf` | Reads the drawn page and writes the PDF |
| `src/screens` | The screens |
| `src/state` | The open CV, Undo, and saving on the device |
| `tools` | Small programs for the build and the tests |
