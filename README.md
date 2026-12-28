# Human Atlas

An interactive 3D atlas of the human body that runs in the browser. Rotate the body, tap an organ or bone, open it up, and see how it works. It is built for study, so it only shows anatomy. It has no quizzes or tests.

**Live site:** https://2025akshat-lang.github.io/Human-Anatomy-Education-Platform/

## What you can do

The atlas has three modes, switched from the top right.

| Mode | Name | What it does |
|---|---|---|
| 3D | Model | Whole-body model. Rotate, zoom, select, show labels and switch layers. |
| 4D | Inside | Open a structure to see cross-sections, sub-sections, microscopic views and nested atlases such as the eye and the brain. |
| 5D | Function | See structures at work: the heart beating, breathing, muscle action, joint mechanics and graphs. |

Other things in the atlas:
- General, female, male and pregnancy model sets
- Layer panel for bones, organs, vessels, nerves, muscles and skin
- A brain atlas with over a thousand catalogued structures
- An eye atlas, from the whole eyeball down to the retina
- A library of cutaways and clinical anatomy cards

All geometry is generated in code. It is a teaching schematic, not scan data, so please do not use it for clinical decisions.

## Run it on your computer

You need Node 22 and pnpm.

```bash
pnpm install
pnpm dev        # local server
pnpm build      # production build into dist/
```

## How it is put together

- `index.html` and `src/` hold the small React page. It shows the header and the model-set buttons, and embeds the viewer.
- `public/human-atlas-3d.html` is the viewer itself (three.js r128). The anatomy, cutaways and animations live here and in `public/js/`.
- `public/js/eye/`, `public/js/brain/` and `public/js/function/` hold the eye atlas, the brain atlas and the 5D function modules.
- `public/js/modes.js` controls the 3D, 4D and 5D modes.
- `scripts/` has checks that run before every deploy. `docs/` has the notes behind them.

More detail is in `docs/ARCHITECTURE.md` and `docs/MODES.md`.

## Deployment

Every push to `main` runs the checks in `.github/workflows/deploy.yml`, builds the site and publishes it to GitHub Pages. The `dist/` folder is created by that build and is never committed.

## Credits and licences

Every outside source (scans, atlases, images, libraries), with its licence, credit and what was changed, is listed in [CREDITS.md](CREDITS.md). Two section pages use CC BY-NC-SA 4.0 images, so the site must stay non-commercial.

## Disclaimer

This project is for education. It is not a medical device and does not give medical advice.
