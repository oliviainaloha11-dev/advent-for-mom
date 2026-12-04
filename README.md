# 24 Days for 엄마

An online advent calendar made as a Christmas gift. A dark-green house holds 24 drawers. From December 1 to 24, a new drawer unlocks each day. Opening it pulls the drawer out, and a cream card rises from it with a short winter or Christmas passage from a classic book or poem. Day 24 is a long drawer at the bottom of the house that holds a personal letter.

**Live site:** https://oliviainaloha11-dev.github.io/advent-for-mom/

**Preview (all drawers unlocked):** https://oliviainaloha11-dev.github.io/advent-for-mom/?preview=true

## How it works

- **Unlocking:** a drawer opens on or after its day in December, using the visitor's own device date. Everything stays open through January. Tapping a locked drawer shows "not yet ✨ come back on December N".
- **Remembering opened drawers:** opened drawers stay pulled out on later visits. This uses `localStorage` and fails quietly if storage is unavailable.
- **Preview mode:** `?preview=true` unlocks every drawer and saves nothing, so it is safe for testing.
- **Snow:** a gentle snowfall with an on/off toggle. It is off by default if the device asks for reduced motion, and so are the drawer animations.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page structure, link-preview (Open Graph) tags, favicon links |
| `style.css` | All styling: the house, drawers, card, snow toggle, layouts for different screen sizes |
| `script.js` | Date and unlock logic, drawer animation, the card pop-up, snowfall |
| `days.js` | **All the content.** One entry per day |
| `og-image.png` | 1200×630 image shown when the link is shared |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Browser tab and home-screen icons |

Plain HTML, CSS and JavaScript. No frameworks and no build step.

**Not published** (kept in `dev/`, which `.gitignore` leaves out of the repo):

| File | What it's for |
| --- | --- |
| `dev/og-image-source.html` | The page `og-image.png` was drawn from. Open it in Chrome and screenshot it at 1200×630 to remake the image. |
| `dev/verify-quotes.js` | Checks every passage in `days.js` word for word against Project Gutenberg texts: `node dev/verify-quotes.js <folder of pg<ID>.txt files>`. The book IDs are listed in the script. |

Local folder: `~/Desktop/claude/advent-for-mom/`.

## Editing the content

Everything shown in the cards lives in `days.js`. Each day looks like this:

```js
{
  day: 24,
  title: "To Mom",
  poem: `Line one
Line two`,
  lang: "ko",      // "en" or "ko" (Korean uses Noto Serif KR with roomier line spacing)
  author: ""       // shown as "— Author, Source"; leave "" to hide it
}
```

- Line breaks inside the backticks are kept exactly as typed.
- `…` marks a skipped part of a passage.
- **Day 24 is still a placeholder** until the letter is written.

## The passages

Days 1–23 are short excerpts from public-domain works, all published before 1929. Sources include Charles Dickens's *A Christmas Carol*, Louisa May Alcott's *Little Women* and L. M. Montgomery's *Anne of Green Gables*. There are also poems by Longfellow, Dickinson, Stevenson, Frost, Emerson, Whittier, Scott and Clement Clarke Moore, plus passages from Washington Irving and Shakespeare.

Every passage was checked word for word against the Project Gutenberg text of its source. If you edit or add a passage, quote it from a trusted edition rather than from memory.

## Updating the live site

The site is served by GitHub Pages from the `main` branch, root folder. To publish a change:

```sh
git add .
git commit -m "Describe the change"
git push
```

The live site updates about a minute after the push.

## Checking it locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000/?preview=true.

The layout is built for phones (Samsung Internet and Chrome on Android) as well as laptops. It was checked at 360, 412, 768 and 1440 px wide.

---

made by olivia
