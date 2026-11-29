# ArthurX Toast

A notification that streaks in from the left as a smear, with speed lines behind it, lands in a cloud of dust with ズザッ in dotted letters, wobbles, and after a while leaves by shrinking.

## Run it

```sh
node tools/serve.mjs     # from the ArthurX-VFX folder
# open http://127.0.0.1:8000/toast/
```

## Use it

```html
<script src="toast.js"></script>
<arthurx-toast style="position: fixed; left: 24px; bottom: 24px"></arthurx-toast>
```

Or via ES module import:

```js
import 'arthurx-vfx/toast';
```

```js
el.show('Saved successfully!');
el.hide();
el.open;    // true while it is showing
```

| attribute | what it sets | default |
|---|---|---|
| `duration` | seconds it stays | 2.6 |
| `message` | the words when `show()` is given none | Saved successfully! |

- **Put the element where the toast should be.** It is 236 by 56 pixels and keeps that space while hidden; position it yourself, usually fixed in a corner.
- **The message is in a `role="status"` region,** so a screen reader reads it out. The ✕ is a real button.
- **One at a time.** Calling `show()` again replaces the message and plays the arrival again.

## Limits

- **No stack** of several toasts, and no kinds (error, warning). The icon is always the tick.
- **One line.** A long message is cut off with an ellipsis.
