# ArthurX VFX

**Anime-inspired Web Components with spring physics and hand-drawn canvas VFX.**

At rest, every control is clean and minimal. Interact with one and it squashes and overshoots on springs while throwing drawn effects across the page: smoke puffs, impact bursts, crystal shards, crescent slashes, water splashes, and manga sound-effect lettering (`ドン!`, `カチッ`, `ズザッ`, `ポン`, `シュッ`, `ゴゴゴゴ`).

- **11 Standalone Web Components** (12 interactive demos)
- **Zero Runtime Dependencies** & **Zero Build Step Required**
- **Single-File Drop-in or ES Module Import** (`import 'arthurx-vfx'`)
- **Native Form Integration** via `ElementInternals` (`FormData` ready)
- **CSS Token Theming** (`--ax-*`) & **`prefers-reduced-motion`** support

---

## Quick Start

Clone and run the standalone demo website locally:

```sh
git clone https://github.com/siril0202/ArthurX-VFX.git
cd ArthurX-VFX
node tools/serve.mjs
# or: npm run serve
```

Open `http://127.0.0.1:8000/` to explore:
- **Landing Page & Playground** (`/`) — Hero interactive preview, live `--ax-*` theme presets, category-filtered gallery, copyable HTML/import snippets, and a live `FormData` form playground.
- **Full Component Grid** (`/gallery/`) — All 12 demos side by side.
- **Individual Component Pages** (`/button/`, `/toggle/`, `/slider/`, etc.) — Isolated demos with copyable snippets and `?embed=1` support.
- **Lettering Lab** (`/making-of/lettering.html`) — Traced vector katakana word breakdown (`solid`, `hollow`, `dotted`).

---

## Components (12 Demos Across 11 Elements)

| Component | Custom Element | What Happens |
|---|---|---|
| [Button](button/) | `<arthurx-button>` | Press and it squashes flat. Release and it inverts for one frame, a burst goes off behind it, clouds roll off the corners, and ドン! lands. `el.done()` lands a check mark. `variant="secondary"` is a subtle squash with accent wedges. |
| [Toggle](toggle/) | `<arthurx-toggle>` | A 43-frame drawn animation: the knob smears across, slams into the end, throws up a splash crown, and the track floods and settles. |
| [Slider](slider/) | `<arthurx-slider>` | The thumb stretches into a teardrop and lags on a spring. Drag fast for rolling cumulus behind it; release at speed to launch a crescent ahead. |
| [Checkbox](checkbox/) | `<arthurx-checkbox>` | Two crescents swing around the box, crystal shards fly, the tick draws itself, and ズザッ lands in screentone letters. |
| [Radio](radio/) | `<arthurx-radio>` | The picked dot springs in with a fan of wedges, two smoke puffs, and a hollow ポン. |
| [Input](input/) | `<arthurx-input>` | Focus throws corner wedges; every keystroke kicks up dust and occasional shards from the caret position. |
| [Tabs](tabs/) | `<arthurx-tabs>` | The raised tab indicator slides and stretches to the selected tab, landing with wedges, speed lines, and puffs. |
| [Progress](progress/) | `<arthurx-progress>` | A storm cloud rides the leading edge, pebbles lift off the ground, and ゴゴゴゴ rumbles; completion fires `arthurx:done` with a burst, ドン!, and check mark. |
| [Rating](rating/) | `<arthurx-rating>` | Stars pop in sequentially with wedges and ポン; picking 5 stars triggers a full impact burst. |
| [Toast](toast/) | `<arthurx-toast>` | Streaks in as a smear, skids to a stop in dust with ズザッ, wobbles, and shrinks away. |
| [Tooltip](tooltip/) | `<arthurx-tooltip>` | The speech-bubble hint springs out with puffs, a ring, and a hollow カチッ. |

---

## Installation & Usage

### Option 1: Plain `<script>` Tag (Drop-in)

Copy any single component `.js` file into your project and load it directly:

```html
<script src="arthurx-vfx/button/button.js"></script>
<arthurx-button>Confirm</arthurx-button>

<script src="arthurx-vfx/toggle/toggle.js"></script>
<arthurx-toggle label="Notifications"></arthurx-toggle>

<script src="arthurx-vfx/progress/progress.js"></script>
<arthurx-progress label="Uploading"></arthurx-progress>
<script>
  document.querySelector('arthurx-progress').set(0.4);
</script>
```

### Option 2: ES Module / Package Import

Install or link `ArthurX-VFX` in your project (Vite, Next.js, Astro, or native ESM) and import individual controls or the entire suite:

```js
import 'arthurx-vfx/button';
import 'arthurx-vfx/toggle';

// Or register all eleven <arthurx-*> elements at once:
import 'arthurx-vfx';
```

### Shared Core Architecture

Each component file carries a self-contained copy of the shared core (~40 KB; `toggle.js` is ~500 KB due to its embedded 43-frame sprite sheet). The first component loaded initializes `window.ArthurXFX`, and any subsequent components reuse the same single overlay canvas and `requestAnimationFrame` loop.

Value controls (`toggle`, `slider`, `checkbox`, `radio`, `input`, `rating`) implement `formAssociated = true` via `ElementInternals`, so `new FormData(form)` captures their values automatically.

---

## Visual Identity & CSS Tokens

Override any `--ax-*` CSS variable on `:root` or a parent container to customize colors and geometry:

| Variable | Default | Purpose |
|---|---|---|
| `--ax-ink` | `#1d1a4a` | Outlines, borders, text, and inverted impact frame |
| `--ax-card` | `#ffffff` | Control surface fill |
| `--ax-soft` | `#b8b3ff` | Offset hard shadow color |
| `--ax-pri` | `#8f8df7` | Slider track fill, radio dot, rating stars, toast icon |
| `--ax-acc` | `#ff5fa8` | Focus rings, check marks, progress bar fill |
| `--ax-bw` / `--ax-r` | `3.2px` / `15px` | Border width and border radius |
| `--ax-slider-width` | `230px` | Width of `<arthurx-slider>` |
| `--ax-input-width` | `230px` | Width of `<arthurx-input>` |
| `--ax-progress-width` | `280px` | Width of `<arthurx-progress>` |

---

## Development, Build & Testing

- **Stamp shared core into components:** Edit [core.js](core.js) or [toggle/frames.webp](toggle/frames.webp), then run:
  ```sh
  npm run build
  ```
- **Verify sync state:**
  ```sh
  npm run build:check
  ```
- **Run headless browser test suite** (verifies touch, mouse, keyboard, forms, mobile `390px` and desktop `1280px` layouts, and zero runtime errors across all 11 component pages):
  ```sh
  npm test
  ```
- **Capture screenshots / frame sheets:**
  ```sh
  node tools/shot.mjs URL OUT W H SCALE
  ```
- **Re-trace lettering paths** from [art/words/](art/words/):
  ```sh
  uv run --with potracer --with pillow --with numpy python tools/trace.py
  ```

For custom component authoring guidelines and frame-stepping tools, see [skills/arthurx-vfx/SKILL.md](skills/arthurx-vfx/SKILL.md) and [making-of/](making-of/README.md). For AI coding agents, see [llms.txt](llms.txt).

---

## Limits

- **Overlay canvas:** Effects render on a fixed `pointer-events: none` canvas at the top z-index and can fly over modals or sticky headers.
- **Back-layer clipping:** Effects drawn behind a control (button bursts, progress bursts, five-star bursts) live inside the host shadow root and are clipped by ancestor `overflow: hidden`.
- **Reduced motion:** `prefers-reduced-motion: reduce` disables canvas VFX while keeping spring motion and state changes intact.

## License

MIT License. See [LICENSE](LICENSE) for full license terms and attribution.
