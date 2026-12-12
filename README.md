# Shishir Dhakal — portfolio

A one-page portfolio for a video editor. GitHub Pages serves `index.html` directly. There is no build step and no environment file.

## Put it on GitHub Pages

Push this repository, then in the repo settings choose Pages → Deploy from a branch → `main` → `/ (root)`.

The site is available at `https://<user>.github.io/<repo>/`. Paths are relative, so the same files also work on a user site (`https://<user>.github.io/`).

`CNAME` points Pages at `shishir-dhakal.com.np` when that domain’s DNS is set. Delete `CNAME` if the site should stay on the `github.io` address only.

Opening the page checks EON’s channel and features a newer upload that credits Shishir, without another push. The year is set in the browser.

## Preview locally

Open `index.html`, or from this folder:

```bash
python3 -m http.server 8080
```

## Edit the content

| What | Where |
| --- | --- |
| Page text, older films, contact links | `index.html` |
| Latest credited upload | Loaded in the browser by `site.js` |
| Colours, type, spacing, animation | `styles.css` |
| Social share image | `og.png` (1200 × 630) |

The newest film that credits Shishir is featured when someone opens the page. Older films stay in `index.html`.

## How it works

- **Static**: `index.html`, `styles.css`, and `site.js`. Thumbnails load from YouTube.
- **Video player**: one native `<dialog>`. The YouTube iframe is created only when someone presses play. Every card is still a normal link to YouTube.
- **Animation**: CSS for the hero, marquee, and hover. `site.js` reveals sections on scroll and moves the header timecode. With "Reduce motion" turned on, movement is replaced by short fades.
