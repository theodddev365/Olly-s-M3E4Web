![Olly's M3E4Web promotional render](./assets/images/render.png)

# Olly's M3E4Web

**Make the web expressive.**

An open-source Material 3 Expressive-inspired UI framework for the web.

[![License](https://img.shields.io/github/license/theodddev365/Olly-s-M3E4Web?style=for-the-badge)](https://github.com/theodddev365/Olly-s-M3E4Web/blob/main/LICENSE)
[![Version](https://img.shields.io/badge/version-BETA--0.0.2-blue?style=for-the-badge)](https://github.com/theodddev365/Olly-s-M3E4Web/releases)
[![GitHub Stars](https://img.shields.io/github/stars/theodddev365/Olly-s-M3E4Web?style=for-the-badge&logo=github)](https://github.com/theodddev365/Olly-s-M3E4Web/stargazers)
[![Last Commit](https://img.shields.io/github/last-commit/theodddev365/Olly-s-M3E4Web?style=for-the-badge)](https://github.com/theodddev365/Olly-s-M3E4Web/commits/main)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS](https://img.shields.io/badge/CSS-663399?style=for-the-badge&logo=css&logoColor=white)

**Try it:** [Open the M3E4Web test page](https://raw.githack.com/theodddev365/Olly-s-M3E4Web/main/test.html)

---

## 🎨 What is M3E4Web?

Olly's M3E4Web is an open-source web UI framework inspired by Google's Material 3 Expressive design language.

It brings expressive shapes, dynamic colour, typography, animations and interactive components to standard HTML-based applications.

Built with familiar web technologies, M3E4Web is designed to integrate into websites, web applications and environments such as Nova.

You don't need a complicated build system or a JavaScript framework to get started.

**Expressiveness is a choice.** M3E4Web provides conventional Material-inspired components alongside optional expressive styling and interactions. You decide how expressive your interface should be.

---

## ✨ Features

- Material 3 Expressive-inspired design
- Google Sans Flex typography
- Material Symbols Sharp icon font
- Material-style dynamic colour tokens
- Light and dark themes
- High-contrast and medium-contrast theme variants
- Multiple button styles and sizes
- Optional expressive button animations
- Floating action buttons in multiple sizes
- Icon buttons
- Custom switches
- SVG shape assets with automatic loading
- Interactive sliders
- PopDown menus with nested menu support
- Segmented buttons
- Snackbars with action buttons
- Android-style ripple effects
- Optional haptic feedback on supported devices
- CSS-first integration
- CDN delivery through jsDelivr

---

## 🚀 Getting started

M3E4Web works with standard HTML, CSS and JavaScript.

### Installation

Add the framework stylesheet and JavaScript to your HTML document:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/theodddev365/Olly-s-M3E4Web@latest/styles.css">
<script src="https://cdn.jsdelivr.net/gh/theodddev365/Olly-s-M3E4Web@latest/script.js" defer></script>
```

The main stylesheet automatically imports `fallback.css`, which provides fallback colour tokens. You don't need to include it separately.

> **Tip:** `@latest` follows the latest published release. Use `@main` if you want the latest committed code instead.

### Your first M3E4Web page

```html
<!DOCTYPE html>
<html lang="en">
<head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>My M3E4Web App</title>

      <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/theodddev365/Olly-s-M3E4Web@latest/styles.css">
      <script src="https://cdn.jsdelivr.net/gh/theodddev365/Olly-s-M3E4Web@latest/script.js" defer></script>
</head>
<body>
      <h1>Hello, world!</h1>
      <p>Powered by M3E4Web.</p>

      <button class="btn filled" data-ripple="filled">
            Get started
      </button>
</body>
</html>
```

---

## 🧩 Components

### Buttons

M3E4Web provides five main button styles:

| Class | Description |
|---|---|
| `btn filled` | Filled primary button |
| `btn tonal` | Tonal button |
| `btn outlined` | Outlined button |
| `btn text` | Text button |
| `btn elevated` | Elevated button |

**Example:**

```html
<button class="btn filled" data-ripple="filled">Filled</button>
<button class="btn tonal" data-ripple="tonal">Tonal</button>
<button class="btn outlined" data-ripple="outlined">Outlined</button>
<button class="btn text" data-ripple="text">Text</button>
<button class="btn elevated" data-ripple="elevated">Elevated</button>
```

### Button shapes

Add the `square` class to give a button a squarer shape:

```html
<button class="btn filled square" data-ripple="filled">
      Square button
</button>
```

### Button sizes

M3E4Web provides four additional button size classes:

| Class | Description |
|---|---|
| No size class | Compact |
| `small` | Small |
| `default` | Default |
| `large` | Large |
| `xlarge` | Extra large |

**Example:**

```html
<button class="btn filled">Compact</button>
<button class="btn filled small">Small</button>
<button class="btn filled default">Default</button>
<button class="btn filled large">Large</button>
<button class="btn filled xlarge">Extra large</button>
```

### Expressive buttons

Expressive interactions are optional. Add `exp` alongside one or both expressive animation classes:

```html
<button class="btn filled exp expressive-round" data-ripple="filled">
      Rounded interaction
</button>

<button class="btn filled exp expressive-expand" data-ripple="filled">
      Expanding interaction
</button>

<button class="btn filled exp expressive-round expressive-expand" data-ripple="filled">
      Combined interaction
</button>
```

Available expressive classes:

- `expressive-round` — animates the button's corner radius.
- `expressive-expand` — animates the button's horizontal padding.
- `exp` — enables the expressive transitions.

These classes can be combined with button styles, shapes and size classes.

### Icon buttons

Use Material Symbols Sharp for icon buttons:

```html
<button class="btn filled icon-btn" data-ripple="filled" aria-label="Add">
      <span class="material-symbols-sharp">add</span>
</button>
```

Icon buttons also support `tonal`, `outlined`, `text`, `square` and expressive styling.

### Floating action buttons

Floating action buttons use the `fab` class for their base styling.

**Important:** `fab-small` and `fab-large` are size modifiers. They do not replace `fab`. Always include `fab` when creating a small or large FAB.

```html
<button class="btn fab" data-ripple="filled" aria-label="Add">
      <span class="material-symbols-sharp">add</span>
</button>

<button class="btn fab fab-small" data-ripple="filled" aria-label="Create">
      <span class="material-symbols-sharp">add</span>
</button>

<button class="btn fab fab-large" data-ripple="filled" aria-label="Create">
      <span class="material-symbols-sharp">add</span>
</button>
```

### Extended FAB

Extended FABs use their own `fab-extended` class:

```html
<button class="btn fab-extended" data-ripple="filled">
      <span class="material-symbols-sharp">edit</span>
      Create
</button>
```

### Expressive FABs

Expressive styling can also be applied to FABs:

```html
<button class="btn fab exp expressive-round" data-ripple="filled" aria-label="Add">
      <span class="material-symbols-sharp">add</span>
</button>

<button class="btn fab fab-large exp expressive-round" data-ripple="filled" aria-label="Add">
      <span class="material-symbols-sharp">add</span>
</button>

<button class="btn fab-extended exp expressive-round" data-ripple="filled">
      <span class="material-symbols-sharp">edit</span>
      Create
</button>
```

---

### Switches

M3E4Web includes a custom HTML element: `<m3e-switch>`.

```html
<m3e-switch></m3e-switch>
<m3e-switch checked></m3e-switch>
<m3e-switch disabled></m3e-switch>
<m3e-switch checked disabled></m3e-switch>
<m3e-switch label="Example switch"></m3e-switch>
```

#### Custom icons

Use `icon`, `iconChecked` and `iconUnchecked` to customise the switch icons:

```html
<m3e-switch checked icon="check"></m3e-switch>

<m3e-switch
      iconChecked="check"
      iconUnchecked="close">
</m3e-switch>

<m3e-switch
      checked
      iconChecked="light_mode"
      iconUnchecked="dark_mode">
</m3e-switch>
```

The switch supports:

- Mouse and touch interaction
- Keyboard activation
- Checked and unchecked states
- Disabled states
- Optional labels
- Custom icons
- Accessible switch roles and state attributes

It also emits a `change` event with the updated state in `event.detail.checked`:

```javascript
document.querySelector("m3e-switch").addEventListener("change", event => {
      console.log(event.detail.checked);
});
```

---

### Shapes

M3E4Web includes a collection of SVG shapes.

Use the `shape` class followed by the shape name:

```html
<div class="shape circle"></div>
<div class="shape square"></div>
```

#### Shape colours

Add `secondary` to use the secondary colour:

```html
<div class="shape circle"></div>
<div class="shape square secondary"></div>
```

Shapes inherit their colour through `currentColor` and automatically load their SVG assets from the framework's shape directory.

The shape loader currently scans for shapes during initialisation. Make sure shape elements exist in the document before the framework script runs.

---

### Sliders

M3E4Web includes interactive pointer-based sliders.

The slider's class list defines its minimum, maximum and associated JavaScript variable:

```html
<div class="slider 0 50 volume"></div>
```

In this example:

- `0` is the minimum value.
- `50` is the maximum value.
- `volume` is the associated variable name.

The value is stored on `window`:

```javascript
window.volume = 25;
```

The slider emits an `input` event containing its current value:

```javascript
document.querySelector(".slider").addEventListener("input", event => {
      console.log(event.detail.value);
});
```

#### Thick sliders

Add `thick` to change the slider's appearance:

```html
<div class="slider 0 50 volume thick"></div>
```

---

### PopDown menus

PopDown menus are floating menus that position themselves around their trigger.

M3E4Web uses two attributes to connect a trigger to its menu:

- `host` identifies the menu that a trigger controls.
- `name` identifies the menu itself.

The trigger also requires `aria-expanded` to communicate and control its expansion state.

```html
<button
      class="btn tonal"
      host="main-menu"
      aria-expanded="false">
      Open menu
</button>

<div class="popdown" name="main-menu">
      <button class="popdown-item" data-ripple="text">Settings</button>
      <button class="popdown-item" data-ripple="text">About</button>
      <button class="popdown-item" data-ripple="text">Help</button>
</div>
```

The framework handles the interaction without requiring individual JavaScript event handlers for each menu.

#### Nested PopDown menus

A menu item can also act as a trigger for another PopDown:

```html
<div class="popdown" name="main-menu">
      <button class="popdown-item" data-ripple="text">
            Settings
      </button>

      <button
            class="popdown-item"
            data-ripple="text"
            host="sub-menu"
            aria-expanded="false">
            More options
      </button>
</div>

<div class="popdown" name="sub-menu">
      <button class="popdown-item" data-ripple="text">Option one</button>
      <button class="popdown-item" data-ripple="text">Option two</button>
</div>
```

PopDown functionality includes:

- Automatic positioning
- Viewport boundary handling
- Click-outside dismissal
- Escape-key dismissal
- Nested menus
- Animated opening and closing

---

### Segmented buttons

Segmented buttons allow users to select between multiple options.

```html
<div class="seg-btn" name="selectedOption">
      <div class="active" data-ripple="text">One</div>
      <div data-ripple="text">Two</div>
      <div data-ripple="text">Three</div>
</div>
```

The selected option receives the `active` class.

A `name` attribute identifies the segmented button group.

---

### Snackbars

Snackbars provide temporary messages and can include action buttons.

Connect a trigger to a snackbar using matching `host` and `name` attributes.

The trigger requires `aria-expanded="false"` for the framework to initialise the interaction correctly.

```html
<button
      class="btn outlined exp expressive-round"
      data-ripple="outlined"
      host="snackbar"
      aria-expanded="false">
      Show snackbar
</button>

<div class="snackbar" name="snackbar">
      Message text

      <div class="actions">
            <button data-ripple="text">Action 1</button>
            <button data-ripple="text">Action 2</button>
      </div>
</div>
```

Snackbars support:

- Hosted triggers
- Animated appearance
- Action buttons
- Material-style inverse surface colours

---

### Ripple effects

Add `data-ripple` to supported elements to enable Android-style ripple feedback:

```html
<button class="btn filled" data-ripple="filled">
      Click me
</button>
```

Available ripple variants:

| Value | Ripple colour |
|---|---|
| `filled` | On-primary |
| `tonal` | On-secondary-container |
| `outlined` | On-surface |
| `elevated` | On-surface |
| `text` | On-surface |
| `icon` | On-surface |

Ripple effects respond to pointer interactions, including release and cancellation. On supported devices, the framework also attempts short vibration feedback.

---

## 🎨 Theming

M3E4Web uses Material-style colour tokens.

Examples include:

```css
var(--md-sys-color-primary)
var(--md-sys-color-on-primary)
var(--md-sys-color-primary-container)
var(--md-sys-color-on-primary-container)

var(--md-sys-color-background)
var(--md-sys-color-on-background)

var(--md-sys-color-surface)
var(--md-sys-color-on-surface)

var(--md-sys-color-secondary)
var(--md-sys-color-outline)
var(--md-sys-color-outline-variant)
```

The framework's `fallback.css` provides fallback theme values, including light and dark colour schemes.

You can use the same tokens in your own CSS:

```css
.my-component {
      background: var(--md-sys-color-primary-container);
      color: var(--md-sys-color-on-primary-container);
}
```

### Design resources

- [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/) — Create and customise Material colour schemes.
- [Material Symbols Sharp](https://fonts.google.com/icons) — Browse Google's icon collection.

---

## ⚛️ Framework compatibility

M3E4Web is built around standard web technologies.

| Technology | Compatibility |
|---|---|
| HTML | Yes |
| CSS | Yes |
| JavaScript | Yes |
| React | Yes |
| Vue | Yes |
| Angular | Yes |
| Nova | Yes |

M3E4Web does not require React or another JavaScript framework.

> **Note:** Components initialised by the framework's JavaScript loader may need explicit reinitialisation when rendered dynamically by another framework.

---

## 📦 Project structure

```text
Olly-s-M3E4Web/
├── assets/
│   ├── images/
│   └── shapes/
├── css/
├── examples/
├── docs/
├── fallback.css
├── styles.css
├── script.js
├── README.md
└── LICENSE
```

---

## 🧪 Release status

**BETA-0.0.2**

M3E4Web is currently in early beta development.

During this stage:

- Components and APIs may change.
- New features may be introduced.
- Existing functionality may be refined.
- Documentation may be expanded.

Use the framework with this in mind when building projects intended for long-term use.

---

## 🤝 Contributing

Contributions, suggestions and bug reports are welcome.

If you find an issue or have an idea for a new component, feel free to open an issue or submit a pull request on GitHub.

Please keep contributions consistent with the project's design philosophy and coding conventions.

---

## 📜 Licence

Olly's M3E4Web is licensed under the Mozilla Public License 2.0 (MPL-2.0).

See [LICENSE](LICENSE) for the full licence.

---

**Olly's M3E4Web — Make the web expressive. 🎨**

[GitHub Repository](https://github.com/theodddev365/Olly-s-M3E4Web)

