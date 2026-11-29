// ArthurX VFX barrel entry point: registers all eleven <arthurx-*> custom elements
// and exports the shared window.ArthurXFX runtime.
import './button/button.js';
import './toggle/toggle.js';
import './slider/slider.js';
import './checkbox/checkbox.js';
import './radio/radio.js';
import './input/input.js';
import './tabs/tabs.js';
import './progress/progress.js';
import './rating/rating.js';
import './toast/toast.js';
import './tooltip/tooltip.js';

export const ArthurXFX = typeof window !== 'undefined' ? window.ArthurXFX : undefined;
export default ArthurXFX;
