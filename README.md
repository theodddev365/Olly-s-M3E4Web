![Olly's M3E4Web promotional render](./assets/images/render.png)

# Olly's M3E4Web

**Make the web expressive.**
An open-source Material 3 Expressive-inspired UI framework for the web.

[![License](https://img.shields.io/github/license/theodddev365/Olly-s-M3E4Web?style=for-the-badge)](https://github.com/theodddev365/Olly-s-M3E4Web/blob/main/LICENSE)
[![Version](https://img.shields.io/badge/version-BETA--0.0.1-blue?style=for-the-badge)](https://github.com/theodddev365/Olly-s-M3E4Web/releases)
[![GitHub Stars](https://img.shields.io/github/stars/theodddev365/Olly-s-M3E4Web?style=for-the-badge&logo=github)](https://github.com/theodddev365/Olly-s-M3E4Web/stargazers)
[![Last Commit](https://img.shields.io/github/last-commit/theodddev365/Olly-s-M3E4Web?style=for-the-badge)](https://github.com/theodddev365/Olly-s-M3E4Web/commits/main)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS](https://img.shields.io/badge/CSS-663399?style=for-the-badge&logo=css&logoColor=white)

visit the test page:

[Open M3E4Web test page](https://htmlpreview.github.io/?https://github.com/theodddev365/Olly-s-M3E4Web/blob/main/test.html)

---

## 🎨 What is M3E4Web?

Olly's M3E4Web is an open-source web UI framework inspired by Google's Material 3 Expressive design language.

It brings expressive shapes, dynamic colour, typography, animations and interactive components to standard HTML-based applications.

Built with familiar web technologies, M3E4Web is designed to be easy to integrate into websites, web applications and environments such as Nova.

You don't need a complicated build system or a JavaScript framework to get started.

---

## ✨ Features

- Material 3 Expressive-inspired design
- Google Sans Flex typography
- Material Symbols Sharp icon font
- Dynamic colour tokens
- Light and dark themes
- High-contrast and medium-contrast theme variants
- Expressive button styles and animations
- Custom switches
- Shape assets with automatic SVG loading
- Interactive sliders
- PopDown menus with nested menu support
- Segmented buttons
- Android-style ripple effects
- Optional haptic feedback on supported devices
- CSS-first integration
- CDN delivery through jsDelivr

---

## 🚀 Getting started

M3E4Web works with standard HTML, CSS and JavaScript.

### Installation

Add the stylesheet and JavaScript to your HTML document:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/theodddev365/Olly-s-M3E4Web@latest/styles.css">
<script src="https://cdn.jsdelivr.net/gh/theodddev365/Olly-s-M3E4Web@latest/script.js" defer></script>
```

The main stylesheet automatically imports `fallback.css`, which provides the framework's fallback colour tokens. You don't need to include it separately.

> **Tip:** `@latest` follows the latest published release. Use `@main` if you want to load the latest committed code instead.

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

M3E4Web provides several button styles:

| Class | Description |
| :--- | :--- |
| `btn filled` | Filled primary button |
| `btn tonal` | Secondary-container button |
| `btn outlined` | Outlined button |
| `btn text` | Text button |
| `btn elevated` | Elevated button |
| `btn icon-btn` | Icon-only button |
| `btn fab` | Floating action button |
| `btn fab-small` | Small floating action button |
| `btn fab-large` | Large floating action button |
| `btn fab-extended` | Extended floating action button |

#### Example

```html
<button class="btn filled" data-ripple="filled">Filled</button>
<button class="btn tonal" data-ripple="tonal">Tonal</button>
<button class="btn outlined" data-ripple="outlined">Outlined</button>
<button class="btn text" data-ripple="text">Text</button>
<button class="btn elevated" data-ripple="elevated">Elevated</button>
```

### Expressive buttons

Add `exp` and an expressive animation class to enable expressive interactions:

```html
<button class="btn filled exp expressive-round" data-ripple="filled">
  Expressive
</button>
<button class="btn filled exp expressive-expand" data-ripple="filled">
  Expand
</button>
```

Available expressive classes:
- `expressive-round`
- `expressive-expand`

### Icon buttons

Use **Material Symbols Sharp**:

```html
<button class="btn filled icon-btn" data-ripple="filled" aria-label="Add">
  <span class="material-symbols-sharp">add</span>
</button>
```

### Floating action buttons

```html
<button class="btn fab" data-ripple="icon" aria-label="Create">
  <span class="material-symbols-sharp">add</span>
</button>

<button class="btn fab-extended" data-ripple="icon">
  <span class="material-symbols-sharp">edit</span>
  Create
</button>
```

Additional FAB classes:
- `fab-small`
- `fab-large`
- `fab-extended`

---

### Switches

M3E4Web includes a custom HTML element: `<m3e-switch>`.

```html
<m3e-switch label="Enable feature"></m3e-switch>
<m3e-switch label="Enabled" checked></m3e-switch>
<m3e-switch label="Disabled" disabled></m3e-switch>
```

#### Custom icons

```html
<m3e-switch
  label="Dark mode"
  icon="dark_mode"
  iconChecked="dark_mode"
  iconUnchecked="light_mode">
</m3e-switch>
```

The switch supports:
- Mouse and touch interaction
- `Space` and `Enter` keyboard activation
- Disabled states
- Checked states
- Accessible switch roles and state attributes

It also emits a `change` event with the updated state in `event.detail.checked`:

```javascript
document.querySelector("m3e-switch").addEventListener("change", event => {
  console.log(event.detail.checked);
});
```

---

### Shapes

M3E4Web includes a collection of SVG shapes. Use the `shape` class followed by the shape name:

```html
<div class="shape triangle"></div>
<div class="shape heart"></div>
<div class="shape verysunny"></div>
<div class="shape clover8leaf"></div>
```

Shapes are loaded from the framework's SVG asset directory and automatically inherit the element's text colour through `currentColor`.

#### Shape colours

```html
<div class="shape triangle"></div>
<div class="shape triangle secondary"></div>
```

The framework includes shapes such as:
- Triangle
- Circle
- Heart
- Diamond
- Clover
- Sunny
- Very Sunny
- Ghostish
- Cookie
- Flower
- Puffy
- Pixel Circle

> **Note:** Shape elements should exist in the document before the framework script runs, because the current loader scans for shapes during initialisation.

---

### Sliders

M3E4Web includes an interactive pointer-based slider. The slider's class list defines its minimum, maximum, and associated JavaScript variable:

```html
<div class="slider 0 100 volume"></div>
```

In this example:
- `0` is the minimum.
- `100` is the maximum.
- `volume` is the variable name.

The associated value is stored on `window`:

```javascript
window.volume = 50;
```

The slider emits an `input` event containing its variable name and current value:

```javascript
document.querySelector(".slider").addEventListener("input", event => {
  console.log(event.detail.value);
});
```

#### Thick sliders

Add the `thick` class:

```html
<div class="slider thick 0 100 volume"></div>
```

---

### PopDown menus

PopDown menus provide floating menus that position themselves around their trigger. Connect a button to a menu using matching `host` and `name` attributes:

```html
<button class="btn tonal" host="main-menu" aria-expanded="false">
  Open menu
</button>

<div class="popdown" name="main-menu">
  <button class="popdown-item">Settings</button>
  <button class="popdown-item">About</button>
  <button class="popdown-item">Help</button>
</div>
```

PopDown functionality includes:
- Automatic positioning
- Viewport boundary handling
- Click-outside dismissal
- Escape-key dismissal
- Nested menus
- Animated opening and closing

#### Nested menus

A button inside a PopDown can open another PopDown by using another matching `host` and `name`:

```html
<div class="popdown" name="main-menu">
  <button class="popdown-item" host="sub-menu">
    More options
  </button>
</div>

<div class="popdown" name="sub-menu">
  <button class="popdown-item">Option one</button>
  <button class="popdown-item">Option two</button>
</div>
```

---

### Segmented buttons

Segmented buttons allow users to choose between options:

```html
<div class="seg-btn" name="selectedOption">
  <div value="one" class="active">One</div>
  <div value="two">Two</div>
  <div value="three">Three</div>
</div>
```

The selected option receives the `active` class. When a group has a `name`, its selected value is also stored in `window` under that name.

The framework initialises segmented buttons after the document has loaded.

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
| :--- | :--- |
| `filled` | On-primary |
| `tonal` | On-secondary-container |
| `outlined` | On-surface |
| `elevated` | On-surface |
| `text` | On-surface |
| `icon` | On-surface |

Ripple effects use pointer events and automatically respond to pointer release and cancellation. On supported devices, the framework also attempts a short vibration for tactile feedback.

---

## 🎨 Theming

M3E4Web uses Material-style colour tokens. Examples include:

```css
var(--md-sys-color-primary)
var(--md-sys-color-on-primary)
var(--md-sys-color-background)
var(--md-sys-color-on-background)
var(--md-sys-color-surface)
var(--md-sys-color-on-surface)
var(--md-sys-color-secondary)
var(--md-sys-color-primary-container)
```

The framework's `fallback.css` provides fallback theme values, including light and dark colour schemes. You can use the same tokens in your own CSS:

```css
.my-component {
  background: var(--md-sys-color-primary-container);
  color: var(--md-sys-color-on-primary-container);
}
```

### Design resources

M3E4Web uses resources from Google's Material design ecosystem:

- [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/) — Create, customise and export Material colour schemes for your interface.
- [Material Symbols Sharp](https://fonts.google.com/icons) — Browse Google's Sharp icon collection for use throughout your application.

These resources are useful when creating themes, choosing icons and extending M3E4Web's visual identity.

---

## ⚛️ Framework compatibility

M3E4Web is designed around standard web technologies, so it can be used alongside JavaScript frameworks:

| Technology | Compatibility |
| :--- | :--- |
| HTML | Yes |
| CSS | Yes |
| JavaScript | Yes |
| React | Yes |
| Vue | Yes |
| Angular | Yes |
| Nova | Yes |

M3E4Web does not require React or another framework.

> **Note:** Components that are initialised by the current JavaScript loader may need explicit reinitialisation when rendered dynamically by a framework.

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

**BETA-0.0.1**

M3E4Web is currently in early beta development. During this stage:
- Components and APIs may change.
- New features may be introduced.
- Existing functionality may be refined.
- Documentation may be expanded.

Use the framework with this in mind when building projects intended for long-term use.

---

## 🤝 Contributing

Contributions, suggestions and bug reports are welcome.

If you find an issue or have an idea for a new component, feel free to open an issue or submit a pull request on GitHub. Please keep contributions consistent with the project's design philosophy and coding conventions.

---

## 📜 Licence

Olly's M3E4Web is licensed under the **Mozilla Public License 2.0 (MPL-2.0)**.  
See `LICENSE` for the full licence.

---

**Olly's M3E4Web** — *Make the web expressive.* 🎨  
[GitHub Repository](https://github.com/theodddev365/Olly-s-M3E4Web)
