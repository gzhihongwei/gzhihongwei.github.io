# Academic Portfolio Website

Custom academic portfolio website forked from [manuarora700/simple-developer-portfolio-website](https://github.com/manuarora700/simple-developer-portfolio-website) because I wanted to learn how to use React and wanted to build in as much automation as I could. If you end up using this repo as a template, please do credit me as I've put in a lot of effort to making this website as low maintenance as I can. Thank you!

## Features

Below are features from the original repo:
- Responsive layout, works well on both Mobile and Desktop.
- Dark mode support. Click buttons to toggle dark mode and light mode.
- Clear React components and tailwind styling.

Below are the features that I added:
- Publication support. 
  - Biweekly publication updates from the Semantic Scholar Academic Graph API.
  - Research tab for displaying publications with support for
    - Teaser
    - Abstract
    - Bibtex copying
    - Project website
    - GitHub link
- Simple website editing support. Only have to edit 3 files:
  - [`constants/data.json`](./constants/data.json): This is where you will have to edit the most as it contains all of the important data.
  - [`constants/data.js`](./constants/data.js): Edit this to change your description on the homepage. Also adds `encodedEmail`.
  - [`public/publications.bib`](./public/publications.bib) is the master bibliography. The sync adds new papers and fills missing enrichment fields while keeping curated values and citation keys.

## Getting Started

First [fork this repo](https://github.com/gzhihongwei/gzhihongwei.github.io/fork) and clone it. Then make sure you have `node` and `npm` installed because this repo depends on them. Then run
```shell
npm ci
```
to install all dependencies. 

## Usage

As mentioned in [Features](#features), edit the files mentioned. To test out your changes, run
```shell
npm run dev
```
If you want to test that the website builds correctly, you can run
```shell
npm run build
```

## Publication sync

The [publication workflow](./.github/workflows/update-publications.yml) runs every other Tuesday at 00:00 UTC and can also be run from GitHub Actions. It reads the author ID from the Semantic Scholar profile in `constants/data.json`. Set the optional `SEMANTIC_SCHOLAR_API_KEY` Actions secret if anonymous API requests are throttled. If GitHub disables the schedule after repository inactivity, enable the workflow again from its Actions page.

To preview updates locally, run `node scripts/update_publications.mjs --dry-run`. Omit `--dry-run` to update the master bibliography. The sync uses available citation metadata and abstracts from Semantic Scholar, looks for explicit project links and GitHub repository URLs in abstracts, and uses a project's Open Graph image when it advertises a supported image. Add or correct `project`, `github`, and `teaser` directly for papers whose sources do not provide them. The site's Copy BibTeX button omits those display fields and the abstract.

Use `author+an={1=first; 2=first;}` for equal-contribution markers and `venueabbr` for a short display venue. Assign `keywords={published}` or `keywords={preprint}` to choose the CV section.

To prepare a CV bibliography, run:

```shell
node scripts/update_publications.mjs --cv > /tmp/publications-cv.bib
```

The export includes published papers and preprints, preserves title URLs, and carries `author+an`, `shortjournal`, and `venueabbr` through to the Biber-based CV template.

### Overleaf and the website CV

In the website repository's **Settings → Secrets and variables → Actions**, add:

- Repository secret `OVERLEAF_GIT_TOKEN` containing the Git integration token.
- Repository secret or variable `OVERLEAF_GIT_URL` containing the URL from Overleaf's Git integration panel, in the form `https://git.overleaf.com/<project-id>`.

Once the Biber-based CV template is on Overleaf, the workflow pulls the latest CV source, generates `cv/publications.bib` from the website master, and compiles `main.tex` with XeLaTeX and Biber. It pushes the generated bibliography to Overleaf, commits the same run's PDF to the website, and dispatches the Pages deployment. Edit publication data in the website bibliography and edit the rest of the CV in Overleaf. GitHub records the last built CV source tree so runs with identical source skip the PDF rebuild. For a CV-only refresh, run the workflow manually with **Sync the CV using the current bibliography without querying Semantic Scholar** selected.

## Bugs, Feature Requests, and Pull Requests

This repo should be functionally complete by now, but if there are any bugs, feel free to [open an issue](https://github.com/gzhihongwei/gzhihongwei.github.io/issues) and I'll try my best to fix it. Also if there are any feature requests, also feel free to open an issue and I will try and implement a feature if I see it being valuable. That being said, you can also submit a pull request if you implemented a feature that you believe would be valuable to others and I'll review it as soon as I can.
