# CORE Lab static website

This folder is a static website. Open `index.html` directly, or serve the folder with:

```powershell
python -m http.server 8123 --bind 127.0.0.1
```

Then visit:

```text
http://localhost:8123/index.html
```

## Files

- `index.html`: home
- `about.html`: principal investigator profile
- `members.html`: graduate and undergraduate lab members
- `research.html`: research areas
- `publications.html`: publications
- `team.html`: compatibility redirect to the current Lab Members page
- `news.html`: news
- `contact.html`: contact page
- `assets/styles.css`: visual design
- `assets/main.js`: mobile menu behavior

## Rebuild

Run this from `C:\AI\Website` after editing the Excel content sheet:

```powershell
$env:PYTHONIOENCODING='utf-8'
py -3 'C:\AI\Website\rebuild_site_ascii.py'
```

The generated site is in `C:\AI\Website\lab-site`.

## Notes

The legacy team URL redirects to `members.html`; it is excluded from the sitemap to prevent duplicate indexing.
The contact form opens the visitor's default email client with a prefilled message.

## Editorial redesign

Serve the directory over HTTP for ES modules, course frames and browser storage. For example, run `python3 -m http.server 8123 --bind 127.0.0.1` from the project root and visit `http://127.0.0.1:8123/`. The static HTML in this repository is the source for this version. The historical Windows/Excel builder above is not included and may overwrite the redesign.

- Public and member page styles live in `assets/styles.css`. Standalone lessons use `assets/learning.css` and `assets/learning.js`. The AI illustration on the homepage is not a photograph of a CORE Lab instrument.
- The publication list supports `publications.html?area=HER#filters`. Use the option values from the area selector when adding links. Keep publication data and statistics up to date together.
- The two collaborator monograms stand in for missing portraits. Replace them with approved photos when available.
- Course runtime files in `assets/vendor` use Three.js 0.160.0, KaTeX 0.16.22 (WOFF2) and precompiled Tailwind CSS 3.4.17 utilities for spectroscopy-neighbor.html. Keep the license files. Regenerate the utilities after changing that lesson's Tailwind classes.
- Sign-in, server-backed operations, Google Drive links, visitor counts and the external quiz service still require a network connection and their original service configuration. Test sign-in only on a registered domain.

## Taiwan and Japan exchange edition

- The shared navigation and page layouts load `assets/editorial.css` after the original stylesheet. The cover changes only on request. The measurement guide in `research.html#inside` uses a conceptual transmission XAS diagram.
- English is the default interface language. Use `?lang=ja` or `?lang=en` to open a particular version. The language preference is stored locally as `core.locale`. Update the matching English key and its translations in `assets/edition.js` when changing localized copy. The course materials, directory profiles, citations and portions of the news archive and member tools retain their source languages.
- The former exchange section is archived in an inert template in `collaborator.html`; the public event reports remain in `news.html`. These are records of academic exchange. Confirm any formal affiliations and photo permissions before adding new projects.
- The course shortcuts open `core-level-spectroscopy-ch1.html?focus=XAS`, with XPS, AES and XES also available. An unknown or missing focus opens the four-technique overview.

## V2 shared palette

Load `assets/theme.css` on each public page, standalone lesson and embedded directory. It defines the warm paper, navy, rust and neutral colours used in the interface. Keep scientific plot colours and instrument legends paired with the corresponding data. For a palette change, edit the shared properties and update the stylesheet version in each HTML file. Test standalone lessons as well as the same lessons embedded in the course tabs.
