# ArthurX Toggle

A switch whose flip is a drawn animation, not a simulation. Turn it on and the knob smears across the track with a torn tail, slams into the end and throws up a splash crown, and the track floods, sloshes and settles with a glint. Turn it off and the dash plays back.

The 43 frames are embedded inside `toggle.js` as one sprite sheet, so there is still only one file to load.

## Run it

```sh
node tools/serve.mjs     # from the ArthurX-VFX folder
# open http://127.0.0.1:8000/toggle/
```

## Use it

```html
<script src="toggle.js"></script>
<arthurx-toggle label="Notifications"></arthurx-toggle>
<arthurx-toggle label="Dark mode" checked name="dark"></arthurx-toggle>
```

Or via ES module import:

```js
import 'arthurx-vfx/toggle';
```

```js
el.addEventListener('change', () => console.log(el.checked));
el.checked = true;    // from code: jumps to the end, no animation
el.flip();            // from code, with the animation
```

| attribute | what it sets | default |
|---|---|---|
| `label` | what a screen reader calls it | Toggle |
| `checked` | on | off |
| `name`, `value` | sent with its form when on, like a checkbox | value `on` |
| `disabled` | can't be flipped | off |

- **It is a `role="switch"` button** inside a shadow root, so Space and Enter flip it and `aria-checked` follows.
- **It takes more room than it looks.** The switch is 108 by 54 pixels, but the drawing is 150 by 162 and the splash rises above it, so the element has a margin of 89 pixels above, 20 below and 21 at the sides. Override `margin` if you know your layout has the room.
- **Only a person flipping it plays the drawing.** Setting `checked` from code goes straight to the end.

## The frames

`toggle/frames.webp` is the sheet (8 across, 300 by 325 pixels each, 346 KB). `node tools/build.mjs` writes it into `toggle.js`.

## Limits

- **It is about 500 KB,** most of it the frames. The other components are about 45 KB.
- **The art is painted,** so the `--ax-*` colours do not reach it.
- **Reduced motion** skips to the last frame.
