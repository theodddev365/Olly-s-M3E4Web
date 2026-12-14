(() => {
      const STYLE_ID = "android-ripple-styles";

      const rippleTokens = {
            filled: "var(--md-sys-color-on-primary)",
            tonal: "var(--md-sys-color-on-secondary-container)",
            outlined: "var(--md-sys-color-on-surface)",
            elevated: "var(--md-sys-color-on-surface)",
            text: "var(--md-sys-color-on-surface)",
            icon: "var(--md-sys-color-on-surface)"
      };

      // Inject ripple CSS
      if (!document.getElementById(STYLE_ID)) {
            const style = document.createElement("style");
            style.id = STYLE_ID;

            style.textContent = `
                  [data-ripple] {
                        position: relative;
                        isolation: isolate;
                        overflow: hidden;
                        -webkit-tap-highlight-color: transparent;
                  }

                  .android-ripple {
                        position: absolute;
                        display: block;
                        z-index: 99999999;
                        pointer-events: none;
                        border-radius: 50%;
                        background: var(--ripple-color);
                        opacity: 0.12;
                        transform: scale(0);
                        transition: opacity 220ms ease-out;
                        animation: android-ripple-expand 700ms cubic-bezier(0.2, 0, 0, 1) forwards;
                  }

                  .android-ripple.is-releasing {
                        opacity: 0;
                  }

                  [data-ripple] > :not(.android-ripple) {
                        position: relative;
                        z-index: 1;
                  }

                  @keyframes android-ripple-expand {
                        to {
                              transform: scale(4);
                        }
                  }
            `;

            document.head.appendChild(style);
      }

      const activeRipples = new Set();

      const releaseRipples = (target) => {
            activeRipples.forEach((entry) => {
                  if (target && entry.target !== target) return;
                  if (entry.released) return;

                  entry.released = true;
                  entry.el.classList.add("is-releasing");

                  const cleanup = () => {
                        clearTimeout(entry.timer);
                        entry.el.remove();
                        activeRipples.delete(entry);
                  };

                  entry.el.addEventListener("transitionend", cleanup, { once: true });
                  entry.timer = setTimeout(cleanup, 300);
            });
      };

      // Create ripple on press
      document.addEventListener("pointerdown", (event) => {
            const target = event.target.closest("[data-ripple]");

            if (!target || (event.button !== 0 && event.pointerType === "mouse")) {
                  return;
            }

            if (target.hasAttribute("disabled") || target.getAttribute("aria-disabled") === "true") {
                  return;
            }

            const rect = target.getBoundingClientRect();

            if (!rect.width || !rect.height) return;

            const size = Math.max(rect.width, rect.height);
            const variant = target.dataset.ripple;
            const color = rippleTokens[variant] || "currentColor";

            const ripple = document.createElement("span");

            ripple.className = "android-ripple";

            ripple.style.cssText = `
                  width: ${size}px;
                  height: ${size}px;
                  left: ${event.clientX - rect.left - size / 2}px;
                  top: ${event.clientY - rect.top - size / 2}px;
                  --ripple-color: ${color};
            `;

            target.appendChild(ripple);

            const entry = {
                  el: ripple,
                  target,
                  released: false,
                  timer: null
            };

            activeRipples.add(entry);

            if (navigator.vibrate) {
                  navigator.vibrate(10);
            }
      });

      // Fade out when pointer is released, leaves, or is cancelled
      document.addEventListener("pointerup", (event) => {
            releaseRipples(event.target.closest("[data-ripple]"));
      });

      document.addEventListener("pointercancel", (event) => {
            releaseRipples(event.target.closest("[data-ripple]"));
      });

      document.addEventListener("pointerleave", (event) => {
            const target = event.target.closest?.("[data-ripple]");
            if (target) releaseRipples(target);
      }, true);

      window.addEventListener("blur", () => releaseRipples());
})();


class M3ESwitch extends HTMLElement {
      connectedCallback() {
            if (this._initialized) return;
            this._initialized = true;

            this.setAttribute('role', 'switch');
            this.tabIndex = this.hasAttribute('disabled') ? -1 : 0;

            const label = this.getAttribute('label');

            this.innerHTML = `
                  <span class="m3e-track">
                        <span class="m3e-thumb">
                              <span class="material-symbols-sharp"></span>
                        </span>
                  </span>
                  ${label ? `<span class="label">${label}</span>` : ''}
            `;

            this.sync();

            // Tap and click support
            this.addEventListener('click', (event) => {
                  if (this.hasAttribute('disabled')) {
                        event.preventDefault();
                        return;
                  }

                  this.toggle();
            });

            // Keyboard support
            this.addEventListener('keydown', (event) => {
                  if (this.hasAttribute('disabled')) return;

                  if (event.key === ' ' || event.key === 'Enter') {
                        event.preventDefault();

                        if (!event.repeat) {
                              this.toggle();
                        }
                  }
            });
      }

      sync() {
            const isChecked = this.hasAttribute('checked');

            const iconChecked =
                  this.getAttribute('iconChecked') ??
                  this.getAttribute('icon') ??
                  'check';

            const iconUnchecked =
                  this.getAttribute('iconUnchecked') ?? '';

            this.setAttribute('aria-checked', String(isChecked));

            this.setAttribute(
                  'aria-disabled',
                  String(this.hasAttribute('disabled'))
            );

            this.tabIndex = this.hasAttribute('disabled') ? -1 : 0;

            const icon = this.querySelector('.material-symbols-sharp');

            if (icon) {
                  icon.textContent = isChecked ? iconChecked : iconUnchecked;
            }
      }

      toggle() {
            if (this.hasAttribute('disabled')) return;

            this.toggleAttribute('checked');

            this.sync();

            this.dispatchEvent(new CustomEvent('change', {
                  bubbles: true,
                  detail: {
                        checked: this.hasAttribute('checked')
                  }
            }));
      }
}

customElements.define('m3e-switch', M3ESwitch);

document.querySelectorAll(".shape").forEach(async element => {
      const shapeName = [...element.classList]
            .find(className => className !== "shape");

      if (!shapeName) return;

      try {
            const response = await fetch(
                  `https://cdn.jsdelivr.net/gh/theodddev365/Olly-s-M3E4Web@main/assets/shapes/${shapeName}.svg`
            );

            if (!response.ok) {
                  throw new Error(`HTTP ${response.status}`);
            }

            const svgText = await response.text();
            const parser = new DOMParser();
            const documentSVG = parser.parseFromString(
                  svgText,
                  "image/svg+xml"
            );

            const svg = documentSVG.documentElement;

            svg.querySelectorAll("*").forEach(part => {
                  if (part.hasAttribute("fill") && part.getAttribute("fill") !== "none") {
                        part.setAttribute("fill", "currentColor");
                  }

                  if (part.hasAttribute("stroke") && part.getAttribute("stroke") !== "none") {
                        part.setAttribute("stroke", "currentColor");
                  }
            });

            if (svg.getAttribute("fill") !== "none") {
                  svg.setAttribute("fill", "currentColor");
            }

            svg.removeAttribute("width");
            svg.removeAttribute("height");

            element.replaceChildren(
                  document.importNode(svg, true)
            );

      } catch (error) {
            console.error(`Failed to load shape "${shapeName}":`, error);
      }
});



document.querySelectorAll(".slider").forEach(slider => {
      const classes = [...slider.classList];
      const min = Number(classes[1]) || 0;
      const max = Number(classes[2]) || 100;
      const name = classes[3];

      if (typeof window[name] !== "number" || Number.isNaN(window[name])) {
            window[name] = min;
      }

      slider.innerHTML = `
            <div class="slider-track">
                  <div class="track-filled"></div>
                  <div class="track-empty"></div>
                  <div class="track-dot"></div>
            </div>
            <div class="slider-thumb"></div>
      `;

      const thumb = slider.querySelector(".slider-thumb");
      const filled = slider.querySelector(".track-filled");
      const empty = slider.querySelector(".track-empty");

      function updateSlider() {
            const bounds = slider.getBoundingClientRect();
            if (!bounds.width) return;

            const thumbWidth = slider.classList.contains("dragging") ? 4 : 6;
            const current = Math.max(min, Math.min(max, Number(window[name]) || min));
            const percentage = max === min ? 0 : (current - min) / (max - min);
            const thumbCenter = thumbWidth / 2 + percentage * (bounds.width - thumbWidth);
            const gap = 8;

            const leftEnd = Math.max(0, thumbCenter - gap);
            const rightStart = Math.min(bounds.width, thumbCenter + gap);

            thumb.style.left = `${thumbCenter}px`;
            filled.style.width = `${leftEnd}px`;
            empty.style.left = `${rightStart}px`;
            empty.style.width = `${Math.max(0, bounds.width - rightStart)}px`;

            slider.classList.toggle("dot-hidden", thumbCenter >= bounds.width - 10);
      }

      function setValue(event) {
            const bounds = slider.getBoundingClientRect();
            const thumbWidth = slider.classList.contains("dragging") ? 4 : 6;
            const position = event.clientX - bounds.left - thumbWidth / 2;
            const percentage = Math.max(0, Math.min(1, position / (bounds.width - thumbWidth)));

            window[name] = min + percentage * (max - min);

            updateSlider();

            slider.dispatchEvent(new CustomEvent("input", {
                  bubbles: true,
                  detail: {
                        name,
                        value: window[name]
                  }
            }));
      }

      slider.addEventListener("pointerdown", event => {
            slider.classList.add("dragging");
            slider.setPointerCapture(event.pointerId);
            setValue(event);
      });

      slider.addEventListener("pointermove", event => {
            if (slider.classList.contains("dragging")) {
                  setValue(event);
            }
      });

      function stopDragging() {
            slider.classList.remove("dragging");
            updateSlider();
      }

      slider.addEventListener("pointerup", stopDragging);
      slider.addEventListener("pointercancel", stopDragging);

      new ResizeObserver(updateSlider).observe(slider);
      requestAnimationFrame(updateSlider);
});

/* PopDown */


document.querySelectorAll("button[host]").forEach(host => {
      const name = host.getAttribute("host");

      const popdown = [...document.querySelectorAll(".popdown")]
            .find(element => element.getAttribute("name") === name);

      if (!popdown) return;

      let open = false;

      const nested = host.closest(".popdown");

      if (nested) {
            const chevron = document.createElement("span");
            chevron.className = "material-symbols-sharp popdown-chevron";
            chevron.textContent = "chevron_right";
            host.appendChild(chevron);
      }

      const gap = 8;
      const margin = 16;

      function position() {
            if (!open) return;

            const rect = host.getBoundingClientRect();
            const width = popdown.offsetWidth;
            const height = popdown.offsetHeight;

            const positions = nested ? {
                  right: {
                        x: rect.right,
                        y: rect.top,
                        origin: "top-left"
                  },
                  left: {
                        x: rect.left - width,
                        y: rect.top,
                        origin: "top-right"
                  },
                  bottom: {
                        x: rect.left,
                        y: rect.bottom,
                        origin: "top-left"
                  },
                  top: {
                        x: rect.left,
                        y: rect.top - height,
                        origin: "bottom-left"
                  }
            } : {
                  "bottom-right": {
                        x: rect.right - width,
                        y: rect.bottom + gap,
                        origin: "top-right"
                  },
                  "bottom-left": {
                        x: rect.left,
                        y: rect.bottom + gap,
                        origin: "top-left"
                  },
                  "top-right": {
                        x: rect.right - width,
                        y: rect.top - height - gap,
                        origin: "bottom-right"
                  },
                  "top-left": {
                        x: rect.left,
                        y: rect.top - height - gap,
                        origin: "bottom-left"
                  }
            };

            const order = nested
                  ? ["right", "left", "bottom", "top"]
                  : ["bottom-right", "bottom-left", "top-right", "top-left"];

            function fits(pos) {
                  return (
                        pos.x >= margin &&
                        pos.y >= margin &&
                        pos.x + width <= innerWidth - margin &&
                        pos.y + height <= innerHeight - margin
                  );
            }

            let selected = order.find(key => fits(positions[key]));

            if (!selected) {
                  selected = order.reduce((best, key) => {
                        const pos = positions[key];

                        const visibleWidth = Math.max(0,
                              Math.min(pos.x + width, innerWidth - margin) -
                              Math.max(pos.x, margin)
                        );

                        const visibleHeight = Math.max(0,
                              Math.min(pos.y + height, innerHeight - margin) -
                              Math.max(pos.y, margin)
                        );

                        const area = visibleWidth * visibleHeight;

                        return area > best.area
                              ? { key, area }
                              : best;
                  }, { key: order[0], area: -1 }).key;
            }

            const pos = positions[selected];

            popdown.dataset.origin = pos.origin;

            popdown.style.left = `${
                  Math.max(margin, Math.min(pos.x, innerWidth - width - margin))
            }px`;

            popdown.style.top = `${
                  Math.max(margin, Math.min(pos.y, innerHeight - height - margin))
            }px`;
      }

      function closeTree(menu) {
            menu.classList.remove("open");

            menu.querySelectorAll("button[host]").forEach(button => {
                  button.setAttribute("aria-expanded", "false");

                  const child = [...document.querySelectorAll(".popdown")]
                        .find(element =>
                              element.getAttribute("name") === button.getAttribute("host")
                        );

                  if (child) closeTree(child);
            });
      }

      function hide() {
            const root = nested
                  ? nested.closest(".popdown") || nested
                  : popdown;

            closeTree(root);

            open = false;
            host.setAttribute("aria-expanded", "false");
      }

      function show() {
            open = true;

            popdown.classList.add("open");
            host.setAttribute("aria-expanded", "true");

            position();
      }

      host.addEventListener("click", event => {
            event.stopPropagation();

            open ? hide() : show();
      });

      popdown.addEventListener("click", event => {
            event.stopPropagation();
      });

      document.addEventListener("click", hide);

      document.addEventListener("keydown", event => {
            if (event.key === "Escape" && open) {
                  hide();
                  host.focus();
            }
      });

      popdown.querySelectorAll("button:not([host])").forEach(button => {
            button.addEventListener("click", hide);
      });

      window.addEventListener("resize", position);
      window.addEventListener("scroll", position, true);
});

const SegBtn = {
      init() {
            document.querySelectorAll(".seg-btn").forEach(group => {
                  const name = group.getAttribute("name");

                  group.querySelectorAll(":scope > div").forEach(option => {
                        option.dataset.ripple = "";

                        option.addEventListener("click", () => {
                              group.querySelectorAll(":scope > div").forEach(item => {
                                    item.classList.remove("active");

                                    const icon = item.querySelector(".material-symbols-sharp");
                                    if (icon) icon.remove();
                              });

                              option.classList.add("active");

                              const icon = document.createElement("span");
                              icon.className = "material-symbols-sharp";
                              icon.textContent = "check";
                              icon.style.marginRight = "4px";

                              option.prepend(icon);

                              if (name) {
                                    group.dataset.value = option.getAttribute("value");
                                    window[name] = option.getAttribute("value");
                              }
                        });
                  });
            });
      }
};

document.addEventListener("DOMContentLoaded", () => SegBtn.init());

// snackbar

(() => {
      const timers = new WeakMap();

      function getSnackbar(host) {
            const name = host.getAttribute("host");

            return [...document.querySelectorAll(".snackbar")]
                  .find(element => element.getAttribute("name") === name);
      }

      function show(snackbar, host) {
            clearTimeout(timers.get(snackbar));

            snackbar.classList.add("active");
            host.setAttribute("aria-expanded", "true");

            timers.set(snackbar, setTimeout(() => {
                  hide(snackbar, host);
            }, 3000));
      }

      function hide(snackbar, host) {
            clearTimeout(timers.get(snackbar));

            snackbar.classList.remove("active");
            host.setAttribute("aria-expanded", "false");
      }

      document.querySelectorAll("button[host]").forEach(host => {
            host.addEventListener("click", () => {
                  const snackbar = getSnackbar(host);

                  if (!snackbar) return;

                  if (snackbar.classList.contains("active")) {
                        hide(snackbar, host);
                  } else {
                        show(snackbar, host);
                  }
            });
      });
})();
