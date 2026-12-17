![Olly's M3E4Web promotional render](./assets/images/render.png)

# Olly's M3E4Web

**Make the web expressive.**

Olly's M3E4Web is a vanilla HTML, CSS and JavaScript UI framework inspired by Material 3 Expressive. It provides themed buttons, FABs, menus, switches, sliders, shapes, progress indicators and interaction effects without a build step or front-end framework.

![Version](https://img.shields.io/npm/v/ollys-m3e4web?style=for-the-badge)
![Version](https://img.shields.io/badge/version-BETA-0.1.0-blue?style=for-the-badge)
![Downloads](https://img.shields.io/npm/dm/ollys-m3e4web?style=for-the-badge&color=CB3837)
![Last Commit](https://img.shields.io/github/last-commit/theodddev365/Olly-s-M3E4Web?style=for-the-badge)
![GitHub Stars](https://img.shields.io/github/stars/theodddev365/Olly-s-M3E4Web?style=for-the-badge)
[![License](https://img.shields.io/github/license/theodddev365/Olly-s-M3E4Web?style=for-the-badge)](https://github.com/theodddev365/Olly-s-M3E4Web/blob/main/LICENSE)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![CSS](https://img.shields.io/badge/CSS-663399?style=for-the-badge&logo=css&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)

[Open the test page](https://raw.githack.com/theodddev365/Olly-s-M3E4Web/main/test.html)

## Use M3E4Web

M3E4Web uses ordinary HTML files. Add the base stylesheet and framework script to your page.

```html
<link rel="stylesheet" href="./styles.css">
<script src="./script.js" defer></script>
```

For a local project, keep `styles.css`, `fallback.css`, `script.js`, the `assets` directory and any component files in the same project structure.

The stylesheet imports `fallback.css` for fallback colour tokens. The framework uses Google Sans Flex and Material Symbols Sharp through the font imports in the stylesheet.

## Buttons

```html
<button class="btn filled" data-ripple="filled">Filled</button>
<button class="btn tonal" data-ripple="tonal">Tonal</button>
<button class="btn outlined" data-ripple="outlined">Outlined</button>
<button class="btn text" data-ripple="text">Text</button>
<button class="btn elevated" data-ripple="elevated">Elevated</button>
```

Add `square`, `small`, `default`, `large`, or `xlarge` for button variations. Add `exp expressive-round` or `exp expressive-expand` for expressive interaction behavior.

## Floating action buttons

```html
<button class="btn fab" data-ripple="filled" aria-label="Add">
      <span class="material-symbols-sharp">add</span>
</button>
```

Use `fab-small` or `fab-large` with the base `fab` class. Extended FABs use `fab-extended`.

## Host-targeted FAB menus

A FAB menu connects a host button to a `div.fab-menu` through matching `host` and `name` attributes. The menu accepts direct child buttons without an action class.

```html
<button class="btn fab" host="create-menu" aria-label="Open create menu">
      <span class="material-symbols-sharp">add</span>
</button>

<div class="fab-menu" name="create-menu" aria-label="Create options">
      <button type="button">Write</button>
      <button type="button">Photo</button>
      <button type="button">Task</button>
</div>
```

The host FAB becomes the toggle. Its plus icon morphs into an X. The menu fans out from the host, closes when the user clicks outside or presses Escape, and chooses above or below placement based on available viewport space. When it opens above the host, it uses an 8px gap.

## Progress indicators

Progress indicators use the `progress` class with `linear` or `circular` variants.

```html
<div class="progress linear" value="65" max="100" aria-label="Upload progress"></div>
<div class="progress circular" value="65" max="100" aria-label="Upload progress"></div>
<div class="progress linear indeterminate" aria-label="Loading"></div>
<div class="progress linear indeterminate wave" aria-label="Loading"></div>
<div class="progress circular indeterminate morph" aria-label="Loading"></div>
```

The `value` and `max` attributes control determinate progress. The component observes attribute changes and updates its accessible state. The animation classes are `indeterminate`, `wave` and `morph`.

## Switches

```html
<m3e-switch></m3e-switch>
<m3e-switch checked></m3e-switch>
<m3e-switch disabled></m3e-switch>
<m3e-switch label="Example switch"></m3e-switch>
```

Switches support keyboard interaction, disabled state, labels and custom icons.

```html
<m3e-switch checked iconChecked="light_mode" iconUnchecked="dark_mode"></m3e-switch>
```

## Shapes

Shapes load SVG assets from `assets/shapes`.

```html
<div class="shape circle"></div>
<div class="shape square secondary"></div>
```

The `shape` class is reserved for SVG shape rendering. Progress indicators use `morph` rather than `shape` for their morphing loading variant.

## Sliders

A slider uses its class list to define its minimum, maximum and global value name.

```html
<div class="slider 0 50 volume"></div>
```

The example creates a slider from 0 to 50 and stores its value as `window.volume`. Slider changes emit an `input` event with the current value in `event.detail.value`.

## PopDown menus

PopDown menus use matching `host` and `name` attributes.

```html
<button class="btn tonal" host="main-menu" aria-expanded="false">
      Open menu
</button>

<div class="popdown" name="main-menu">
      <button class="popdown-item">Settings</button>
      <button class="popdown-item">About</button>
</div>
```

The framework handles positioning, nested menus, click-outside dismissal and Escape-key dismissal.

## Snackbars

```html
<button class="btn outlined" host="notice" aria-expanded="false">
      Show snackbar
</button>

<div class="snackbar" name="notice">
      Message text
      <div class="actions">
            <button>Undo</button>
      </div>
</div>
```

## Ripple effects

Add `data-ripple` to an interactive element.

```html
<button class="btn filled" data-ripple="filled">Click me</button>
```

Supported values include `filled`, `tonal`, `outlined`, `elevated`, `text` and `icon`.

## Colour tokens

Use the existing Material-style tokens in custom components instead of introducing a separate colour system.

```css
.custom-element {
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
}
```

Common tokens include `primary`, `on-primary`, `primary-container`, `on-primary-container`, `secondary`, `surface`, `on-surface`, `background`, `on-background`, `outline` and `outline-variant`.

## Project files

```text
OllysM3E4Web/
├── assets/
│   ├── images/
│   └── shapes/
├── fallback.css
├── styles.css
├── script.js
├── test.html
├── LICENSE
└── README.md
```

## Browser support

The framework uses standard HTML, CSS and JavaScript APIs. It does not require React, Vue, Angular, TypeScript or a build tool.

## Development status

M3E4Web is in beta. Component APIs and visual details may change as the library develops.

## Licence

Olly's M3E4Web is licensed under the Mozilla Public License 2.0. See [LICENSE](LICENSE) for the full licence.
