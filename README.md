# ArthurX VFX

Standalone Web Components that react like anime. At rest they are clean, ordinary controls. Use one and it squashes and overshoots on springs, and throws drawn effects around itself: smoke puffs, impact bursts, crystal chips, slashes, splashes and smoke rings, with manga sound-effect lettering (ドン!, カチッ, ズザッ).

Every effect is drawn in code on one canvas over the page. The lettering is stored as traced vector paths, and the toggle is 43 painted frames; both live inside the component files, so there is nothing else to fetch. Zero runtime dependencies, zero build step required, MIT licensed.

## Components (12 demos across 11 elements)

| Component | Element | What happens |
|---|---|---|
| [Button](button/) | `<arthurx-button>` | Press and it squashes flat. Let go and it inverts for one frame, a burst goes off behind it, clouds roll off the corners and ドン! lands. `done()` puts a check on it. The secondary variant (`variant="secondary"`) is a small squash and three wedges. |
| [Toggle](toggle/) | `<arthurx-toggle>` | A drawn animation: the knob smears across, slams into the end and throws up a splash, and the track floods and settles. |
| [Slider](slider/) | `<arthurx-slider>` | The thumb stretches into a teardrop and lags on a spring. Drag fast and cumulus rolls up behind it; let go and a crescent flies on ahead. |
| [Checkbox](checkbox/) | `<arthurx-checkbox>` | Two crescents swing round the box, crystals fly, the tick draws itself, ズザッ in dotted letters. |
| [Radio](radio/) | `<arthurx-radio>` | The dot springs in, a fan of wedges, two puffs and a hollow ポン. |
| [Input](input/) | `<arthurx-input>` | Every key kicks up dust where the caret is. |
| [Tabs](tabs/) | `<arthurx-tabs>` | The raised tab slides, stretching, and lands with wedges and a puff. |
| [Progress](progress/) | `<arthurx-progress>` | A storm cloud rides the leading edge, pebbles lift off the ground, ゴゴゴゴ; at the end a burst, ドン! and a check. |
| [Rating](rating/) | `<arthurx-rating>` | Stars pop in one after another; five gets a burst. |
| [Toast](toast/) | `<arthurx-toast>` | Streaks in as a smear, lands in dust with ズザッ, wobbles and leaves by shrinking. |
| [Tooltip](tooltip/) | `<arthurx-tooltip>` | The hint springs out like a speech bubble with puffs and カチッ. |

## Visual Identity & Theming

White paper, two-tone effects (white, lavender and a violet line), pink accents, and an impact burst on every confirm. Control styles use `--ax-*` CSS variables (`--ax-ink`, `--ax-card`, `--ax-pri`, `--ax-acc`, `--ax-soft`, `--ax-bw`, `--ax-r`, `--ax-sh`, etc.), so overriding `:root { --ax-acc: ... }` in your stylesheet customizes every component cleanly.

## Run the Demo Website Locally

```sh
node tools/serve.mjs
# or: npm run serve
# open http://localhost:8000/
```

That opens the ArthurX VFX landing page and component gallery at `/` (and `/gallery/`), plus individual component docs & playgrounds at `/button/`, `/toggle/`, etc.

## Installation & Usage

### Option 1: Plain Script Tag (Drop-in)

Copy any component `.js` file into your project and load it with a `<script>` tag:

```html
<script src="arthurx-vfx/button/button.js"></script>
<arthurx-button>Confirm</arthurx-button>

<script src="arthurx-vfx/toggle/toggle.js"></script>
<arthurx-toggle label="Notifications"></arthurx-toggle>

<script src="arthurx-vfx/progress/progress.js"></script>
<arthurx-progress label="Uploading"></arthurx-progress>   <!-- then el.set(0.4) -->
```

### Option 2: ES Module / Local Package Import

Install or link the local `ArthurX-VFX` folder in any project and import individual components or the full barrel:

```js
import 'arthurx-vfx/button';
import 'arthurx-vfx/toggle';
// or register all eleven custom elements:
import 'arthurx-vfx';
```

Each folder's README lists the attributes, properties, CSS parts, and events. The value controls (`toggle`, `slider`, `checkbox`, `radio`, `input`, `rating`) work inside a `<form>` via `ElementInternals` like native inputs.

**How the files share:** Each component file carries its own copy of the core (springs, the effects layer, the lettering, about 40 KB). The first one loaded sets `window.ArthurXFX` and the others reuse it, so any mix of them on a page shares one canvas and one animation loop. The toggle is about 500 KB because its 43 frames are embedded inside it.

For AI coding agents, [llms.txt](llms.txt) lists every file and usage pattern.

## Authoring Custom VFX Controls

`skills/arthurx-vfx/` contains the authoring guide and utilities:

- `SKILL.md` is the workflow and animation rules.
- `core.js` is the shared core every component is built on.
- `starter.html` is the smallest whole example, a like button.
- `look.mjs` pauses the clock, steps a reaction to chosen moments, and saves frames side by side.

[making-of/](making-of/) documents how the painted lettering paths and toggle sprite sheet were produced.

## Working on This Repository

- `core.js` is the source of the shared core. After editing it, run `node tools/build.mjs` (or `npm run build`), which stamps it into every component file (between the `// >>> arthurx core` markers) and into `skills/arthurx-vfx/core.js`. `node tools/build.mjs --check` exits 1 if any file is out of date.
- `art/words/` holds the six painted sound-effect words. `tools/trace.py` traces them into paths and writes them into `core.js` (`uv run --with potracer --with pillow --with numpy python tools/trace.py`).
- `toggle/frames.webp` is the toggle's sprite sheet (43 frames, 8 across, 300 by 325 each). The build writes it into `toggle/toggle.js`.
- `node tools/test.mjs` (with `npm run serve` running, or auto-starting/targeting a URL) drives every control with real touch and key events at mobile and desktop widths, verifies form values, checks for horizontal scroll and runtime exceptions, and exits 1 on failure. `node tools/shot.mjs URL OUT W H SCALE` captures screenshots. Both require Chrome/Chromium/Edge (`CHROME=...` if installed in a custom path).

## Limits

- **Checked in headless Chromium** with real touch, mouse, and key events.
- **The effects canvas sits on top of everything** at the highest z-index and ignores pointer events (`pointer-events: none`). Effects can fly over modals or sticky headers.
- **Effects behind a control are drawn inside it** (the button's and progress bar's bursts, the five-star burst) and are clipped if a parent sets `overflow: hidden`.
- **Reduced motion** (`prefers-reduced-motion: reduce`) turns every effect off while preserving springs and state changes.

## License

MIT License. See [LICENSE](LICENSE) for full license terms and original copyright attribution.
