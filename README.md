# QuoteSnap

**Turn any text into a scroll-stopping social quote card — in seconds, in your browser.**

Live app: **https://enoch1000.github.io/quotesnap/**

QuoteSnap is a zero-backend, single-page tool for creators who post a lot. Paste a quote, a
post, or a hook, pick a theme and a format, and export a 2× retina PNG that looks designed.
No signup, no uploads, no server — every pixel is drawn locally with the Canvas API.

![QuoteSnap preview](assets/og.png)

## Features

- **Real-time canvas preview** — what you see is exactly what downloads.
- **4 formats** — `1:1` (Instagram / Threads), `4:5` (portrait), `16:9` (X / LinkedIn), `9:16` (Reels / Shorts).
- **18 themes** — 3 clean free presets, plus 15 premium gradients, mesh, editorial, neon and brutalist themes.
- **2160px PNG exports** — always rendered at 2× the target size, so type stays crisp.
- **Type control** — serif / sans / display / mono, left or centered, 70–120% text scaling.
- **50 viral hook templates** (Pro) — one click to drop a proven hook into the editor.
- **Branding** (Pro) — custom accent color and an uploaded avatar on every card.
- **Private by design** — no backend, no analytics, no cookies. Drafts are saved in `localStorage` only.
- **Keyboard- and screen-reader-friendly**, respects `prefers-reduced-motion`.

## Free vs Pro

| | Free | Pro ($9 once) |
|---|---|---|
| Formats | all 4 | all 4 |
| PNG exports | unlimited, 2160px | unlimited, 2160px |
| Themes | 3 | 18 |
| Hook templates | — | 50 |
| Watermark | small “made with QuoteSnap” | removed |
| Custom accent + avatar | — | ✓ |

Pro is unlocked with a license key (Gumroad). One key, any browser.

## How it works

```
index.html   → landing page + editor shell
styles.css   → UI (dark indie-SaaS look, responsive)
app.js       → theme definitions, canvas renderer, export, license gate
```

Everything is vanilla JS — no build step, no dependencies, no framework. The canvas renderer
is resolution-independent: the same drawing code produces the 760px preview and the 2160px export.

## Configure Pro checkout (5 minutes)

1. Create the product on Gumroad at **$9** (one-time, “license key” enabled).
2. Open `app.js` and set:

```js
const CONFIG = {
  gumroadCheckoutUrl: 'https://yourname.gumroad.com/l/quotesnap',
  gumroadProductId: 'YOUR_GUMROAD_PRODUCT_ID', // enables real key verification
  allowOfflineDemoKeys: false                  // turn off demo keys before selling
};
```

3. Commit and push. GitHub Pages redeploys automatically.

With `gumroadProductId` set, the app calls
`POST https://api.gumroad.com/v2/licenses/verify` and rejects refunded / charged-back
licenses. While `gumroadProductId` is empty the app runs in **demo mode** and accepts keys
that pass an offline checksum, so you can test the whole flow before the store is live.

> Demo test key: `F6967E78-93F57FD1-4C1604D1-15CEA325`
> (demo mode only — disable it before launch)

## Run locally

No build step. Either open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

## Deploy

The repo is already deployed with GitHub Pages from the `main` branch root:

```bash
gh api -X POST repos/enoch1000/quotesnap/pages \
  -f 'source[branch]=main' -f 'source[path]=/'
```

Any push to `main` goes live in under a minute.

## License

MIT — see [LICENSE](LICENSE). Cards you create with QuoteSnap are yours to use commercially.
