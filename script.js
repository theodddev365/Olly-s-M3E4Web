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


// seg-btn

const SegBtn = {
      init() {
            document.querySelectorAll(".seg-btn").forEach(group => {
                  const name = group.getAttribute("name");
                  const multiple = group.classList.contains("mult-choice");

                  group.querySelectorAll(":scope > div").forEach(option => {
                        option.dataset.ripple = "";

                        option.addEventListener("click", () => {
                              if (multiple) {
                                    option.classList.toggle("active");

                                    const icon = option.querySelector(".material-symbols-sharp");

                                    if (option.classList.contains("active")) {
                                          if (!icon) {
                                                const newIcon = document.createElement("span");
                                                newIcon.className = "material-symbols-sharp";
                                                newIcon.textContent = "check";
                                                newIcon.style.marginRight = "4px";
                                                option.prepend(newIcon);
                                          }
                                    } else if (icon) {
                                          icon.remove();
                                    }

                                    if (name) {
                                          const values = [...group.querySelectorAll(":scope > div.active")]
                                                .map(item => item.getAttribute("value"));

                                          group.dataset.value = JSON.stringify(values);
                                          window[name] = values;
                                    }

                                    return;
                              }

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

// progress 

(() => {
      var CornerRounding = class _CornerRounding {
            static Unrounded=new _CornerRounding;
            radius;
            smoothing;
            constructor(radius = 0, smoothing = 0) {
                  this.radius = Math.fround(radius);
                  this.smoothing = Math.fround(smoothing);
            }
      };
      var f = Math.fround;
      var point = (x, y) => ({
            x: f(x),
            y: f(y)
      });
      var getDistance = p => f(Math.sqrt(getDistanceSquared(p)));
      var getDistanceSquared = p => f(f(p.x * p.x) + f(p.y * p.y));
      var dotProduct = (p, other) => f(f(p.x * other.x) + f(p.y * other.y));
      var dotProductXY = (p, otherX, otherY) => f(f(p.x * otherX) + f(p.y * otherY));
      var clockwise = (p, other) => f(f(p.x * other.y) - f(p.y * other.x)) > 0;
      function getDirection(p) {
            const d = getDistance(p);
            if (!(d > 0)) throw new Error("Can't get the direction of a 0-length vector");
            return div(p, d);
      }
      var minus = (p, other) => point(p.x - other.x, p.y - other.y);
      var plus = (p, other) => point(p.x + other.x, p.y + other.y);
      var times = (p, operand) => point(p.x * operand, p.y * operand);
      var div = (p, operand) => point(p.x / operand, p.y / operand);
      var interpolatePoint = (start2, stop, fraction) => point(f(f(f(1 - fraction) * start2.x) + f(fraction * stop.x)), f(f(f(1 - fraction) * start2.y) + f(fraction * stop.y)));
      function transformed(p, f4) {
            const [x, y] = f4(p.x, p.y);
            return point(x, y);
      }
      var f2 = Math.fround;
      var FLOAT_MIN_VALUE = 1401298464324817e-60;
      var FLOAT_MAX_VALUE = 34028234663852886e22;
      var distance = (x, y) => f2(Math.sqrt(f2(f2(x * x) + f2(y * y))));
      var distanceSquared = (x, y) => f2(f2(x * x) + f2(y * y));
      function directionVector(x, y) {
            const d = distance(x, y);
            if (!(d > 0)) throw new Error("Required distance greater than zero");
            return point(f2(x / d), f2(y / d));
      }
      var directionVectorFromAngle = angleRadians => point(f2(Math.cos(angleRadians)), f2(Math.sin(angleRadians)));
      var DistanceEpsilon = f2(1e-4);
      var AngleEpsilon = f2(1e-6);
      var Zero = point(0, 0);
      var FloatPi = f2(Math.PI);
      var TwoPi = (() => f2(2 * FloatPi))();
      var angle = (x, y) => f2(f2(f2(Math.atan2(y, x)) + TwoPi) % TwoPi);
      var radialToCartesian = (radius, angleRadians, center = Zero) => plus(times(directionVectorFromAngle(angleRadians), radius), center);
      var rotate90 = p => point(-p.y, p.x);
      var square = x => f2(x * x);
      var interpolate = (start2, stop, fraction) => f2(f2(f2(1 - fraction) * start2) + f2(fraction * stop));
      var positiveModulo = (num, mod) => f2(f2(f2(num % mod) + mod) % mod);
      function findMinimum(v0, v1, tolerance, fn) {
            let a = v0;
            let b = v1;
            while (f2(b - a) > tolerance) {
                  const c1 = f2(f2(f2(2 * a) + b) / 3);
                  const c2 = f2(f2(f2(2 * b) + a) / 3);
                  if (fn(c1) < fn(c2)) b = c2; else a = c1;
            }
            return f2(f2(a + b) / 2);
      }
      var inUnitRange = t => t >= 0 && t <= 1;
      var Cubic = class _Cubic {
            points;
            constructor(points = new Float32Array(8)) {
                  if (points.length !== 8) throw new Error("Points array size should be 8");
                  this.points = Float32Array.from(points);
            }
            static of(anchor0X, anchor0Y, control0X, control0Y, control1X, control1Y, anchor1X, anchor1Y) {
                  return new _Cubic([ anchor0X, anchor0Y, control0X, control0Y, control1X, control1Y, anchor1X, anchor1Y ]);
            }
            static fromPoints(anchor0, control0, control1, anchor1) {
                  return _Cubic.of(anchor0.x, anchor0.y, control0.x, control0.y, control1.x, control1.y, anchor1.x, anchor1.y);
            }
            get anchor0X() {
                  return this.points[0];
            }
            get anchor0Y() {
                  return this.points[1];
            }
            get control0X() {
                  return this.points[2];
            }
            get control0Y() {
                  return this.points[3];
            }
            get control1X() {
                  return this.points[4];
            }
            get control1Y() {
                  return this.points[5];
            }
            get anchor1X() {
                  return this.points[6];
            }
            get anchor1Y() {
                  return this.points[7];
            }
            pointOnCurve(t) {
                  const u = f2(1 - t);
                  const w0 = f2(f2(u * u) * u);
                  const w1 = f2(f2(f2(3 * t) * u) * u);
                  const w2 = f2(f2(f2(3 * t) * t) * u);
                  const w3 = f2(f2(t * t) * t);
                  return point(f2(f2(f2(f2(this.anchor0X * w0) + f2(this.control0X * w1)) + f2(this.control1X * w2)) + f2(this.anchor1X * w3)), f2(f2(f2(f2(this.anchor0Y * w0) + f2(this.control0Y * w1)) + f2(this.control1Y * w2)) + f2(this.anchor1Y * w3)));
            }
            zeroLength() {
                  return Math.abs(f2(this.anchor0X - this.anchor1X)) < DistanceEpsilon && Math.abs(f2(this.anchor0Y - this.anchor1Y)) < DistanceEpsilon;
            }
            calculateBounds(bounds = [ 0, 0, 0, 0 ], approximate = false) {
                  if (this.zeroLength()) {
                        bounds[0] = this.anchor0X;
                        bounds[1] = this.anchor0Y;
                        bounds[2] = this.anchor0X;
                        bounds[3] = this.anchor0Y;
                        return;
                  }
                  let minX = Math.min(this.anchor0X, this.anchor1X);
                  let minY = Math.min(this.anchor0Y, this.anchor1Y);
                  let maxX = Math.max(this.anchor0X, this.anchor1X);
                  let maxY = Math.max(this.anchor0Y, this.anchor1Y);
                  if (approximate) {
                        bounds[0] = Math.min(minX, Math.min(this.control0X, this.control1X));
                        bounds[1] = Math.min(minY, Math.min(this.control0Y, this.control1Y));
                        bounds[2] = Math.max(maxX, Math.max(this.control0X, this.control1X));
                        bounds[3] = Math.max(maxY, Math.max(this.control0Y, this.control1Y));
                        return;
                  }
                  const zeroIsh = value => Math.abs(value) < DistanceEpsilon;
                  const includeX = t => {
                        if (!inUnitRange(t)) return;
                        const it = this.pointOnCurve(t).x;
                        if (it < minX) minX = it;
                        if (it > maxX) maxX = it;
                  };
                  const includeY = t => {
                        if (!inUnitRange(t)) return;
                        const it = this.pointOnCurve(t).y;
                        if (it < minY) minY = it;
                        if (it > maxY) maxY = it;
                  };
                  const xa = f2(f2(f2(-this.anchor0X + f2(3 * this.control0X)) - f2(3 * this.control1X)) + this.anchor1X);
                  const xb = f2(f2(f2(2 * this.anchor0X) - f2(4 * this.control0X)) + f2(2 * this.control1X));
                  const xc = f2(-this.anchor0X + this.control0X);
                  if (zeroIsh(xa)) {
                        if (xb !== 0) includeX(f2(f2(2 * xc) / f2(-2 * xb)));
                  } else {
                        const xs = f2(f2(xb * xb) - f2(f2(4 * xa) * xc));
                        if (xs >= 0) {
                              includeX(f2(f2(-xb + f2(Math.sqrt(xs))) / f2(2 * xa)));
                              includeX(f2(f2(-xb - f2(Math.sqrt(xs))) / f2(2 * xa)));
                        }
                  }
                  const ya = f2(f2(f2(-this.anchor0Y + f2(3 * this.control0Y)) - f2(3 * this.control1Y)) + this.anchor1Y);
                  const yb = f2(f2(f2(2 * this.anchor0Y) - f2(4 * this.control0Y)) + f2(2 * this.control1Y));
                  const yc = f2(-this.anchor0Y + this.control0Y);
                  if (zeroIsh(ya)) {
                        if (yb !== 0) includeY(f2(f2(2 * yc) / f2(-2 * yb)));
                  } else {
                        const ys = f2(f2(yb * yb) - f2(f2(4 * ya) * yc));
                        if (ys >= 0) {
                              includeY(f2(f2(-yb + f2(Math.sqrt(ys))) / f2(2 * ya)));
                              includeY(f2(f2(-yb - f2(Math.sqrt(ys))) / f2(2 * ya)));
                        }
                  }
                  bounds[0] = minX;
                  bounds[1] = minY;
                  bounds[2] = maxX;
                  bounds[3] = maxY;
            }
            split(t) {
                  const u = f2(1 - t);
                  const p = this.pointOnCurve(t);
                  const uu = f2(u * u);
                  const ut2 = f2(f2(2 * u) * t);
                  const tt = f2(t * t);
                  const lerp = (a, b) => f2(f2(a * u) + f2(b * t));
                  const quad = (a, b, c) => f2(f2(f2(a * uu) + f2(b * ut2)) + f2(c * tt));
                  return [ _Cubic.of(this.anchor0X, this.anchor0Y, lerp(this.anchor0X, this.control0X), lerp(this.anchor0Y, this.control0Y), quad(this.anchor0X, this.control0X, this.control1X), quad(this.anchor0Y, this.control0Y, this.control1Y), p.x, p.y), _Cubic.of(p.x, p.y, quad(this.control0X, this.control1X, this.anchor1X), quad(this.control0Y, this.control1Y, this.anchor1Y), lerp(this.control1X, this.anchor1X), lerp(this.control1Y, this.anchor1Y), this.anchor1X, this.anchor1Y) ];
            }
            reverse() {
                  return _Cubic.of(this.anchor1X, this.anchor1Y, this.control1X, this.control1Y, this.control0X, this.control0Y, this.anchor0X, this.anchor0Y);
            }
            plus(o) {
                  return new _Cubic(this.points.map((v, i) => v + o.points[i]));
            }
            times(x) {
                  return new _Cubic(this.points.map(v => v * x));
            }
            div(x) {
                  return this.times(f2(1 / x));
            }
            toString() {
                  const [a0x, a0y, c0x, c0y, c1x, c1y, a1x, a1y] = Array.from(this.points, String);
                  return `anchor0: (${a0x}, ${a0y}) control0: (${c0x}, ${c0y}), control1: (${c1x}, ${c1y}), anchor1: (${a1x}, ${a1y})`;
            }
            equals(other) {
                  if (this === other) return true;
                  return other instanceof _Cubic && this.points.every((v, i) => v === other.points[i]);
            }
            transformed(f4) {
                  const newCubic = new MutableCubic;
                  newCubic.points.set(this.points);
                  newCubic.transform(f4);
                  return newCubic;
            }
            static straightLine(x0, y0, x1, y1) {
                  return _Cubic.of(x0, y0, interpolate(x0, x1, ONE_THIRD), interpolate(y0, y1, ONE_THIRD), interpolate(x0, x1, TWO_THIRDS), interpolate(y0, y1, TWO_THIRDS), x1, y1);
            }
            static circularArc(centerX, centerY, x0, y0, x1, y1) {
                  const p0d = directionVector(f2(x0 - centerX), f2(y0 - centerY));
                  const p1d = directionVector(f2(x1 - centerX), f2(y1 - centerY));
                  const rotatedP0 = rotate90(p0d);
                  const rotatedP1 = rotate90(p1d);
                  const clockwise2 = dotProductXY(rotatedP0, f2(x1 - centerX), f2(y1 - centerY)) >= 0;
                  const cosa = dotProduct(p0d, p1d);
                  if (cosa > COS_NEARLY_ZERO_ANGLE) return _Cubic.straightLine(x0, y0, x1, y1);
                  const oneMinusCosa = f2(1 - cosa);
                  const k = f2(f2(f2(f2(f2(distance(f2(x0 - centerX), f2(y0 - centerY)) * 4) / 3) * f2(f2(Math.sqrt(f2(2 * oneMinusCosa))) - f2(Math.sqrt(f2(1 - f2(cosa * cosa)))))) / oneMinusCosa) * (clockwise2 ? 1 : -1));
                  return _Cubic.of(x0, y0, f2(x0 + f2(rotatedP0.x * k)), f2(y0 + f2(rotatedP0.y * k)), f2(x1 - f2(rotatedP1.x * k)), f2(y1 - f2(rotatedP1.y * k)), x1, y1);
            }
      };
      var COS_NEARLY_ZERO_ANGLE = f2(.999);
      var ONE_THIRD = f2(1 / 3);
      var TWO_THIRDS = f2(2 / 3);
      var MutableCubic = class extends Cubic {
            transformOnePoint(f4, ix) {
                  const [x, y] = f4(this.points[ix], this.points[ix + 1]);
                  this.points[ix] = x;
                  this.points[ix + 1] = y;
            }
            transform(f4) {
                  this.transformOnePoint(f4, 0);
                  this.transformOnePoint(f4, 2);
                  this.transformOnePoint(f4, 4);
                  this.transformOnePoint(f4, 6);
            }
            interpolate(c1, c2, progress) {
                  for (let i = 0; i < 8; i++) this.points[i] = interpolate(c1.points[i], c2.points[i], progress);
            }
      };
      var Feature = class {
            constructor(cubics) {
                  this.cubics = cubics;
            }
            cubics;
      };
      var Edge = class _Edge extends Feature {
            transformed(f4) {
                  return new _Edge(this.cubics.map(c => c.transformed(f4)));
            }
            toString() {
                  return "Edge";
            }
      };
      var Corner = class _Corner extends Feature {
            constructor(cubics, vertex, roundedCenter, convex = true) {
                  super(cubics);
                  this.vertex = vertex;
                  this.roundedCenter = roundedCenter;
                  this.convex = convex;
            }
            vertex;
            roundedCenter;
            convex;
            transformed(f4) {
                  return new _Corner(this.cubics.map(c => c.transformed(f4)), transformed(this.vertex, f4), transformed(this.roundedCenter, f4), this.convex);
            }
            toString() {
                  return `Corner: vertex=(${String(this.vertex.x)}, ${String(this.vertex.y)}), center=(${String(this.roundedCenter.x)}, ${String(this.roundedCenter.y)}), convex=${String(this.convex)}`;
            }
      };
      function progressInRange(progress, progressFrom, progressTo) {
            return progressTo >= progressFrom ? progress >= progressFrom && progress <= progressTo : progress >= progressFrom || progress <= progressTo;
      }
      function linearMap(xValues, yValues, x) {
            if (!(x >= 0 && x <= 1)) throw new Error(`Invalid progress: ${String(x)}`);
            const n = xValues.length;
            const segmentStartIndex = xValues.findIndex((_, it) => progressInRange(x, xValues[it], xValues[(it + 1) % n]));
            if (segmentStartIndex === -1) throw new Error("Collection contains no element matching the predicate.");
            const segmentEndIndex = (segmentStartIndex + 1) % n;
            const segmentSizeX = positiveModulo(f2(xValues[segmentEndIndex] - xValues[segmentStartIndex]), 1);
            const segmentSizeY = positiveModulo(f2(yValues[segmentEndIndex] - yValues[segmentStartIndex]), 1);
            const positionInSegment = segmentSizeX < f2(.001) ? .5 : f2(positiveModulo(f2(x - xValues[segmentStartIndex]), 1) / segmentSizeX);
            return positiveModulo(f2(yValues[segmentStartIndex] + f2(segmentSizeY * positionInSegment)), 1);
      }
      var DoubleMapper = class _DoubleMapper {
            sourceValues=[];
            targetValues=[];
            constructor(...mappings) {
                  for (const [source, target] of mappings) {
                        this.sourceValues.push(f2(source));
                        this.targetValues.push(f2(target));
                  }
                  validateProgress(this.sourceValues);
                  validateProgress(this.targetValues);
            }
            map(x) {
                  return linearMap(this.sourceValues, this.targetValues, x);
            }
            mapBack(x) {
                  return linearMap(this.targetValues, this.sourceValues, x);
            }
            static Identity=new _DoubleMapper([ 0, 0 ], [ .5, .5 ]);
      };
      function validateProgress(p) {
            if (!p.every(curr => curr >= 0 && curr <= 1)) throw new Error(`FloatMapping - Progress outside of range: ${p.join(", ")}`);
            let wraps = 0;
            for (let it = 1; it < p.length; it++) if (p[it] < p[it - 1]) wraps++;
            if (wraps > 1) throw new Error(`FloatMapping - Progress wraps more than once: ${p.join(", ")}`);
      }
      function minBy(from, toInclusive, key) {
            let best = from;
            let bestKey = key(from);
            for (let i = from + 1; i <= toInclusive; i++) {
                  const k = key(i);
                  if (k < bestKey) {
                        best = i;
                        bestKey = k;
                  }
            }
            return best;
      }
      function featureMapper(features1, features2) {
            const filteredFeatures1 = features1.filter(f4 => f4.feature instanceof Corner);
            const filteredFeatures2 = features2.filter(f4 => f4.feature instanceof Corner);
            const [m1, m2] = filteredFeatures1.length > filteredFeatures2.length ? [ doMapping(filteredFeatures2, filteredFeatures1), filteredFeatures2 ] : [ filteredFeatures1, doMapping(filteredFeatures1, filteredFeatures2) ];
            const mm = [];
            for (let i = 0; i < m1.length; i++) {
                  if (i === m2.length) break;
                  mm.push([ m1[i].progress, m2[i].progress ]);
            }
            return new DoubleMapper(...mm);
      }
      function featureDistSquared(f1, f22) {
            if (f1 instanceof Corner && f22 instanceof Corner && f1.convex !== f22.convex) return FLOAT_MAX_VALUE;
            const first1 = f1.cubics[0];
            const last1 = f1.cubics[f1.cubics.length - 1];
            const first2 = f22.cubics[0];
            const last2 = f22.cubics[f22.cubics.length - 1];
            const c1x = f2(f2(first1.anchor0X + last1.anchor1X) / 2);
            const c1y = f2(f2(first1.anchor0Y + last1.anchor1Y) / 2);
            const c2x = f2(f2(first2.anchor0X + last2.anchor1X) / 2);
            const c2y = f2(f2(first2.anchor0Y + last2.anchor1Y) / 2);
            const dx = f2(c1x - c2x);
            const dy = f2(c1y - c2y);
            return f2(f2(dx * dx) + f2(dy * dy));
      }
      function doMapping(f1, f22) {
            const ix = minBy(0, f22.length - 1, it => featureDistSquared(f1[0].feature, f22[it].feature));
            const m = f1.length;
            const n = f22.length;
            const ret = [ f22[ix] ];
            let lastPicked = ix;
            for (let i = 1; i < m; i++) {
                  let last = ix - (m - i);
                  if (!(last > lastPicked)) last += n;
                  const best = minBy(lastPicked + 1, last, it => featureDistSquared(f1[i].feature, f22[it % n].feature));
                  ret.push(f22[best % n]);
                  lastPicked = best;
            }
            return ret;
      }
      var ProgressableFeature = class {
            constructor(progress, feature) {
                  this.progress = progress;
                  this.feature = feature;
            }
            progress;
            feature;
      };
      var AngleMeasurer = class {
            constructor(centerX, centerY) {
                  this.centerX = centerX;
                  this.centerY = centerY;
            }
            centerX;
            centerY;
            measureCubic(c) {
                  const it = positiveModulo(f2(angle(f2(c.anchor1X - this.centerX), f2(c.anchor1Y - this.centerY)) - angle(f2(c.anchor0X - this.centerX), f2(c.anchor0Y - this.centerY))), TwoPi);
                  return it > f2(TwoPi - DistanceEpsilon) ? 0 : it;
            }
            findCubicCutPoint(c, m) {
                  const angle0 = angle(f2(c.anchor0X - this.centerX), f2(c.anchor0Y - this.centerY));
                  return findMinimum(0, 1, f2(1e-5), t => {
                        const curvePoint = c.pointOnCurve(t);
                        const a = angle(f2(curvePoint.x - this.centerX), f2(curvePoint.y - this.centerY));
                        return Math.abs(f2(positiveModulo(f2(a - angle0), TwoPi) - m));
                  });
            }
      };
      var MeasuredCubic = class _MeasuredCubic {
            constructor(measurer, cubic, _startOutlineProgress, _endOutlineProgress) {
                  this.measurer = measurer;
                  this.cubic = cubic;
                  this._startOutlineProgress = _startOutlineProgress;
                  this._endOutlineProgress = _endOutlineProgress;
                  if (!(_endOutlineProgress >= _startOutlineProgress)) throw new Error("endOutlineProgress is expected to be equal or greater than startOutlineProgress");
                  this.measuredSize = measurer.measureCubic(cubic);
            }
            measurer;
            cubic;
            _startOutlineProgress;
            _endOutlineProgress;
            measuredSize;
            get startOutlineProgress() {
                  return this._startOutlineProgress;
            }
            get endOutlineProgress() {
                  return this._endOutlineProgress;
            }
            updateProgressRange(startOutlineProgress = this._startOutlineProgress, endOutlineProgress = this._endOutlineProgress) {
                  if (!(endOutlineProgress >= startOutlineProgress)) throw new Error("endOutlineProgress is expected to be equal or greater than startOutlineProgress");
                  this._startOutlineProgress = startOutlineProgress;
                  this._endOutlineProgress = endOutlineProgress;
            }
            cutAtProgress(cutOutlineProgress) {
                  const boundedCutOutlineProgress = Math.min(Math.max(cutOutlineProgress, this._startOutlineProgress), this._endOutlineProgress);
                  const outlineProgressSize = f2(this._endOutlineProgress - this._startOutlineProgress);
                  const progressFromStart = f2(boundedCutOutlineProgress - this._startOutlineProgress);
                  const relativeProgress = f2(progressFromStart / outlineProgressSize);
                  const t = this.measurer.findCubicCutPoint(this.cubic, f2(relativeProgress * this.measuredSize));
                  if (!(t >= 0 && t <= 1)) throw new Error("Cubic cut point is expected to be between 0 and 1");
                  const [c1, c2] = this.cubic.split(t);
                  return [ new _MeasuredCubic(this.measurer, c1, this._startOutlineProgress, boundedCutOutlineProgress), new _MeasuredCubic(this.measurer, c2, boundedCutOutlineProgress, this._endOutlineProgress) ];
            }
            toString() {
                  return `MeasuredCubic(outlineProgress=[${String(this._startOutlineProgress)} .. ${String(this._endOutlineProgress)}], size=${String(this.measuredSize)}, cubic=${String(this.cubic)})`;
            }
      };
      var MeasuredPolygon = class _MeasuredPolygon {
            constructor(measurer, features, cubics, outlineProgress) {
                  this.measurer = measurer;
                  this.features = features;
                  if (outlineProgress.length !== cubics.length + 1) throw new Error("Outline progress size is expected to be the cubics size + 1");
                  if (outlineProgress[0] !== 0) throw new Error("First outline progress value is expected to be zero");
                  if (outlineProgress[outlineProgress.length - 1] !== 1) throw new Error("Last outline progress value is expected to be one");
                  const measuredCubics = [];
                  let startOutlineProgress = 0;
                  for (let index = 0; index < cubics.length; index++) if (f2(outlineProgress[index + 1] - outlineProgress[index]) > DistanceEpsilon) {
                        measuredCubics.push(new MeasuredCubic(measurer, cubics[index], startOutlineProgress, outlineProgress[index + 1]));
                        startOutlineProgress = outlineProgress[index + 1];
                  }
                  measuredCubics[measuredCubics.length - 1].updateProgressRange(void 0, 1);
                  this.cubics = measuredCubics;
            }
            measurer;
            features;
            cubics;
            get size() {
                  return this.cubics.length;
            }
            get(index) {
                  const cubic = this.cubics[index];
                  if (!cubic) throw new RangeError(`index ${String(index)} out of range`);
                  return cubic;
            }
            [Symbol.iterator]() {
                  return this.cubics[Symbol.iterator]();
            }
            cutAndShift(cuttingPoint) {
                  if (!(cuttingPoint >= 0 && cuttingPoint <= 1)) throw new Error("Cutting point is expected to be between 0 and 1");
                  if (cuttingPoint < DistanceEpsilon) return this;
                  const targetIndex = this.cubics.findIndex(it => cuttingPoint >= it.startOutlineProgress && cuttingPoint <= it.endOutlineProgress);
                  const target = this.get(targetIndex);
                  const [b1, b2] = target.cutAtProgress(cuttingPoint);
                  const retCubics = [ b2.cubic ];
                  for (let i = 1; i < this.cubics.length; i++) retCubics.push(this.get((i + targetIndex) % this.cubics.length).cubic);
                  retCubics.push(b1.cubic);
                  const retOutlineProgress = [];
                  for (let index = 0; index < this.cubics.length + 2; index++) if (index === 0) retOutlineProgress.push(0); else if (index === this.cubics.length + 1) retOutlineProgress.push(1); else {
                        const cubicIndex = (targetIndex + index - 1) % this.cubics.length;
                        retOutlineProgress.push(positiveModulo(f2(this.get(cubicIndex).endOutlineProgress - cuttingPoint), 1));
                  }
                  const newFeatures = this.features.map(it => new ProgressableFeature(positiveModulo(f2(it.progress - cuttingPoint), 1), it.feature));
                  return new _MeasuredPolygon(this.measurer, newFeatures, retCubics, retOutlineProgress);
            }
            static measurePolygon(measurer, polygon) {
                  const cubics = [];
                  const featureToCubic = [];
                  for (const feature of polygon.features) for (let cubicIndex = 0; cubicIndex < feature.cubics.length; cubicIndex++) {
                        if (feature instanceof Corner && cubicIndex === Math.trunc(feature.cubics.length / 2)) featureToCubic.push([ feature, cubics.length ]);
                        cubics.push(feature.cubics[cubicIndex]);
                  }
                  const measures = [ 0 ];
                  for (const cubic of cubics) {
                        const m = measurer.measureCubic(cubic);
                        if (!(m >= 0)) throw new Error("Measured cubic is expected to be greater or equal to zero");
                        measures.push(f2(measures[measures.length - 1] + m));
                  }
                  const totalMeasure = measures[measures.length - 1];
                  const outlineProgress = measures.map(m => f2(m / totalMeasure));
                  const features = featureToCubic.map(([feature, ix]) => new ProgressableFeature(f2(f2(outlineProgress[ix] + outlineProgress[ix + 1]) / 2), feature));
                  return new _MeasuredPolygon(measurer, features, cubics, outlineProgress);
            }
      };
      var Morph = class _Morph {
            constructor(start2, end) {
                  this.start = start2;
                  this.end = end;
                  this.morphMatch = _Morph.match(start2, end);
            }
            start;
            end;
            morphMatch;
            calculateBounds(bounds = [ 0, 0, 0, 0 ], approximate = true) {
                  this.start.calculateBounds(bounds, approximate);
                  const [minX, minY, maxX, maxY] = bounds;
                  this.end.calculateBounds(bounds, approximate);
                  bounds[0] = Math.min(minX, bounds[0]);
                  bounds[1] = Math.min(minY, bounds[1]);
                  bounds[2] = Math.max(maxX, bounds[2]);
                  bounds[3] = Math.max(maxY, bounds[3]);
                  return bounds;
            }
            calculateMaxBounds(bounds = [ 0, 0, 0, 0 ]) {
                  this.start.calculateMaxBounds(bounds);
                  const [minX, minY, maxX, maxY] = bounds;
                  this.end.calculateMaxBounds(bounds);
                  bounds[0] = Math.min(minX, bounds[0]);
                  bounds[1] = Math.min(minY, bounds[1]);
                  bounds[2] = Math.max(maxX, bounds[2]);
                  bounds[3] = Math.max(maxY, bounds[3]);
                  return bounds;
            }
            asCubics(progress) {
                  const out = [];
                  let firstCubic = null;
                  let lastCubic = null;
                  for (const [first, second] of this.morphMatch) {
                        const cubic = new Cubic(first.points.map((v, it) => interpolate(v, second.points[it], progress)));
                        firstCubic ??= cubic;
                        if (lastCubic !== null) out.push(lastCubic);
                        lastCubic = cubic;
                  }
                  if (lastCubic !== null && firstCubic !== null) out.push(Cubic.of(lastCubic.anchor0X, lastCubic.anchor0Y, lastCubic.control0X, lastCubic.control0Y, lastCubic.control1X, lastCubic.control1Y, firstCubic.anchor0X, firstCubic.anchor0Y));
                  return out;
            }
            forEachCubic(progress, callback, mutableCubic = new MutableCubic) {
                  for (const [first, second] of this.morphMatch) {
                        mutableCubic.interpolate(first, second, progress);
                        callback(mutableCubic);
                  }
            }
            static match(p1, p2) {
                  const measuredPolygon1 = MeasuredPolygon.measurePolygon(new AngleMeasurer(p1.centerX, p1.centerY), p1);
                  const measuredPolygon2 = MeasuredPolygon.measurePolygon(new AngleMeasurer(p2.centerX, p2.centerY), p2);
                  const features1 = measuredPolygon1.features;
                  const features2 = measuredPolygon2.features;
                  const doubleMapper = featureMapper(features1, features2);
                  const polygon2CutPoint = doubleMapper.map(0);
                  const bs1 = measuredPolygon1;
                  const bs2 = measuredPolygon2.cutAndShift(polygon2CutPoint);
                  const ret = [];
                  const getOrNull = (p, i) => i < p.size ? p.get(i) : null;
                  let i1 = 0;
                  let i2 = 0;
                  let b1 = getOrNull(bs1, i1++);
                  let b2 = getOrNull(bs2, i2++);
                  while (b1 !== null && b2 !== null) {
                        const b1a = i1 === bs1.size ? 1 : b1.endOutlineProgress;
                        const b2a = i2 === bs2.size ? 1 : doubleMapper.mapBack(positiveModulo(f2(b2.endOutlineProgress + polygon2CutPoint), 1));
                        const minb = Math.min(b1a, b2a);
                        let seg1;
                        let newb1;
                        if (b1a > f2(minb + AngleEpsilon)) [seg1, newb1] = b1.cutAtProgress(minb); else {
                              seg1 = b1;
                              newb1 = getOrNull(bs1, i1++);
                        }
                        let seg2;
                        let newb2;
                        if (b2a > f2(minb + AngleEpsilon)) [seg2, newb2] = b2.cutAtProgress(positiveModulo(f2(doubleMapper.map(minb) - polygon2CutPoint), 1)); else {
                              seg2 = b2;
                              newb2 = getOrNull(bs2, i2++);
                        }
                        ret.push([ seg1.cubic, seg2.cubic ]);
                        b1 = newb1;
                        b2 = newb2;
                  }
                  if (!(b1 === null && b2 === null)) throw new Error("Expected both Polygon's Cubic to be fully matched");
                  return ret;
            }
      };
      var RoundedPolygon = class _RoundedPolygon {
            constructor(features, centerX, centerY) {
                  this.features = features;
                  this.centerX = f2(centerX);
                  this.centerY = f2(centerY);
                  this.cubics = buildCubics(features);
                  let prevCubic = this.cubics[this.cubics.length - 1];
                  for (const cubic of this.cubics) {
                        if (Math.abs(f2(cubic.anchor0X - prevCubic.anchor1X)) > DistanceEpsilon || Math.abs(f2(cubic.anchor0Y - prevCubic.anchor1Y)) > DistanceEpsilon) throw new Error("RoundedPolygon must be contiguous, with the anchor points of all curves matching the anchor points of the preceding and succeeding cubics");
                        prevCubic = cubic;
                  }
            }
            features;
            cubics;
            centerX;
            centerY;
            transformed(f4) {
                  const center = transformed(point(this.centerX, this.centerY), f4);
                  return new _RoundedPolygon(this.features.map(feature => feature.transformed(f4)), center.x, center.y);
            }
            normalized() {
                  const bounds = this.calculateBounds();
                  const width = f2(bounds[2] - bounds[0]);
                  const height = f2(bounds[3] - bounds[1]);
                  const side = Math.max(width, height);
                  const offsetX = f2(f2(f2(side - width) / 2) - bounds[0]);
                  const offsetY = f2(f2(f2(side - height) / 2) - bounds[1]);
                  return this.transformed((x, y) => [ f2(f2(x + offsetX) / side), f2(f2(y + offsetY) / side) ]);
            }
            toString() {
                  return `[RoundedPolygon. Cubics = ${this.cubics.join(", ")} || Features = ${this.features.join(", ")} || Center = (${String(this.centerX)}, ${String(this.centerY)})]`;
            }
            calculateMaxBounds(bounds = [ 0, 0, 0, 0 ]) {
                  if (bounds.length < 4) throw new Error("Required bounds size of 4");
                  let maxDistSquared = 0;
                  for (const cubic of this.cubics) {
                        const anchorDistance = distanceSquared(f2(cubic.anchor0X - this.centerX), f2(cubic.anchor0Y - this.centerY));
                        const middlePoint = cubic.pointOnCurve(.5);
                        const middleDistance = distanceSquared(f2(middlePoint.x - this.centerX), f2(middlePoint.y - this.centerY));
                        maxDistSquared = Math.max(maxDistSquared, Math.max(anchorDistance, middleDistance));
                  }
                  const d = f2(Math.sqrt(maxDistSquared));
                  bounds[0] = f2(this.centerX - d);
                  bounds[1] = f2(this.centerY - d);
                  bounds[2] = f2(this.centerX + d);
                  bounds[3] = f2(this.centerY + d);
                  return bounds;
            }
            calculateBounds(bounds = [ 0, 0, 0, 0 ], approximate = true) {
                  if (bounds.length < 4) throw new Error("Required bounds size of 4");
                  let minX = FLOAT_MAX_VALUE;
                  let minY = FLOAT_MAX_VALUE;
                  let maxX = FLOAT_MIN_VALUE;
                  let maxY = FLOAT_MIN_VALUE;
                  for (const cubic of this.cubics) {
                        cubic.calculateBounds(bounds, approximate);
                        minX = Math.min(minX, bounds[0]);
                        minY = Math.min(minY, bounds[1]);
                        maxX = Math.max(maxX, bounds[2]);
                        maxY = Math.max(maxY, bounds[3]);
                  }
                  bounds[0] = minX;
                  bounds[1] = minY;
                  bounds[2] = maxX;
                  bounds[3] = maxY;
                  return bounds;
            }
            static copy(source) {
                  return new _RoundedPolygon(source.features, source.centerX, source.centerY);
            }
            static fromVertexCount(numVertices, options = {}) {
                  const {radius: radius = 1, centerX: centerX = 0, centerY: centerY = 0, rounding: rounding = CornerRounding.Unrounded} = options;
                  return _RoundedPolygon.fromVertices(verticesFromNumVerts(numVertices, radius, centerX, centerY), {
                        rounding: rounding,
                        perVertexRounding: options.perVertexRounding ?? null,
                        centerX: centerX,
                        centerY: centerY
                  });
            }
            static fromVertices(vertices, options = {}) {
                  const {rounding: rounding = CornerRounding.Unrounded, perVertexRounding: perVertexRounding = null, centerX: centerX = FLOAT_MIN_VALUE, centerY: centerY = FLOAT_MIN_VALUE} = options;
                  if (vertices.length < 6) throw new Error("Polygons must have at least 3 vertices");
                  if (vertices.length % 2 === 1) throw new Error("The vertices array should have even size");
                  if (perVertexRounding !== null && perVertexRounding.length * 2 !== vertices.length) throw new Error("perVertexRounding list should be either null or the same size as the number of vertices (vertices.size / 2)");
                  const v = i => f2(vertices[i]);
                  const corners = [];
                  const n = vertices.length / 2;
                  const roundedCorners = [];
                  for (let i = 0; i < n; i++) {
                        const vtxRounding = perVertexRounding?.[i] ?? rounding;
                        const prevIndex = (i + n - 1) % n * 2;
                        const nextIndex = (i + 1) % n * 2;
                        roundedCorners.push(new RoundedCorner(point(v(prevIndex), v(prevIndex + 1)), point(v(i * 2), v(i * 2 + 1)), point(v(nextIndex), v(nextIndex + 1)), vtxRounding));
                  }
                  const cutAdjusts = [];
                  for (let ix = 0; ix < n; ix++) {
                        const here = roundedCorners[ix];
                        const next = roundedCorners[(ix + 1) % n];
                        const expectedRoundCut = f2(here.expectedRoundCut + next.expectedRoundCut);
                        const expectedCut = f2(here.expectedCut + next.expectedCut);
                        const vtxX = v(ix * 2);
                        const vtxY = v(ix * 2 + 1);
                        const nextVtxX = v((ix + 1) % n * 2);
                        const nextVtxY = v((ix + 1) % n * 2 + 1);
                        const sideSize = distance(f2(vtxX - nextVtxX), f2(vtxY - nextVtxY));
                        if (expectedRoundCut > sideSize) cutAdjusts.push([ f2(sideSize / expectedRoundCut), 0 ]); else if (expectedCut > sideSize) cutAdjusts.push([ 1, f2(f2(sideSize - expectedRoundCut) / f2(expectedCut - expectedRoundCut)) ]); else cutAdjusts.push([ 1, 1 ]);
                  }
                  for (let i = 0; i < n; i++) {
                        const allowedCuts = [];
                        const corner = roundedCorners[i];
                        for (let delta = 0; delta <= 1; delta++) {
                              const [roundCutRatio, cutRatio] = cutAdjusts[(i + n - 1 + delta) % n];
                              allowedCuts.push(f2(f2(corner.expectedRoundCut * roundCutRatio) + f2(f2(corner.expectedCut - corner.expectedRoundCut) * cutRatio)));
                        }
                        corners.push(corner.getCubics(allowedCuts[0], allowedCuts[1]));
                  }
                  const tempFeatures = [];
                  for (let i = 0; i < n; i++) {
                        const prevVtxIndex = (i + n - 1) % n;
                        const nextVtxIndex = (i + 1) % n;
                        const currVertex = point(v(i * 2), v(i * 2 + 1));
                        const prevVertex = point(v(prevVtxIndex * 2), v(prevVtxIndex * 2 + 1));
                        const nextVertex = point(v(nextVtxIndex * 2), v(nextVtxIndex * 2 + 1));
                        const convex = clockwise(minus(currVertex, prevVertex), minus(nextVertex, currVertex));
                        tempFeatures.push(new Corner(corners[i], currVertex, roundedCorners[i].center, convex));
                        const last = corners[i][corners[i].length - 1];
                        const first = corners[(i + 1) % n][0];
                        tempFeatures.push(new Edge([ Cubic.straightLine(last.anchor1X, last.anchor1Y, first.anchor0X, first.anchor0Y) ]));
                  }
                  const {x: cx, y: cy} = centerX === FLOAT_MIN_VALUE || centerY === FLOAT_MIN_VALUE ? calculateCenter(vertices) : point(f2(centerX), f2(centerY));
                  return new _RoundedPolygon(tempFeatures, cx, cy);
            }
      };
      function buildCubics(features) {
            const out = [];
            let firstCubic = null;
            let lastCubic = null;
            let firstFeatureSplitStart = null;
            let firstFeatureSplitEnd = null;
            if (features.length > 0 && features[0].cubics.length === 3) {
                  const centerCubic = features[0].cubics[1];
                  const [start2, end] = centerCubic.split(.5);
                  firstFeatureSplitStart = [ features[0].cubics[0], start2 ];
                  firstFeatureSplitEnd = [ end, features[0].cubics[2] ];
            }
            for (let i = 0; i <= features.length; i++) {
                  let featureCubics;
                  if (i === 0 && firstFeatureSplitEnd !== null) featureCubics = firstFeatureSplitEnd; else if (i === features.length) if (firstFeatureSplitStart !== null) featureCubics = firstFeatureSplitStart; else break; else featureCubics = features[i].cubics;
                  for (const cubic of featureCubics) if (!cubic.zeroLength()) {
                        if (lastCubic !== null) out.push(lastCubic);
                        lastCubic = cubic;
                        firstCubic ??= cubic;
                  } else if (lastCubic !== null) {
                        lastCubic.points[6] = cubic.anchor1X;
                        lastCubic.points[7] = cubic.anchor1Y;
                  }
            }
            if (lastCubic !== null && firstCubic !== null) out.push(Cubic.of(lastCubic.anchor0X, lastCubic.anchor0Y, lastCubic.control0X, lastCubic.control0Y, lastCubic.control1X, lastCubic.control1Y, firstCubic.anchor0X, firstCubic.anchor0Y));
            return out;
      }
      function calculateCenter(vertices) {
            let cumulativeX = 0;
            let cumulativeY = 0;
            let index = 0;
            while (index < vertices.length) {
                  cumulativeX = f2(cumulativeX + f2(vertices[index++]));
                  cumulativeY = f2(cumulativeY + f2(vertices[index++]));
            }
            return point(f2(cumulativeX / vertices.length) / 2, f2(cumulativeY / vertices.length) / 2);
      }
      var RoundedCorner = class {
            constructor(p0, p1, p2, rounding = null) {
                  this.p0 = p0;
                  this.p1 = p1;
                  this.p2 = p2;
                  this.rounding = rounding;
                  this.d1 = getDirection(minus(p0, p1));
                  this.d2 = getDirection(minus(p2, p1));
                  this.cornerRadius = rounding?.radius ?? 0;
                  this.smoothing = rounding?.smoothing ?? 0;
                  this.cosAngle = dotProduct(this.d1, this.d2);
                  this.sinAngle = f2(Math.sqrt(f2(1 - square(this.cosAngle))));
                  this.expectedRoundCut = this.sinAngle > .001 ? f2(f2(this.cornerRadius * f2(this.cosAngle + 1)) / this.sinAngle) : 0;
            }
            p0;
            p1;
            p2;
            rounding;
            d1;
            d2;
            cornerRadius;
            smoothing;
            cosAngle;
            sinAngle;
            expectedRoundCut;
            center=point(0, 0);
            get expectedCut() {
                  return f2(f2(1 + this.smoothing) * this.expectedRoundCut);
            }
            getCubics(allowedCut0, allowedCut1 = allowedCut0) {
                  const allowedCut = Math.min(allowedCut0, allowedCut1);
                  if (this.expectedRoundCut < DistanceEpsilon || allowedCut < DistanceEpsilon || this.cornerRadius < DistanceEpsilon) {
                        this.center = this.p1;
                        return [ Cubic.straightLine(this.p1.x, this.p1.y, this.p1.x, this.p1.y) ];
                  }
                  const actualRoundCut = Math.min(allowedCut, this.expectedRoundCut);
                  const actualSmoothing0 = this.calculateActualSmoothingValue(allowedCut0);
                  const actualSmoothing1 = this.calculateActualSmoothingValue(allowedCut1);
                  const actualR = f2(f2(this.cornerRadius * actualRoundCut) / this.expectedRoundCut);
                  const centerDistance = f2(Math.sqrt(f2(square(actualR) + square(actualRoundCut))));
                  this.center = plus(this.p1, times(getDirection(div(plus(this.d1, this.d2), 2)), centerDistance));
                  const circleIntersection0 = plus(this.p1, times(this.d1, actualRoundCut));
                  const circleIntersection2 = plus(this.p1, times(this.d2, actualRoundCut));
                  const flanking0 = this.computeFlankingCurve(actualRoundCut, actualSmoothing0, this.p1, this.p0, circleIntersection0, circleIntersection2, this.center, actualR);
                  const flanking2 = this.computeFlankingCurve(actualRoundCut, actualSmoothing1, this.p1, this.p2, circleIntersection2, circleIntersection0, this.center, actualR).reverse();
                  return [ flanking0, Cubic.circularArc(this.center.x, this.center.y, flanking0.anchor1X, flanking0.anchor1Y, flanking2.anchor0X, flanking2.anchor0Y), flanking2 ];
            }
            calculateActualSmoothingValue(allowedCut) {
                  if (allowedCut > this.expectedCut) return this.smoothing;
                  if (allowedCut > this.expectedRoundCut) return f2(f2(this.smoothing * f2(allowedCut - this.expectedRoundCut)) / f2(this.expectedCut - this.expectedRoundCut));
                  return 0;
            }
            computeFlankingCurve(actualRoundCut, actualSmoothingValues, corner, sideStart, circleSegmentIntersection, otherCircleSegmentIntersection, circleCenter, actualR) {
                  const sideDirection = getDirection(minus(sideStart, corner));
                  const curveStart = plus(corner, times(times(sideDirection, actualRoundCut), f2(1 + actualSmoothingValues)));
                  const p = interpolatePoint(circleSegmentIntersection, div(plus(circleSegmentIntersection, otherCircleSegmentIntersection), 2), actualSmoothingValues);
                  const curveEnd = plus(circleCenter, times(directionVector(f2(p.x - circleCenter.x), f2(p.y - circleCenter.y)), actualR));
                  const circleTangent = rotate90(minus(curveEnd, circleCenter));
                  const anchorEnd = lineIntersection(sideStart, sideDirection, curveEnd, circleTangent) ?? circleSegmentIntersection;
                  const anchorStart = div(plus(curveStart, times(anchorEnd, 2)), 3);
                  return Cubic.fromPoints(curveStart, anchorStart, anchorEnd, curveEnd);
            }
      };
      function lineIntersection(p0, d0, p1, d1) {
            const rotatedD1 = rotate90(d1);
            const den = dotProduct(d0, rotatedD1);
            if (Math.abs(den) < DistanceEpsilon) return null;
            const num = dotProduct(minus(p1, p0), rotatedD1);
            if (Math.abs(den) < f2(DistanceEpsilon * Math.abs(num))) return null;
            const k = f2(num / den);
            return plus(p0, times(d0, k));
      }
      function verticesFromNumVerts(numVertices, radius, centerX, centerY) {
            const result = [];
            for (let i = 0; i < numVertices; i++) {
                  const vertex = plus(radialToCartesian(f2(radius), f2(f2(f2(FloatPi / numVertices) * 2) * i)), point(centerX, centerY));
                  result.push(vertex.x, vertex.y);
            }
            return result;
      }
      function circle(options = {}) {
            const {numVertices: numVertices = 8} = options;
            const radius = f2(options.radius ?? 1);
            const centerX = f2(options.centerX ?? 0);
            const centerY = f2(options.centerY ?? 0);
            if (numVertices < 3) throw new Error("Circle must have at least three vertices");
            const theta = f2(FloatPi / numVertices);
            const polygonRadius = f2(radius / f2(Math.cos(theta)));
            return RoundedPolygon.fromVertexCount(numVertices, {
                  rounding: new CornerRounding(radius),
                  radius: polygonRadius,
                  centerX: centerX,
                  centerY: centerY
            });
      }
      function rectangle(options = {}) {
            const {rounding: rounding = CornerRounding.Unrounded, perVertexRounding: perVertexRounding = null} = options;
            const width = f2(options.width ?? 2);
            const height = f2(options.height ?? 2);
            const centerX = f2(options.centerX ?? 0);
            const centerY = f2(options.centerY ?? 0);
            const left = f2(centerX - f2(width / 2));
            const top = f2(centerY - f2(height / 2));
            const right = f2(centerX + f2(width / 2));
            const bottom = f2(centerY + f2(height / 2));
            return RoundedPolygon.fromVertices([ right, bottom, left, bottom, left, top, right, top ], {
                  rounding: rounding,
                  perVertexRounding: perVertexRounding,
                  centerX: centerX,
                  centerY: centerY
            });
      }
      function star(numVerticesPerRadius, options = {}) {
            const {rounding: rounding = CornerRounding.Unrounded, innerRounding: innerRounding = null} = options;
            const radius = f2(options.radius ?? 1);
            const innerRadius = f2(options.innerRadius ?? .5);
            const centerX = f2(options.centerX ?? 0);
            const centerY = f2(options.centerY ?? 0);
            if (radius <= 0 || innerRadius <= 0) throw new Error("Star radii must both be greater than 0");
            if (innerRadius >= radius) throw new Error("innerRadius must be less than radius");
            let pvRounding = options.perVertexRounding ?? null;
            if (pvRounding === null && innerRounding !== null) pvRounding = Array.from({
                  length: numVerticesPerRadius
            }, () => [ rounding, innerRounding ]).flat();
            return RoundedPolygon.fromVertices(starVerticesFromNumVerts(numVerticesPerRadius, radius, innerRadius, centerX, centerY), {
                  rounding: rounding,
                  perVertexRounding: pvRounding,
                  centerX: centerX,
                  centerY: centerY
            });
      }
      function starVerticesFromNumVerts(numVerticesPerRadius, radius, innerRadius, centerX, centerY) {
            const result = [];
            for (let i = 0; i < numVerticesPerRadius; i++) {
                  let vertex = radialToCartesian(radius, f2(f2(f2(FloatPi / numVerticesPerRadius) * 2) * i));
                  result.push(f2(vertex.x + centerX), f2(vertex.y + centerY));
                  vertex = radialToCartesian(innerRadius, f2(f2(FloatPi / numVerticesPerRadius) * (2 * i + 1)));
                  result.push(f2(vertex.x + centerX), f2(vertex.y + centerY));
            }
            return result;
      }
      var f3 = Math.fround;
      var Matrix = class {
            values=new Float32Array([ 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1 ]);
            get(row, column) {
                  return this.values[row * 4 + column] ?? 0;
            }
            set(row, column, v) {
                  this.values[row * 4 + column] = v;
            }
            map(x, y) {
                  const v00 = this.get(0, 0);
                  const v01 = this.get(0, 1);
                  const v03 = this.get(0, 3);
                  const v10 = this.get(1, 0);
                  const v11 = this.get(1, 1);
                  const v13 = this.get(1, 3);
                  const v30 = this.get(3, 0);
                  const v31 = this.get(3, 1);
                  const v33 = this.get(3, 3);
                  const z = f3(f3(f3(v03 * x) + f3(v13 * y)) + v33);
                  const inverseZ = f3(1 / z);
                  const pZ = Number.isFinite(inverseZ) ? inverseZ : 0;
                  return [ f3(pZ * f3(f3(f3(v00 * x) + f3(v10 * y)) + v30)), f3(pZ * f3(f3(f3(v01 * x) + f3(v11 * y)) + v31)) ];
            }
            rotateZ(degrees) {
                  const r = f3(degrees) * (Math.PI / 180);
                  const s = Math.fround(Math.sin(r));
                  const c = Math.fround(Math.cos(r));
                  for (let column = 0; column < 4; column++) {
                        const a0 = this.get(0, column);
                        const a1 = this.get(1, column);
                        this.set(0, column, f3(c * a0) + f3(s * a1));
                        this.set(1, column, f3(-s * a0) + f3(c * a1));
                  }
                  return this;
            }
            scale(x = 1, y = 1, z = 1) {
                  for (let column = 0; column < 4; column++) {
                        this.set(0, column, this.get(0, column) * f3(x));
                        this.set(1, column, this.get(1, column) * f3(y));
                        this.set(2, column, this.get(2, column) * f3(z));
                  }
                  return this;
            }
      };
      var mapPoints = (command2, f4) => {
            switch (command2[0]) {
               case "M":
               case "L":
                  return [ command2[0], ...f4(command2[1], command2[2]) ];

               case "Q":
                  return [ "Q", ...f4(command2[1], command2[2]), ...f4(command2[3], command2[4]) ];

               case "C":
                  return [ "C", ...f4(command2[1], command2[2]), ...f4(command2[3], command2[4]), ...f4(command2[5], command2[6]) ];

               case "Z":
                  return command2;
            }
      };
      var transformPath = (path, matrix) => path.map(command2 => mapPoints(command2, (x, y) => matrix.map(x, y)));
      var translatePath = (path, dx, dy) => path.map(command2 => mapPoints(command2, (x, y) => [ x + dx, y + dy ]));
      function pathBounds(path) {
            let left = 1 / 0;
            let top = 1 / 0;
            let right = -1 / 0;
            let bottom = -1 / 0;
            for (const command2 of path) for (let i = 1; i + 1 < command2.length; i += 2) {
                  const x = command2[i];
                  const y = command2[i + 1];
                  left = Math.min(left, x);
                  top = Math.min(top, y);
                  right = Math.max(right, x);
                  bottom = Math.max(bottom, y);
            }
            return left === 1 / 0 ? [ 0, 0, 0, 0 ] : [ left, top, right, bottom ];
      }
      var formatNumber = (value, fractionDigits) => {
            const fixed = value.toFixed(fractionDigits);
            const text = fixed.includes(".") ? fixed.replace(/\.?0+$/, "") : fixed;
            return text === "-0" ? "0" : text;
      };
      function toSvgPathData(path, fractionDigits = 4) {
            return path.map(([verb, ...values]) => values.length === 0 ? verb : `${verb}${values.map(v => formatNumber(v, fractionDigits)).join(" ")}`).join("");
      }
      var transformedByMatrix = (polygon, matrix) => polygon.transformed((x, y) => matrix.map(x, y));
      function polygonToPath(polygon, options = {}) {
            const {startAngle: startAngle = 0, repeatPath: repeatPath = false, closePath: closePath = true} = options;
            return pathFromCubics(startAngle, repeatPath, closePath, polygon.cubics, polygon.centerX, polygon.centerY);
      }
      function morphToPath(morph, progress, options = {}) {
            const {startAngle: startAngle = 0, repeatPath: repeatPath = false, closePath: closePath = true, rotationPivotX: rotationPivotX = 0, rotationPivotY: rotationPivotY = 0} = options;
            return pathFromCubics(startAngle, repeatPath, closePath, morph.asCubics(progress), rotationPivotX, rotationPivotY);
      }
      function pathFromCubics(startAngle, repeatPath, closePath, cubics, rotationPivotX, rotationPivotY) {
            const path = [];
            const first = cubics[0];
            if (first !== void 0) path.push([ "M", first.anchor0X, first.anchor0Y ]);
            const addCubics = () => {
                  for (const it of cubics) path.push([ "C", it.control0X, it.control0Y, it.control1X, it.control1Y, it.anchor1X, it.anchor1Y ]);
            };
            addCubics();
            if (repeatPath && first !== void 0) {
                  path.push([ "L", first.anchor0X, first.anchor0Y ]);
                  addCubics();
            }
            if (closePath) path.push([ "Z" ]);
            if (startAngle !== 0 && first !== void 0) {
                  const f4 = Math.fround;
                  const angleToFirstCubic = radiansToDegrees(f4(Math.atan2(f4(first.anchor0Y - rotationPivotY), f4(first.anchor0X - rotationPivotX))));
                  return transformPath(path, (new Matrix).rotateZ(f4(-angleToFirstCubic + startAngle)));
            }
            return path;
      }
      var radiansToDegrees = radians => Math.fround(radians * 180 / Math.PI);
      var cornerRound15 = new CornerRounding(f2(.15));
      var cornerRound20 = new CornerRounding(f2(.2));
      var cornerRound30 = new CornerRounding(f2(.3));
      var cornerRound50 = new CornerRounding(f2(.5));
      var cornerRound100 = new CornerRounding(1);
      var rotationZ = degrees => (new Matrix).rotateZ(degrees);
      var rotateNeg45 = rotationZ(-45);
      var rotateNeg90 = rotationZ(-90);
      var rotateNeg135 = rotationZ(-135);
      var pnr = (x, y, r = CornerRounding.Unrounded) => ({
            x: f2(x),
            y: f2(y),
            r: r
      });
      var cr = (radius, smoothing = 0) => new CornerRounding(radius, smoothing);
      var toRadians = degrees => f2(f2(f2(degrees / 360) * 2) * FloatPi);
      var angleDegrees = (x, y) => f2(f2(f2(Math.atan2(y, x)) * 180) / FloatPi);
      function rotateDegrees(p, angle2, centerX, centerY) {
            const a = toRadians(angle2);
            const cos = f2(Math.cos(a));
            const sin = f2(Math.sin(a));
            const offX = f2(p.x - centerX);
            const offY = f2(p.y - centerY);
            return {
                  x: f2(f2(f2(offX * cos) - f2(offY * sin)) + centerX),
                  y: f2(f2(f2(offX * sin) + f2(offY * cos)) + centerY),
                  r: p.r
            };
      }
      function doRepeat(points, reps, centerX, centerY, mirroring) {
            const out = [];
            if (mirroring) {
                  const angles = points.map(it => angleDegrees(f2(it.x - centerX), f2(it.y - centerY)));
                  const distances = points.map(it => {
                        const x = f2(it.x - centerX);
                        const y = f2(it.y - centerY);
                        return f2(Math.sqrt(f2(f2(x * x) + f2(y * y))));
                  });
                  const actualReps = reps * 2;
                  const sectionAngle = f2(360 / actualReps);
                  for (let it = 0; it < actualReps; it++) for (let index = 0; index < points.length; index++) {
                        const i = it % 2 === 0 ? index : points.length - 1 - index;
                        if (i > 0 || it % 2 === 0) {
                              const angle2 = angles[i] ?? 0;
                              const a = toRadians(f2(f2(sectionAngle * it) + (it % 2 === 0 ? angle2 : f2(f2(sectionAngle - angle2) + f2(2 * (angles[0] ?? 0))))));
                              const distance2 = distances[i] ?? 0;
                              out.push({
                                    x: f2(f2(f2(Math.cos(a)) * distance2) + centerX),
                                    y: f2(f2(f2(Math.sin(a)) * distance2) + centerY),
                                    r: points[i]?.r ?? CornerRounding.Unrounded
                              });
                        }
                  }
            } else {
                  const np = points.length;
                  for (let it = 0; it < np * reps; it++) {
                        const p = points[it % np];
                        if (p) out.push(rotateDegrees(p, f2(Math.trunc(it / np) * 360 / reps), centerX, centerY));
                  }
            }
            return out;
      }
      function customPolygon(points, reps, mirroring = false) {
            const centerX = .5;
            const centerY = .5;
            const actualPoints = doRepeat(points, reps, centerX, centerY, mirroring);
            return RoundedPolygon.fromVertices(actualPoints.flatMap(p => [ p.x, p.y ]), {
                  perVertexRounding: actualPoints.map(p => p.r),
                  centerX: centerX,
                  centerY: centerY
            });
      }
      var builders = {
            Circle: () => circle({
                  numVertices: 10
            }),
            Square: () => rectangle({
                  width: 1,
                  height: 1,
                  rounding: cornerRound30
            }),
            Slanted: () => customPolygon([ pnr(.926, .97, cr(.189, .811)), pnr(-.021, .967, cr(.187, .057)) ], 2),
            Arch: () => transformedByMatrix(RoundedPolygon.fromVertexCount(4, {
                  perVertexRounding: [ cornerRound100, cornerRound100, cornerRound20, cornerRound20 ]
            }), rotateNeg135),
            Fan: () => customPolygon([ pnr(1.004, 1, cr(.148, .417)), pnr(0, 1, cr(.151)), pnr(0, -.003, cr(.148)), pnr(.978, .02, cr(.803)) ], 1),
            Arrow: () => customPolygon([ pnr(.5, .892, cr(.313)), pnr(-.216, 1.05, cr(.207)), pnr(.499, -.16, cr(.215, 1)), pnr(1.225, 1.06, cr(.211)) ], 1),
            SemiCircle: () => rectangle({
                  width: f2(1.6),
                  height: 1,
                  perVertexRounding: [ cornerRound20, cornerRound20, cornerRound100, cornerRound100 ]
            }),
            Oval: () => transformedByMatrix(transformedByMatrix(circle(), (new Matrix).scale(1, f2(.64))), rotateNeg45),
            Pill: () => customPolygon([ pnr(.961, .039, cr(.426)), pnr(1.001, .428), pnr(1, .609, cr(1)) ], 2, true),
            Triangle: () => transformedByMatrix(RoundedPolygon.fromVertexCount(3, {
                  rounding: cornerRound20
            }), rotateNeg90),
            Diamond: () => customPolygon([ pnr(.5, 1.096, cr(.151, .524)), pnr(.04, .5, cr(.159)) ], 2),
            ClamShell: () => customPolygon([ pnr(.171, .841, cr(.159)), pnr(-.02, .5, cr(.14)), pnr(.17, .159, cr(.159)) ], 2),
            Pentagon: () => customPolygon([ pnr(.5, -.009, cr(.172)), pnr(1.03, .365, cr(.164)), pnr(.828, .97, cr(.169)) ], 1, true),
            Gem: () => customPolygon([ pnr(.499, 1.023, cr(.241, .778)), pnr(-.005, .792, cr(.208)), pnr(.073, .258, cr(.228)), pnr(.433, -0, cr(.491)) ], 1, true),
            Sunny: () => star(8, {
                  innerRadius: f2(.8),
                  rounding: cornerRound15
            }),
            VerySunny: () => customPolygon([ pnr(.5, 1.08, cr(.085)), pnr(.358, .843, cr(.085)) ], 8),
            Cookie4Sided: () => customPolygon([ pnr(1.237, 1.236, cr(.258)), pnr(.5, .918, cr(.233)) ], 4),
            Cookie6Sided: () => customPolygon([ pnr(.723, .884, cr(.394)), pnr(.5, 1.099, cr(.398)) ], 6),
            Cookie7Sided: () => transformedByMatrix(star(7, {
                  innerRadius: f2(.75),
                  rounding: cornerRound50
            }), rotateNeg90),
            Cookie9Sided: () => transformedByMatrix(star(9, {
                  innerRadius: f2(.8),
                  rounding: cornerRound50
            }), rotateNeg90),
            Cookie12Sided: () => transformedByMatrix(star(12, {
                  innerRadius: f2(.8),
                  rounding: cornerRound50
            }), rotateNeg90),
            Ghostish: () => customPolygon([ pnr(.5, 0, cr(1)), pnr(1, 0, cr(1)), pnr(1, 1.14, cr(.254, .106)), pnr(.575, .906, cr(.253)) ], 1, true),
            Clover4Leaf: () => customPolygon([ pnr(.5, .074), pnr(.725, -.099, cr(.476)) ], 4, true),
            Clover8Leaf: () => customPolygon([ pnr(.5, .036), pnr(.758, -.101, cr(.209)) ], 8),
            Burst: () => customPolygon([ pnr(.5, -.006, cr(.006)), pnr(.592, .158, cr(.006)) ], 12),
            SoftBurst: () => customPolygon([ pnr(.193, .277, cr(.053)), pnr(.176, .055, cr(.053)) ], 10),
            Boom: () => customPolygon([ pnr(.457, .296, cr(.007)), pnr(.5, -.051, cr(.007)) ], 15),
            SoftBoom: () => customPolygon([ pnr(.733, .454), pnr(.839, .437, cr(.532)), pnr(.949, .449, cr(.439, 1)), pnr(.998, .478, cr(.174)) ], 16, true),
            Flower: () => customPolygon([ pnr(.37, .187), pnr(.416, .049, cr(.381)), pnr(.479, .001, cr(.095)) ], 8, true),
            Puffy: () => transformedByMatrix(customPolygon([ pnr(.5, .053), pnr(.545, -.04, cr(.405)), pnr(.67, -.035, cr(.426)), pnr(.717, .066, cr(.574)), pnr(.722, .128), pnr(.777, .002, cr(.36)), pnr(.914, .149, cr(.66)), pnr(.926, .289, cr(.66)), pnr(.881, .346), pnr(.94, .344, cr(.126)), pnr(1.003, .437, cr(.255)) ], 2, true), (new Matrix).scale(1, f2(.742))),
            PuffyDiamond: () => customPolygon([ pnr(.87, .13, cr(.146)), pnr(.818, .357), pnr(1, .332, cr(.853)) ], 4, true),
            PixelCircle: () => customPolygon([ pnr(.5, 0), pnr(.704, 0), pnr(.704, .065), pnr(.843, .065), pnr(.843, .148), pnr(.926, .148), pnr(.926, .296), pnr(1, .296) ], 2, true),
            PixelTriangle: () => customPolygon([ pnr(.11, .5), pnr(.113, 0), pnr(.287, 0), pnr(.287, .087), pnr(.421, .087), pnr(.421, .17), pnr(.56, .17), pnr(.56, .265), pnr(.674, .265), pnr(.675, .344), pnr(.789, .344), pnr(.789, .439), pnr(.888, .439) ], 1, true),
            Bun: () => customPolygon([ pnr(.796, .5), pnr(.853, .518, cr(1)), pnr(.992, .631, cr(1)), pnr(.968, 1, cr(1)) ], 2, true),
            Heart: () => customPolygon([ pnr(.5, .268, cr(.016)), pnr(.792, -.066, cr(.958)), pnr(1.064, .276, cr(1)), pnr(.501, .946, cr(.129)) ], 1, true)
      };
      var cache = new Map;
      function materialShape(name) {
            let polygon = cache.get(name);
            if (polygon === void 0) {
                  polygon = builders[name]().normalized();
                  cache.set(name, polygon);
            }
            return polygon;
      }
      var INDETERMINATE = [ "SoftBurst", "Cookie9Sided", "Pentagon", "Pill", "Sunny", "Cookie4Sided", "Oval" ];
      var indeterminateIndicatorPolygons = () => INDETERMINATE.map(materialShape);
      var determinateIndicatorPolygons = () => [ transformedByMatrix(materialShape("Circle"), (new Matrix).rotateZ(f2(360 / 20))), materialShape("SoftBurst") ];
      function morphSequence(polygons, circularSequence) {
            const morphs = [];
            for (let i = 0; i < polygons.length; i++) if (i + 1 < polygons.length) morphs.push(new Morph(polygons[i].normalized(), polygons[i + 1].normalized())); else if (circularSequence) morphs.push(new Morph(polygons[i].normalized(), polygons[0].normalized()));
            return morphs;
      }
      function calculateScaleFactor(polygons) {
            let scaleFactor = 1;
            const bounds = [ 0, 0, 0, 0 ];
            const maxBounds = [ 0, 0, 0, 0 ];
            for (const polygon of polygons) {
                  polygon.calculateBounds(bounds);
                  polygon.calculateMaxBounds(maxBounds);
                  const scaleX = f2(f2(bounds[2] - bounds[0]) / f2(maxBounds[2] - maxBounds[0]));
                  const scaleY = f2(f2(bounds[3] - bounds[1]) / f2(maxBounds[3] - maxBounds[1]));
                  scaleFactor = Math.min(scaleFactor, Math.max(scaleX, scaleY));
            }
            return scaleFactor;
      }
      function processPath(path, width, height, scaleFactor) {
            const scaled = transformPath(path, (new Matrix).scale(f2(width * scaleFactor), f2(height * scaleFactor)));
            const [left, top, right, bottom] = pathBounds(scaled);
            const dx = f2(f2(width / 2) - f2(left + f2(f2(right - left) / 2)));
            const dy = f2(f2(height / 2) - f2(top + f2(f2(bottom - top) / 2)));
            return scaled.map(command2 => {
                  switch (command2[0]) {
                     case "M":
                     case "L":
                        return [ command2[0], f2(command2[1] + dx), f2(command2[2] + dy) ];

                     case "Q":
                        return [ "Q", f2(command2[1] + dx), f2(command2[2] + dy), f2(command2[3] + dx), f2(command2[4] + dy) ];

                     case "C":
                        return [ "C", f2(command2[1] + dx), f2(command2[2] + dy), f2(command2[3] + dx), f2(command2[4] + dy), f2(command2[5] + dx), f2(command2[6] + dy) ];

                     case "Z":
                        return command2;
                  }
            });
      }
      function determinateFrame(progress, morphCount) {
            const value = Number.isNaN(progress) ? 0 : Math.min(Math.max(f2(progress), 0), 1);
            const scaled = f2(morphCount * value);
            const morphIndex = Math.min(Math.trunc(scaled), morphCount - 1);
            const morphProgress = value === 1 && morphIndex === morphCount - 1 ? 1 : scaled % 1;
            return {
                  morphIndex: morphIndex,
                  morphProgress: morphProgress,
                  rotation: f2(-value * 180)
            };
      }
      var LoadingIndicatorShapes = class {
            morphs;
            scaleFactor;
            constructor(polygons, circularSequence, activeIndicatorScale) {
                  if (polygons.length < 2) throw new Error("indicatorPolygons should have, at least, two RoundedPolygons");
                  this.morphs = morphSequence(polygons, circularSequence);
                  this.scaleFactor = f2(calculateScaleFactor(polygons) * f2(activeIndicatorScale));
            }
            path(morphIndex, progress, size) {
                  const morph = this.morphs[morphIndex];
                  return processPath(morphToPath(morph, progress, {
                        startAngle: 0
                  }), size, size, this.scaleFactor);
            }
            pathData(morphIndex, progress, size) {
                  return toSvgPathData(this.path(morphIndex, progress, size));
            }
      };
      var defaultShapes = new Map;
      var customShapes = new WeakMap;
      function loadingIndicatorShapes(polygons, indeterminate, activeIndicatorScale) {
            const key = `${String(indeterminate)}:${String(activeIndicatorScale)}`;
            let cache2 = defaultShapes;
            if (polygons) {
                  cache2 = customShapes.get(polygons) ?? new Map;
                  customShapes.set(polygons, cache2);
            }
            let shapes = cache2.get(key);
            if (!shapes) {
                  const list = polygons ?? (indeterminate ? indeterminateIndicatorPolygons() : determinateIndicatorPolygons());
                  shapes = new LoadingIndicatorShapes(list, indeterminate, activeIndicatorScale);
                  cache2.set(key, shapes);
            }
            return shapes;
      }
      var SAMPLES = 32;
      function at(p, t) {
            let q = [ ...p ];
            while (q.length > 2) {
                  const next = [];
                  for (let i = 0; i + 3 < q.length; i += 2) next.push(q[i] + (q[i + 2] - q[i]) * t, q[i + 1] + (q[i + 3] - q[i + 1]) * t);
                  q = next;
            }
            return [ q[0], q[1] ];
      }
      function sub(p, t0, t1) {
            const left = (q, t) => {
                  const out = [ q[0], q[1] ];
                  let r = [ ...q ];
                  while (r.length > 2) {
                        const next = [];
                        for (let i = 0; i + 3 < r.length; i += 2) next.push(r[i] + (r[i + 2] - r[i]) * t, r[i + 1] + (r[i + 3] - r[i + 1]) * t);
                        out.push(next[0], next[1]);
                        r = next;
                  }
                  return out;
            };
            const reverse = q => {
                  const out = [];
                  for (let i = q.length - 2; i >= 0; i -= 2) out.push(q[i], q[i + 1]);
                  return out;
            };
            const head = t1 < 1 ? left(p, t1) : [ ...p ];
            const s = t1 > 0 ? t0 / t1 : 0;
            return s > 0 ? reverse(left(reverse(head), 1 - s)) : head;
      }
      var command = p => p.length === 4 ? [ "L", p[2], p[3] ] : p.length === 6 ? [ "Q", p[2], p[3], p[4], p[5] ] : [ "C", p[2], p[3], p[4], p[5], p[6], p[7] ];
      var PathMeasure = class {
            #segs=[];
            length=0;
            constructor(path, forceClosed = false) {
                  let x = 0;
                  let y = 0;
                  let startX = 0;
                  let startY = 0;
                  let total = 0;
                  let started = false;
                  let closed = forceClosed;
                  const add = p => {
                        const d = [ total ];
                        let [px, py] = [ p[0], p[1] ];
                        for (let i = 1; i <= SAMPLES; i++) {
                              const [qx, qy] = at(p, i / SAMPLES);
                              total += Math.hypot(qx - px, qy - py);
                              d.push(total);
                              px = qx;
                              py = qy;
                        }
                        if (total > d[0]) this.#segs.push({
                              p: p,
                              d: d
                        });
                  };
                  for (const c of path) {
                        if (c[0] === "M") {
                              if (started) break;
                              started = true;
                              [x, y, startX, startY] = [ c[1], c[2], c[1], c[2] ];
                              continue;
                        }
                        if (c[0] === "Z") {
                              closed = true;
                              break;
                        }
                        const p = [ x, y, ...c.slice(1) ];
                        add(p);
                        x = p[p.length - 2];
                        y = p[p.length - 1];
                  }
                  if (closed && (x !== startX || y !== startY)) add([ x, y, startX, startY ]);
                  this.length = total;
            }
            #find(d) {
                  const segs = this.#segs;
                  let i = 0;
                  while (i < segs.length - 1 && segs[i].d[SAMPLES] < d) i++;
                  const seg = segs[i];
                  let k = 1;
                  while (k < SAMPLES && seg.d[k] < d) k++;
                  const d0 = seg.d[k - 1];
                  const d1 = seg.d[k];
                  const t = (k - 1 + (d1 > d0 ? (d - d0) / (d1 - d0) : 0)) / SAMPLES;
                  return [ seg, Math.min(1, Math.max(0, t)) ];
            }
            getSegment(startD, stopD) {
                  const start2 = Math.max(0, startD);
                  const stop = Math.min(this.length, stopD);
                  if (!(start2 <= stop) || this.#segs.length === 0) return [];
                  const [seg0, t0] = this.#find(start2);
                  const [seg1, t1] = this.#find(stop);
                  const [mx, my] = at(seg0.p, t0);
                  const out = [ [ "M", mx, my ] ];
                  if (seg0 === seg1) {
                        out.push(t0 === t1 ? [ "L", mx, my ] : command(sub(seg0.p, t0, t1)));
                        return out;
                  }
                  const segs = this.#segs;
                  out.push(command(sub(seg0.p, t0, 1)));
                  for (let i = segs.indexOf(seg0) + 1; segs[i] !== seg1; i++) out.push(command(segs[i].p));
                  out.push(command(sub(seg1.p, 0, t1)));
                  return out;
            }
      };
      var capWidth = (s, width, height) => s.round === false || height > width ? 0 : Math.max(s.stroke / 2, s.trackStroke / 2);
      var LinearWavyPathCache = class {
            #full=null;
            #fullPath(input) {
                  const {width: width, height: height, wavelength: wavelength, stroke: stroke} = input;
                  const wavy = input.amplitude !== 0;
                  const key = [ width, height, wavy ? wavelength : 0, stroke ].join();
                  if (this.#full?.key === key) return this.#full;
                  const path = [ [ "M", 0, height / 2 ] ];
                  if (!wavy) path.push([ "L", width, height / 2 ]); else {
                        const half = wavelength / 2;
                        let anchorX = half;
                        let controlX = half / 2;
                        let controlY = height - stroke;
                        const end = width + wavelength * 2;
                        while (anchorX <= end) {
                              path.push([ "Q", controlX, controlY + height / 2, anchorX, height / 2 ]);
                              anchorX += half;
                              controlX += half;
                              controlY *= -1;
                        }
                  }
                  const measure = new PathMeasure(path, false);
                  const [left, , right] = pathBounds(path);
                  this.#full = {
                        key: key,
                        measure: measure,
                        scale: measure.length / (right - left + 1e-8)
                  };
                  return this.#full;
            }
            paths(input) {
                  const {width: width, height: height, fractions: fractions, amplitude: amplitude, waveOffset: waveOffset2, gap: gap} = input;
                  const {measure: measure, scale: scale} = this.#fullPath(input);
                  const cap = capWidth(input, width, height);
                  const halfHeight = height / 2;
                  const wavelength = input.wavelength;
                  const progress = [];
                  const track = [];
                  let adjustedGap = gap;
                  let activeVisible = false;
                  let nextEnd = width - cap;
                  track.push([ "M", nextEnd, halfHeight ]);
                  for (let i = 0; i + 1 < fractions.length; i += 2) {
                        const start2 = fractions[i];
                        const end = fractions[i + 1];
                        const barTail = start2 * width;
                        const barHead = end * width;
                        if (i === 0) {
                              adjustedGap = barHead < cap ? 0 : Math.min(barHead - cap, gap);
                              activeVisible = barHead >= cap;
                        }
                        const head = Math.min(Math.max(barHead, cap), width - cap);
                        const tail = Math.min(Math.max(barTail, cap), width - cap);
                        let part = [];
                        if (Math.abs(end - start2) > 0) {
                              const shift = amplitude !== 0 ? waveOffset2 * wavelength : 0;
                              part = measure.getSegment((tail + shift) * scale, (head + shift) * scale);
                              part = part.map(c => mapY(c, -Math.max(0, shift), amplitude, halfHeight));
                        }
                        progress.push(part);
                        const spacing = activeVisible ? adjustedGap + cap * 2 : adjustedGap;
                        if (nextEnd > head + spacing) track.push([ "L", Math.max(cap, head + spacing), halfHeight ]);
                        if (barHead > barTail) {
                              nextEnd = Math.max(cap, tail - spacing);
                              track.push([ "M", nextEnd, halfHeight ]);
                        }
                  }
                  if (nextEnd > cap) track.push([ "L", cap, halfHeight ]);
                  return {
                        track: track,
                        progress: progress,
                        capWidth: cap
                  };
            }
      };
      function mapY(c, dx, amplitude, halfHeight) {
            const y = v => amplitude * v + (1 - amplitude) * halfHeight;
            switch (c[0]) {
               case "M":
               case "L":
                  return [ c[0], c[1] + dx, y(c[2]) ];

               case "Q":
                  return [ "Q", c[1] + dx, y(c[2]), c[3] + dx, y(c[4]) ];

               case "C":
                  return [ "C", c[1] + dx, y(c[2]), c[3] + dx, y(c[4]), c[5] + dx, y(c[6]) ];

               case "Z":
                  return c;
            }
      }
      function linearWavyStopIndicator(progressEnd, width, maxSize, insets, trackStroke) {
            let size = Math.min(trackStroke, maxSize);
            const offset = size === trackStroke ? 0 : trackStroke / 4;
            let x = width - size - offset;
            const progressX = width * progressEnd + insets;
            if (x <= progressX) {
                  size = Math.max(0, size - (progressX - x));
                  x = progressX;
            }
            return size > 0 ? {
                  x: x,
                  size: size
            } : null;
      }
      var MIN_VERTICES = 5;
      var circularWavyVertexCount = (size, wavelength, stroke) => Math.max(MIN_VERTICES, Math.round(2 * Math.PI * (size / 2 - stroke / 2) / wavelength));
      var CircularWavyPathCache = class {
            #shapesKey="";
            #vertices=-1;
            #trackPolygon=null;
            #activePolygon=null;
            #morph=null;
            #full=null;
            #update(size, wavelength, stroke, requiresMorph) {
                  const key = [ size, wavelength ].join();
                  if (key === this.#shapesKey) {
                        if (requiresMorph && this.#morph === null) this.#morph = new Morph(this.#trackPolygon, this.#activePolygon);
                        return;
                  }
                  const n = circularWavyVertexCount(size, wavelength, stroke);
                  if (n !== this.#vertices) {
                        this.#trackPolygon = circle({
                              numVertices: n
                        }).normalized();
                        this.#activePolygon = star(n, {
                              innerRadius: .75,
                              rounding: new CornerRounding(.35, .4),
                              innerRounding: new CornerRounding(.5)
                        }).normalized();
                        this.#morph = requiresMorph ? new Morph(this.#trackPolygon, this.#activePolygon) : null;
                        this.#full = null;
                  }
                  this.#shapesKey = key;
                  this.#vertices = n;
            }
            paths(input, requiresMorph) {
                  const {size: size, wavelength: wavelength, stroke: stroke, motion: motion, start: start2, end: end, gap: gap} = input;
                  this.#update(size, wavelength, stroke, requiresMorph);
                  const full = this.#fullPaths(input);
                  const cap = capWidth(input, size, size);
                  const pStart = start2 * full.length;
                  const pStop = end * full.length;
                  const trackGap = Math.min(pStop, gap);
                  const insets = Math.min(pStop, cap);
                  const spacing = insets * 2 + trackGap;
                  let progress;
                  if (motion) {
                        const offset = Math.min(Math.max(input.waveOffset, 0), 1);
                        const shift = offset * full.length;
                        progress = full.measure.getSegment(pStart + shift, pStop + shift);
                        const angle2 = offset * 360 % 360;
                        if (angle2 !== 0) {
                              const [cx, cy] = full.center;
                              progress = translatePath(transformPath(translatePath(progress, -cx, -cy), (new Matrix).rotateZ(-angle2)), cx, cy);
                        }
                  } else progress = full.measure.getSegment(pStart, pStop);
                  const trackLength = full.track.length;
                  const track = trackLength > 0 ? full.track.getSegment(end * trackLength + spacing, trackLength - spacing) : [];
                  return {
                        track: track,
                        progress: progress,
                        vertexCount: this.#vertices
                  };
            }
            #fullPaths(input) {
                  const {size: size, stroke: stroke, amplitude: amplitude, motion: motion} = input;
                  const key = [ size, stroke, amplitude, motion, this.#vertices, this.#morph !== null ].join();
                  if (this.#full?.key === key) return this.#full;
                  const pivot = {
                        rotationPivotX: .5,
                        rotationPivotY: .5
                  };
                  const raw = this.#morph !== null ? morphToPath(this.#morph, amplitude, {
                        startAngle: 270,
                        repeatPath: motion,
                        ...pivot
                  }) : polygonToPath(amplitude === 1 ? this.#activePolygon : this.#trackPolygon, {
                        startAngle: 270,
                        repeatPath: motion
                  });
                  const progress = processPath2(raw, size, stroke);
                  const measure = new PathMeasure(progress, true);
                  const track = new PathMeasure(processPath2(polygonToPath(this.#trackPolygon, {
                        startAngle: 270
                  }), size, stroke), true);
                  const [left, top, right, bottom] = pathBounds(progress);
                  this.#full = {
                        key: key,
                        progress: progress,
                        measure: measure,
                        length: motion ? measure.length / 2 : measure.length,
                        center: [ (left + right) / 2, (top + bottom) / 2 ],
                        track: track
                  };
                  return this.#full;
            }
      };
      function processPath2(path, size, stroke) {
            const scaled = transformPath(path, (new Matrix).scale(size - stroke, size - stroke));
            const [left, top, right, bottom] = pathBounds(scaled);
            return translatePath(scaled, size / 2 - (left + right) / 2, size / 2 - (top + bottom) / 2);
      }
      var LONG_MAX = 2 ** 63;
      var LONG_MIN = -(2 ** 63);
      var MAX_LONG_MILLIS = 9223372036854;
      var toLong = x => Number.isNaN(x) ? 0 : x >= LONG_MAX ? LONG_MAX : x <= LONG_MIN ? LONG_MIN : Math.trunc(x);
      function estimateAnimationDurationMillis(stiffness, dampingRatio, initialVelocity, initialDisplacement, delta) {
            const f323 = Math.fround;
            if (f323(dampingRatio) === 0) return MAX_LONG_MILLIS;
            return estimateAnimationDurationMillisDouble(f323(stiffness), f323(dampingRatio), f323(initialVelocity), f323(initialDisplacement), f323(delta));
      }
      function estimateAnimationDurationMillisDouble(stiffness, dampingRatio, initialVelocity, initialDisplacement, delta) {
            const dampingCoefficient = 2 * dampingRatio * Math.sqrt(stiffness);
            const partialRoot = dampingCoefficient * dampingCoefficient - 4 * stiffness;
            const partialRootReal = partialRoot < 0 ? 0 : Math.sqrt(partialRoot);
            const partialRootImaginary = partialRoot < 0 ? Math.sqrt(Math.abs(partialRoot)) : 0;
            const firstRootReal = (-dampingCoefficient + partialRootReal) * .5;
            const firstRootImaginary = partialRootImaginary * .5;
            const secondRootReal = (-dampingCoefficient - partialRootReal) * .5;
            return estimateDurationInternal(firstRootReal, firstRootImaginary, secondRootReal, dampingRatio, initialVelocity, initialDisplacement, delta);
      }
      function estimateUnderDamped(firstRootReal, firstRootImaginary, p0, v0, delta) {
            const r = firstRootReal;
            const c1 = p0;
            const c2 = (v0 - r * c1) / firstRootImaginary;
            const c = Math.sqrt(c1 * c1 + c2 * c2);
            return Math.log(delta / c) / r;
      }
      var isNotFinite = x => !Number.isFinite(x);
      var iterateNewtonsMethod = (x, fn, fnPrime) => x - fn(x) / fnPrime(x);
      function estimateCriticallyDamped(firstRootReal, p0, v0, delta) {
            const r = firstRootReal;
            const c1 = p0;
            const c2 = v0 - r * c1;
            const t1 = Math.log(Math.abs(delta / c1)) / r;
            const t2 = (() => {
                  const guess = Math.log(Math.abs(delta / c2));
                  let t = guess;
                  for (let i = 0; i <= 5; i++) t = guess - Math.log(Math.abs(t / r));
                  return t;
            })() / r;
            let tCurr = isNotFinite(t1) ? t2 : isNotFinite(t2) ? t1 : Math.max(t1, t2);
            const tInflection = -(r * c1 + c2) / (r * c2);
            const xInflection = c1 * Math.exp(r * tInflection) + c2 * tInflection * Math.exp(r * tInflection);
            let signedDelta;
            if (Number.isNaN(tInflection) || tInflection <= 0) signedDelta = -delta; else if (tInflection > 0 && -xInflection < delta) {
                  if (c2 < 0 && c1 > 0) tCurr = 0;
                  signedDelta = -delta;
            } else {
                  tCurr = -2 / r - c1 / c2;
                  signedDelta = delta;
            }
            let tDelta = Number.MAX_VALUE;
            let iterations = 0;
            while (tDelta > .001 && iterations < 100) {
                  iterations++;
                  const tLast = tCurr;
                  tCurr = iterateNewtonsMethod(tCurr, t => (c1 + c2 * t) * Math.exp(r * t) + signedDelta, t => (c2 * (r * t + 1) + c1 * r) * Math.exp(r * t));
                  tDelta = Math.abs(tLast - tCurr);
            }
            return tCurr;
      }
      function estimateOverDamped(firstRootReal, secondRootReal, p0, v0, delta) {
            const r1 = firstRootReal;
            const r2 = secondRootReal;
            const c2 = (r1 * p0 - v0) / (r1 - r2);
            const c1 = p0 - c2;
            const t1 = Math.log(Math.abs(delta / c1)) / r1;
            const t2 = Math.log(Math.abs(delta / c2)) / r2;
            let tCurr = isNotFinite(t1) ? t2 : isNotFinite(t2) ? t1 : Math.max(t1, t2);
            const tInflection = Math.log(c1 * r1 / (-c2 * r2)) / (r2 - r1);
            const xInflection = () => c1 * Math.exp(r1 * tInflection) + c2 * Math.exp(r2 * tInflection);
            let signedDelta;
            if (Number.isNaN(tInflection) || tInflection <= 0) signedDelta = -delta; else if (tInflection > 0 && -xInflection() < delta) {
                  if (c2 > 0 && c1 < 0) tCurr = 0;
                  signedDelta = -delta;
            } else {
                  tCurr = Math.log(-c2 * r2 * r2 / (c1 * r1 * r1)) / (r1 - r2);
                  signedDelta = delta;
            }
            if (Math.abs(c1 * r1 * Math.exp(r1 * tCurr) + c2 * r2 * Math.exp(r2 * tCurr)) < 1e-4) return tCurr;
            let tDelta = Number.MAX_VALUE;
            let iterations = 0;
            while (tDelta > .001 && iterations < 100) {
                  iterations++;
                  const tLast = tCurr;
                  tCurr = iterateNewtonsMethod(tCurr, t => c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t) + signedDelta, t => c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t));
                  tDelta = Math.abs(tLast - tCurr);
            }
            return tCurr;
      }
      function estimateDurationInternal(firstRootReal, firstRootImaginary, secondRootReal, dampingRatio, initialVelocity, initialPosition, delta) {
            if (initialPosition === 0 && initialVelocity === 0) return 0;
            const v0 = initialPosition < 0 ? -initialVelocity : initialVelocity;
            const p0 = Math.abs(initialPosition);
            const seconds = dampingRatio > 1 ? estimateOverDamped(firstRootReal, secondRootReal, p0, v0, delta) : dampingRatio < 1 ? estimateUnderDamped(firstRootReal, firstRootImaginary, p0, v0, delta) : estimateCriticallyDamped(firstRootReal, p0, v0, delta);
            return toLong(seconds * 1e3);
      }
      var f32 = Math.fround;
      var STIFFNESS_VERY_LOW = 50;
      var DAMPING_RATIO_NO_BOUNCY = 1;
      var SpringSimulation = class {
            #naturalFreq=Math.sqrt(STIFFNESS_VERY_LOW);
            #dampingRatio=DAMPING_RATIO_NO_BOUNCY;
            #finalPosition;
            constructor(finalPosition) {
                  this.#finalPosition = f32(finalPosition);
            }
            get finalPosition() {
                  return this.#finalPosition;
            }
            set finalPosition(value) {
                  this.#finalPosition = f32(value);
            }
            get stiffness() {
                  return f32(this.#naturalFreq * this.#naturalFreq);
            }
            set stiffness(value) {
                  if (this.stiffness <= 0) throw new RangeError("Spring stiffness constant must be positive.");
                  this.#naturalFreq = Math.sqrt(f32(value));
            }
            get dampingRatio() {
                  return this.#dampingRatio;
            }
            set dampingRatio(value) {
                  if (value < 0) throw new RangeError("Damping ratio must be non-negative");
                  this.#dampingRatio = f32(value);
            }
            getAcceleration(lastDisplacement, lastVelocity) {
                  const adjustedDisplacement = f32(f32(lastDisplacement) - this.#finalPosition);
                  const k = this.#naturalFreq * this.#naturalFreq;
                  const c = 2 * this.#naturalFreq * this.#dampingRatio;
                  return f32(-k * adjustedDisplacement - c * f32(lastVelocity));
            }
            updateValues(lastDisplacement, lastVelocity, timeElapsed) {
                  const dampingRatio = this.#dampingRatio;
                  const naturalFreq = this.#naturalFreq;
                  const velocity0 = f32(lastVelocity);
                  const adjustedDisplacement = f32(f32(lastDisplacement) - this.#finalPosition);
                  const deltaT = Math.trunc(timeElapsed) / 1e3;
                  const dampingRatioSquared = dampingRatio * dampingRatio;
                  const r = -dampingRatio * naturalFreq;
                  let displacement;
                  let currentVelocity;
                  if (dampingRatio > 1) {
                        const s = naturalFreq * Math.sqrt(dampingRatioSquared - 1);
                        const gammaPlus = r + s;
                        const gammaMinus = r - s;
                        const coeffB = (gammaMinus * adjustedDisplacement - velocity0) / (gammaMinus - gammaPlus);
                        const coeffA = adjustedDisplacement - coeffB;
                        displacement = coeffA * Math.exp(gammaMinus * deltaT) + coeffB * Math.exp(gammaPlus * deltaT);
                        currentVelocity = coeffA * gammaMinus * Math.exp(gammaMinus * deltaT) + coeffB * gammaPlus * Math.exp(gammaPlus * deltaT);
                  } else if (dampingRatio === 1) {
                        const coeffA = adjustedDisplacement;
                        const coeffB = velocity0 + naturalFreq * adjustedDisplacement;
                        const nFdT = -naturalFreq * deltaT;
                        displacement = (coeffA + coeffB * deltaT) * Math.exp(nFdT);
                        currentVelocity = (coeffA + coeffB * deltaT) * Math.exp(nFdT) * -naturalFreq + coeffB * Math.exp(nFdT);
                  } else {
                        const dampedFreq = naturalFreq * Math.sqrt(1 - dampingRatioSquared);
                        const cosCoeff = adjustedDisplacement;
                        const sinCoeff = 1 / dampedFreq * (-r * adjustedDisplacement + velocity0);
                        const dFdT = dampedFreq * deltaT;
                        displacement = Math.exp(r * deltaT) * (cosCoeff * Math.cos(dFdT) + sinCoeff * Math.sin(dFdT));
                        currentVelocity = displacement * r + Math.exp(r * deltaT) * (-dampedFreq * cosCoeff * Math.sin(dFdT) + dampedFreq * sinCoeff * Math.cos(dFdT));
                  }
                  return {
                        value: f32(displacement + this.#finalPosition),
                        velocity: f32(currentVelocity)
                  };
            }
      };
      var DEFAULT_DISPLACEMENT_THRESHOLD = .01;
      var f322 = Math.fround;
      function simulation(spec, targetValue) {
            const sim = new SpringSimulation(targetValue);
            sim.dampingRatio = spec.dampingRatio;
            sim.stiffness = spec.stiffness;
            return sim;
      }
      function springValue(spec, playTimeMillis, initialValue, targetValue, initialVelocity = 0) {
            return simulation(spec, targetValue).updateValues(initialValue, initialVelocity, playTimeMillis).value;
      }
      function springVelocity(spec, playTimeMillis, initialValue, targetValue, initialVelocity = 0) {
            return simulation(spec, targetValue).updateValues(initialValue, initialVelocity, playTimeMillis).velocity;
      }
      function springDurationMillis(spec, initialValue, targetValue, initialVelocity = 0, visibilityThreshold = DEFAULT_DISPLACEMENT_THRESHOLD) {
            const sim = simulation(spec, targetValue);
            const threshold = f322(visibilityThreshold);
            return estimateAnimationDurationMillis(sim.stiffness, sim.dampingRatio, f322(f322(initialVelocity) / threshold), f322(f322(f322(initialValue) - f322(targetValue)) / threshold), 1);
      }
      var SpringAnimatable = class {
            constructor(value, visibilityThreshold = DEFAULT_DISPLACEMENT_THRESHOLD) {
                  this.visibilityThreshold = visibilityThreshold;
                  this.#value = value;
                  this.#target = value;
            }
            visibilityThreshold;
            #value;
            #velocity=0;
            #target;
            #from=0;
            #velocity0=0;
            #start=0;
            #duration=0;
            #spec=null;
            get value() {
                  return this.#value;
            }
            get velocity() {
                  return this.#velocity;
            }
            get target() {
                  return this.#target;
            }
            get isRunning() {
                  return this.#spec !== null;
            }
            snapTo(value) {
                  this.#spec = null;
                  this.#value = value;
                  this.#target = value;
                  this.#velocity = 0;
            }
            animateTo(target, spec, now, velocity) {
                  this.sample(now);
                  if (spec === null) {
                        this.snapTo(target);
                        return;
                  }
                  this.#from = this.#value;
                  this.#velocity0 = velocity ?? this.#velocity;
                  this.#target = target;
                  this.#start = now;
                  this.#spec = spec;
                  this.#duration = springDurationMillis(spec, this.#from, target, this.#velocity0, this.visibilityThreshold);
                  if (this.#duration <= 0) this.snapTo(target);
            }
            sample(now) {
                  const spec = this.#spec;
                  if (spec === null) return this.#value;
                  const elapsed = Math.max(0, now - this.#start);
                  if (elapsed >= this.#duration) {
                        this.snapTo(this.#target);
                        return this.#value;
                  }
                  this.#value = springValue(spec, elapsed, this.#from, this.#target, this.#velocity0);
                  this.#velocity = springVelocity(spec, elapsed, this.#from, this.#target, this.#velocity0);
                  return this.#value;
            }
      };
      var bezier = (p1, p2, t) => 3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t;
      var cubicBezier = (a, b, c, d) => fraction => {
            if (!(fraction > 0 && fraction < 1)) return fraction;
            let lo = 0;
            let hi = 1;
            for (let i = 0; i < 30; i++) {
                  const mid = (lo + hi) / 2;
                  if (bezier(a, c, mid) < fraction) lo = mid; else hi = mid;
            }
            return bezier(b, d, (lo + hi) / 2);
      };
      function parseCubicBezier(css) {
            const values = /cubic-bezier\(([^)]*)\)/.exec(css)?.[1]?.split(",").map(Number);
            return values?.length === 4 && values.every(Number.isFinite) ? cubicBezier(...values) : null;
      }
      var line = (t, [delay, duration], easing) => t <= delay ? 0 : t >= delay + duration ? 1 : easing((t - delay) / duration);
      function linearIndeterminateFractions(elapsedMillis, timing) {
            const t = Math.max(0, elapsedMillis) % timing.durationMillis;
            return [ line(t, timing.firstTail, timing.easing), line(t, timing.firstHead, timing.easing), line(t, timing.secondTail, timing.easing), line(t, timing.secondHead, timing.easing) ];
      }
      function circularIndeterminateFrame(elapsedMillis, timing) {
            const d = timing.durationMillis;
            const t = Math.max(0, elapsedMillis) % d;
            const steps = Math.round(d / timing.additionalDelayMillis);
            const step = timing.additionalRotation / steps;
            const index = Math.floor(t / timing.additionalDelayMillis);
            const within = t - index * timing.additionalDelayMillis;
            const additional = step * index + step * Math.min(1, within / timing.additionalDurationMillis);
            const half = d / 2;
            const range = timing.maxProgress - timing.minProgress;
            const sweep = t <= half ? timing.minProgress + range * (t / half) : timing.maxProgress - range * timing.easing((t - half) / half);
            return {
                  rotation: timing.rotation * t / d + additional,
                  sweep: sweep
            };
      }
      var FULL_ROTATION = 360;
      var QUARTER_ROTATION = FULL_ROTATION / 4;
      var initialIndeterminateFrame = {
            morphIndex: 0,
            morphProgress: 0,
            rotation: QUARTER_ROTATION
      };
      var morphSpringDurationMillis = timing => springDurationMillis(timing.spring, 0, 1, 0, timing.visibilityThreshold);
      function indeterminateFrame(elapsedMillis, morphCount, timing) {
            const t = Math.max(0, elapsedMillis);
            const springMillis = morphSpringDurationMillis(timing);
            const period = Math.max(timing.morphIntervalMillis, springMillis);
            const completed = Math.floor(t / period);
            const local = t - completed * period;
            const running = local < springMillis;
            const finished = running ? completed : completed + 1;
            const morphIndex = finished % morphCount;
            const targetAngle = QUARTER_ROTATION * (finished + 1) % FULL_ROTATION;
            const morphProgress = running ? springValue(timing.spring, Math.floor(local), 0, 1) : 0;
            const globalRotation = FULL_ROTATION * Math.floor(t % timing.rotationDurationMillis) / timing.rotationDurationMillis;
            return {
                  morphIndex: morphIndex,
                  morphProgress: morphProgress,
                  rotation: morphProgress * QUARTER_ROTATION + targetAngle + globalRotation
            };
      }
      var SVG_NS = "http://www.w3.org/2000/svg";
      var instances = new WeakMap;
      var reducedMotion = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
      var linearTiming = {
            durationMillis: 1750,
            firstHead: [ 0, 1e3 ],
            firstTail: [ 250, 1e3 ],
            secondHead: [ 650, 850 ],
            secondTail: [ 900, 850 ],
            easing: parseCubicBezier("cubic-bezier(0.3, 0, 0.8, 0.15)") ?? (value => value)
      };
      var circularTiming = {
            durationMillis: 6e3,
            rotation: 1080,
            additionalRotation: 360,
            additionalDelayMillis: 1500,
            additionalDurationMillis: 300,
            minProgress: .1,
            maxProgress: .87,
            easing: parseCubicBezier("cubic-bezier(0.2, 0, 0, 1)") ?? (value => value)
      };
      var loadingTiming = {
            morphIntervalMillis: 650,
            rotationDurationMillis: 4666,
            spring: {
                  dampingRatio: .6,
                  stiffness: 200
            },
            visibilityThreshold: .1
      };
      var loadingShapes = loadingIndicatorShapes(null, true, 1);
      var linearCache = new WeakMap;
      var circularCache = new WeakMap;
      function clamp(value, min, max) {
            return Math.min(Math.max(value, min), max);
      }
      function readNumber(element, name, fallback) {
            const value = Number.parseFloat(element.getAttribute(name) ?? "");
            return Number.isFinite(value) ? value : fallback;
      }
      function readProgress(element) {
            const max = readNumber(element, "max", 100);
            const value = readNumber(element, "value", 0);
            return clamp(max > 0 ? value / max : 0, 0, 1);
      }
      function svgElement(tag, className) {
            const element = document.createElementNS(SVG_NS, tag);
            element.setAttribute("class", className);
            return element;
      }
      function span(className) {
            const element = document.createElement("span");
            element.className = className;
            return element;
      }
      function setAria(element, indeterminate, value) {
            element.setAttribute("role", "progressbar");
            if (indeterminate) {
                  element.removeAttribute("aria-valuemin");
                  element.removeAttribute("aria-valuemax");
                  element.removeAttribute("aria-valuenow");
            } else {
                  element.setAttribute("aria-valuemin", "0");
                  element.setAttribute("aria-valuemax", "100");
                  element.setAttribute("aria-valuenow", String(Math.round(value * 100)));
            }
      }
      function makeFlatLinear(element, indeterminate) {
            const parts = indeterminate ? [ "progress-track", "progress-indicator", "progress-track", "progress-indicator", "progress-track" ] : [ "progress-track", "progress-indicator", "progress-stop" ];
            element.replaceChildren(...parts.map(span));
      }
      function makeWaveLinear(element, indeterminate) {
            const svg = svgElement("svg", "progress-wave");
            svg.setAttribute("aria-hidden", "true");
            svg.setAttribute("focusable", "false");
            svg.appendChild(svgElement("path", "progress-wave-track"));
            svg.appendChild(svgElement("path", "progress-wave-indicator"));
            if (indeterminate) svg.appendChild(svgElement("path", "progress-wave-indicator")); else svg.appendChild(svgElement("circle", "progress-wave-stop"));
            element.replaceChildren(svg);
      }
      function makeCircular(element, wave) {
            const svg = svgElement("svg", "progress-svg");
            svg.setAttribute("viewBox", "0 0 100 100");
            svg.setAttribute("aria-hidden", "true");
            svg.setAttribute("focusable", "false");
            const tag = wave ? "path" : "circle";
            svg.appendChild(svgElement(tag, "progress-track"));
            svg.appendChild(svgElement(tag, "progress-indicator"));
            element.replaceChildren(svg);
      }
      function makeShape(element) {
            const svg = svgElement("svg", "progress-morph-svg");
            svg.setAttribute("viewBox", "0 0 100 100");
            svg.setAttribute("aria-hidden", "true");
            svg.setAttribute("focusable", "false");
            svg.appendChild(svgElement("path", "progress-morph-path"));
            element.replaceChildren(svg);
      }
      function cssNumber(element, property, fallback) {
            const value = Number.parseFloat(getComputedStyle(element).getPropertyValue(property));
            return Number.isFinite(value) ? value : fallback;
      }
      function drawLinearWave(element, state, now) {
            const svg = element.querySelector(".progress-wave");
            if (!svg || element.clientWidth <= 0 || element.clientHeight <= 0) return;
            const width = element.clientWidth;
            const height = element.clientHeight;
            svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
            const stroke = cssNumber(element, "--progress-active-thickness", 4);
            const trackStroke = cssNumber(element, "--progress-track-thickness", 4);
            const gap = cssNumber(element, "--progress-gap", 4);
            const wavelength = cssNumber(element, "--progress-wave-length", 40);
            const indeterminate = element.classList.contains("indeterminate");
            const amplitude = indeterminate || state.value > .1 && state.value < .95 ? 1 : 0;
            const fractions = indeterminate ? linearIndeterminateFractions(now - state.started, linearTiming) : [ 0, state.value ];
            const cache2 = linearCache.get(element) ?? new LinearWavyPathCache;
            linearCache.set(element, cache2);
            const paths = cache2.paths({
                  width: width,
                  height: height,
                  wavelength: wavelength,
                  fractions: fractions,
                  amplitude: amplitude,
                  waveOffset: reducedMotion?.matches ? 0 : (now - state.started) / 1e3 % 1,
                  gap: gap,
                  stroke: stroke,
                  trackStroke: trackStroke
            });
            const children = [ ...svg.children ];
            children[0]?.setAttribute("d", toSvgPathData(paths.track, 3));
            children.slice(1).forEach((child, index) => {
                  if (child.localName === "path") child.setAttribute("d", toSvgPathData(paths.progress[index] ?? [], 3)); else {
                        const stop = linearWavyStopIndicator(state.value, width, trackStroke, paths.capWidth, trackStroke);
                        const radius = stop ? stop.size / 2 : 0;
                        child.setAttribute("cx", String(stop ? stop.x + radius : 0));
                        child.setAttribute("cy", String(height / 2));
                        child.setAttribute("r", String(radius));
                  }
            });
      }
      function drawFlatLinearIndeterminate(element, state, now) {
            const [firstTail, firstHead, secondTail, secondHead] = linearIndeterminateFractions(now - state.started, linearTiming);
            const width = element.clientWidth;
            const height = element.clientHeight;
            const gap = cssNumber(element, "--progress-gap", 6) + height;
            const parts = [ ...element.children ];
            const setPart = (part, start2, end, visible) => {
                  if (!part) return;
                  const half = height / 2;
                  const clampedStart = Math.max(0, Math.min(width, start2));
                  const clampedEnd = Math.max(0, Math.min(width, end));
                  const x = clampedStart - half;
                  const length = visible ? Math.max(0, clampedEnd - clampedStart + height) : 0;
                  part.style.insetInlineStart = "0px";
                  part.style.inlineSize = `${length}px`;
                  part.style.transform = `translate3d(${x}px, 0, 0)`;
            };
            setPart(parts[0], firstHead * width + gap, width, width - gap - firstHead * width > 0);
            setPart(parts[1], firstTail * width, firstHead * width, firstHead > firstTail);
            setPart(parts[2], secondHead * width + gap, firstTail * width - (firstTail < 1 ? gap : 0), firstTail * width - gap > 0);
            setPart(parts[3], secondTail * width, secondHead * width, secondHead > secondTail);
            setPart(parts[4], 0, secondTail * width - (secondTail < 1 ? gap : 0), secondTail * width - gap > 0);
      }
      function drawFlatCircularIndeterminate(element, state, now) {
            const svg = element.querySelector(".progress-svg");
            const indicator = svg?.querySelector(".progress-indicator");
            if (!svg || !indicator) return;
            const frame = circularIndeterminateFrame(now - state.started, circularTiming);
            svg.style.rotate = `${frame.rotation}deg`;
            indicator.style.strokeDasharray = `${frame.sweep * 100} 100`;
      }
      function drawCircularWave(element, state, now) {
            const svg = element.querySelector(".progress-svg");
            if (!svg) return;
            const size = Math.min(element.clientWidth, element.clientHeight);
            if (size <= 0) return;
            svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
            const stroke = cssNumber(element, "--progress-active-thickness", 4);
            const trackStroke = cssNumber(element, "--progress-track-thickness", 4);
            const gap = cssNumber(element, "--progress-gap", 4);
            const wavelength = cssNumber(element, "--progress-wave-length", 15);
            const indeterminate = element.classList.contains("indeterminate");
            const vertexCount = circularWavyVertexCount(size, wavelength, stroke);
            const travel = wavelength * 1e3 * vertexCount;
            let end = state.value;
            let rotation = 0;
            if (indeterminate) {
                  const frame = circularIndeterminateFrame(now - state.started, circularTiming);
                  end = frame.sweep;
                  rotation = frame.rotation + 90;
            }
            const cache2 = circularCache.get(element) ?? new CircularWavyPathCache;
            circularCache.set(element, cache2);
            const paths = cache2.paths({
                  size: size,
                  wavelength: wavelength,
                  start: 0,
                  end: end,
                  amplitude: indeterminate || state.value > .1 && state.value < .95 ? 1 : 0,
                  waveOffset: reducedMotion?.matches ? 0 : (now - state.started) / travel % 1,
                  motion: !reducedMotion?.matches,
                  gap: gap,
                  stroke: stroke,
                  trackStroke: trackStroke
            }, false);
            const children = [ ...svg.children ];
            children[0]?.setAttribute("d", toSvgPathData(paths.track, 3));
            children[1]?.setAttribute("d", toSvgPathData(paths.progress, 3));
            svg.style.transform = `rotate(${rotation}deg)`;
      }
      function drawShape(element, state, now) {
            const svg = element.querySelector(".progress-morph-svg");
            const path = svg?.querySelector(".progress-morph-path");
            if (!path) return;
            const determinate = element.hasAttribute("value");
            const frame = determinate ? determinateFrame(state.value, 1) : reducedMotion?.matches ? initialIndeterminateFrame : indeterminateFrame(now - state.started, loadingShapes.morphs.length, loadingTiming);
            const morphs = determinate ? loadingIndicatorShapes(null, false, 1) : loadingShapes;
            path.setAttribute("d", morphs.pathData(frame.morphIndex, frame.morphProgress, 100));
            svg.style.transform = `rotate(${String(Math.round(frame.rotation * 1e3) / 1e3)}deg)`;
      }
      function render(element, state) {
            const indeterminate = element.classList.contains("indeterminate") || !element.hasAttribute("value");
            const wave = element.classList.contains("wave");
            const circular = element.classList.contains("circular");
            const morph = element.classList.contains("morph");
            const target = indeterminate ? 0 : readProgress(element);
            const now = performance.now();
            if (indeterminate) {
                  state.valueAnimation = void 0;
                  state.value = 0;
            } else if (!state.valueAnimation) {
                  state.valueAnimation = new SpringAnimatable(target, .001);
                  state.value = target;
            } else if (target !== state.target) {
                  state.valueAnimation.animateTo(target, reducedMotion?.matches ? null : {
                        dampingRatio: 1,
                        stiffness: 50
                  }, now);
                  state.value = state.valueAnimation.sample(now);
            } else state.value = state.valueAnimation.sample(now);
            state.target = target;
            setAria(element, indeterminate, state.value);
            element.toggleAttribute("data-driven", true);
            element.toggleAttribute("data-js-indeterminate", indeterminate && !wave && !morph);
            element.style.setProperty("--progress-value", String(state.value));
            const signature = [ morph ? "morph" : circular ? "circular" : "linear", wave, indeterminate ].join("|");
            if (state.signature !== signature) {
                  state.signature = signature;
                  if (morph) makeShape(element); else if (circular) makeCircular(element, wave); else if (wave) makeWaveLinear(element, indeterminate); else makeFlatLinear(element, indeterminate);
            }
            if (circular && !wave && !morph) element.querySelectorAll("circle").forEach(circle2 => circle2.setAttribute("pathLength", "100"));
      }
      function start(element) {
            let state = instances.get(element);
            if (!state) {
                  state = {
                        signature: "",
                        started: performance.now(),
                        value: 0,
                        target: 0,
                        frame: 0
                  };
                  instances.set(element, state);
            }
            state.started = performance.now();
            render(element, state);
            state.observer?.disconnect();
            state.observer = new MutationObserver(() => {
                  state.started = performance.now();
                  render(element, state);
                  schedule(element, state);
            });
            state.observer.observe(element, {
                  attributes: true,
                  attributeFilter: [ "class", "value", "max", "aria-label" ]
            });
            schedule(element, state);
      }
      function schedule(element, state) {
            if (state.frame) return;
            const step = now => {
                  state.frame = 0;
                  if (!element.isConnected) return;
                  if (state.valueAnimation?.isRunning) {
                        state.value = state.valueAnimation.sample(now);
                        element.style.setProperty("--progress-value", String(state.value));
                  }
                  if (element.classList.contains("morph")) drawShape(element, state, now); else if (element.classList.contains("wave")) if (element.classList.contains("circular")) drawCircularWave(element, state, now); else drawLinearWave(element, state, now); else if (element.classList.contains("linear") && element.classList.contains("indeterminate")) drawFlatLinearIndeterminate(element, state, now); else if (element.classList.contains("circular") && element.classList.contains("indeterminate")) drawFlatCircularIndeterminate(element, state, now);
                  if (state.valueAnimation?.isRunning || element.classList.contains("morph") || element.classList.contains("wave") || element.classList.contains("indeterminate") && (element.classList.contains("linear") || element.classList.contains("circular"))) state.frame = requestAnimationFrame(step);
            };
            state.frame = requestAnimationFrame(step);
      }
      function scan(root) {
            if (root instanceof HTMLElement && root.classList.contains("progress")) start(root);
            root.querySelectorAll?.(".progress").forEach(start);
      }
      scan(document);
      new MutationObserver(records => {
            records.forEach(record => record.addedNodes.forEach(node => {
                  if (node instanceof HTMLElement) scan(node);
            }));
      }).observe(document.documentElement, {
            childList: true,
            subtree: true
      });
      window.OllyProgress = {
            refresh: scan
      };
})();

/* Badges */

(() => {
      window.Badges = {};

      document.querySelectorAll(".badge[name]").forEach(badge => {
            const name = badge.getAttribute("name");

            const host = Array.from(
                  document.querySelectorAll("[host]")
            ).find(element => element.getAttribute("host") === name);

            if (!host) {
                  console.warn(`Badge host "${name}" not found.`);
                  return;
            }

            const count = {
                  value: 0
            };

            const api = {
                  get value() {
                        return count.value;
                  },

                  set value(value) {
                        count.value = Math.max(0, Number(value) || 0);
                        update();
                  },

                  increment(amount = 1) {
                        this.value += amount;
                  },

                  decrement(amount = 1) {
                        this.value -= amount;
                  },

                  reset() {
                        this.value = 0;
                  }
            };

            window.Badges[name] = api;

            badge.style.position = "fixed";
            badge.style.zIndex = "999";
            badge.style.pointerEvents = "none";

            function update() {
                  if (badge.classList.contains("number")) {
                        badge.textContent = count.value > 9
                              ? "9+"
                              : count.value;

                        badge.hidden = count.value === 0;
                  } else {
                        badge.textContent = "";
                        badge.hidden = false;
                  }

                  positionBadge();
            }

            function positionBadge() {
                  if (!host.isConnected || !badge.isConnected) return;

                  const rect = host.getBoundingClientRect();

                  badge.style.left =
                        `${rect.right - 6}px`;

                  badge.style.top =
                        `${rect.top - 6}px`;
            }

            window.addEventListener("resize", positionBadge);
            window.addEventListener("scroll", positionBadge, true);

            if ("ResizeObserver" in window) {
                  const observer = new ResizeObserver(positionBadge);
                  observer.observe(host);
            }

            update();
      });
})();

// sheet

(() => {
      document.querySelectorAll(".sheet[name]").forEach(sheet => {
            const name = sheet.getAttribute("name");

            if (!sheet.querySelector(":scope > .handle")) {
                  const handle = document.createElement("div");
                  handle.className = "handle";
                  sheet.prepend(handle);
            }

            if (![...document.querySelectorAll(".sheet-backdrop")].some(b => b.getAttribute("name") === name)) {
                  const backdrop = document.createElement("div");
                  backdrop.className = "sheet-backdrop";
                  backdrop.setAttribute("name", name);
                  sheet.before(backdrop);
            }
      });

      function getSheet(name) {
            return [...document.querySelectorAll(".sheet")]
                  .find(el => el.getAttribute("name") === name);
      }

      function getBackdrop(name) {
            return [...document.querySelectorAll(".sheet-backdrop")]
                  .find(el => el.getAttribute("name") === name);
      }

      function show(name, host) {
            const sheet = getSheet(name);
            const backdrop = getBackdrop(name);
            if (!sheet) return;

            sheet.style.transform = "";
            sheet.style.transition = "";
            sheet.classList.add("open");

            if (backdrop) {
                  backdrop.style.opacity = "";
                  backdrop.classList.add("open");
            }
            if (host) host.setAttribute("aria-expanded", "true");
      }

      function hide(name, host) {
            const sheet = getSheet(name);
            const backdrop = getBackdrop(name);
            if (!sheet) return;

            sheet.style.transform = "";
            sheet.style.transition = "";
            sheet.classList.remove("open");

            if (backdrop) {
                  backdrop.style.opacity = "";
                  backdrop.classList.remove("open");
            }
            if (host) host.setAttribute("aria-expanded", "false");
      }

      function enableDrag(sheet, name, host) {
            const handle = sheet.querySelector(":scope > .handle");
            if (!handle || handle._dragBound) return;
            handle._dragBound = true;

            let startY = 0;
            let currentY = 0;
            let dragging = false;
            const backdrop = getBackdrop(name);

            handle.addEventListener("pointerdown", (e) => {
                  if (!sheet.classList.contains("open")) return;
                  if (e.button !== 0 && e.pointerType === "mouse") return;

                  dragging = true;
                  startY = e.clientY;
                  currentY = 0;

                  sheet.style.transition = "none";
                  if (backdrop) backdrop.style.transition = "none";

                  handle.setPointerCapture(e.pointerId);
                  e.preventDefault();
            });

            handle.addEventListener("pointermove", (e) => {
                  if (!dragging) return;

                  currentY = Math.max(0, e.clientY - startY);
                  sheet.style.transform = `translateY(${currentY}px)`;

                  if (backdrop) {
                        const progress = Math.min(1, currentY / (sheet.offsetHeight || 300));
                        backdrop.style.opacity = String(1 - progress * 0.85);
                  }
            });

            const endDrag = (e) => {
                  if (!dragging) return;
                  dragging = false;

                  try {
                        handle.releasePointerCapture(e.pointerId);
                  } catch (_) {}

                  sheet.style.transition = "";
                  if (backdrop) backdrop.style.transition = "";

                  const threshold = Math.min(120, (sheet.offsetHeight || 300) * 0.25);

                  if (currentY > threshold) {
                        sheet.style.transform = "";
                        hide(name, host);
                  } else {
                        sheet.style.transform = "";
                        if (backdrop) backdrop.style.opacity = "";
                  }

                  currentY = 0;
            };

            handle.addEventListener("pointerup", endDrag);
            handle.addEventListener("pointercancel", endDrag);
      }

      document.querySelectorAll("button[host]").forEach(host => {
            const name = host.getAttribute("host");
            const sheet = getSheet(name);
            if (!sheet) return;

            enableDrag(sheet, name, host);

            host.addEventListener("click", (e) => {
                  e.stopPropagation();
                  sheet.classList.contains("open") ? hide(name, host) : show(name, host);
            });

            const backdrop = getBackdrop(name);
            if (backdrop) {
                  backdrop.addEventListener("click", () => hide(name, host));
            }

            sheet.querySelectorAll("button").forEach(btn => {
                  btn.addEventListener("click", () => hide(name, host));
            });
      });

      document.addEventListener("keydown", (e) => {
            if (e.key !== "Escape") return;
            document.querySelectorAll(".sheet.open").forEach(sheet => {
                  const name = sheet.getAttribute("name");
                  const host = document.querySelector(`button[host="${name}"]`);
                  hide(name, host);
            });
      });
})();

// fab menu

(() => {
const bindings = new Set();

const getTarget = menu => {
      const name = menu.getAttribute("name");
      if (!name) return null;

      return document.querySelector(`button[host="${CSS.escape(name)}"]`);
};

const getActions = menu => [...menu.children]
      .filter(child => child instanceof HTMLButtonElement && !child.classList.contains("fab-menu-toggle"));

const ensureMorph = target => {
      if (target.querySelector(".fab-menu-icon")) return;

      const label = document.createElement("span");
      const morph = document.createElement("span");
      const horizontal = document.createElement("span");
      const vertical = document.createElement("span");

      label.className = "fab-menu-icon";
      morph.className = "fab-menu-morph";
      horizontal.className = "fab-menu-line fab-menu-line-horizontal";
      vertical.className = "fab-menu-line fab-menu-line-vertical";
      label.setAttribute("aria-hidden", "true");
      morph.append(horizontal, vertical);
      label.append(morph);

      target.replaceChildren(label);
};

const position = binding => {
      if (!binding.open) return;

      const { menu, target } = binding;
      const rect = target.getBoundingClientRect();
      const margin = 16;
      const gap = 8;
      const width = menu.offsetWidth;
      const height = menu.offsetHeight;
      const above = rect.top - margin;
      const below = innerHeight - rect.bottom - margin;
      const fitsAbove = above >= height + gap;
      const fitsBelow = below >= height + gap;
      const side = fitsBelow
            ? "below"
            : fitsAbove || above >= below
                  ? "above"
                  : "below";
      const left = Math.max(margin, Math.min(
            rect.right - width,
            innerWidth - width - margin
      ));
      const top = side === "above"
            ? rect.top - height - gap
            : rect.bottom + gap;

      menu.dataset.side = side;
      menu.style.left = `${left}px`;
      menu.style.top = `${Math.max(margin, Math.min(top, innerHeight - height - margin))}px`;
};

const close = (binding, restoreFocus = false) => {
      if (!binding.open) return;

      binding.open = false;
      binding.menu.classList.remove("open");
      binding.target.classList.remove("is-open");
      binding.target.setAttribute("aria-expanded", "false");

      if (restoreFocus) binding.target.focus();
};

const open = binding => {
      bindings.forEach(other => {
            if (other !== binding) close(other);
      });

      binding.open = true;
      binding.menu.classList.add("open");
      binding.target.classList.add("is-open");
      binding.target.setAttribute("aria-expanded", "true");
      binding.menu.dataset.side = "above";
      position(binding);
      binding.target.focus();
};

const init = menu => {
      if (!(menu instanceof HTMLDivElement) || menu.dataset.fabMenuReady === "true") return;

      const target = getTarget(menu);
      const actions = getActions(menu);
      if (!target || actions.length < 1) return;

      menu.dataset.fabMenuReady = "true";
      ensureMorph(target);
      target.classList.add("fab-menu-toggle");
      target.dataset.fabColor = menu.dataset.color || "primary";
      target.type = "button";
      target.setAttribute("aria-haspopup", "menu");
      target.setAttribute("aria-expanded", "false");
      target.setAttribute("aria-controls", menu.id || `${menu.getAttribute("name")}-menu`);
      menu.id ||= `${menu.getAttribute("name")}-menu`;
      menu.setAttribute("role", "menu");
      menu.setAttribute("aria-label", menu.getAttribute("aria-label") || menu.getAttribute("name"));
      actions.forEach(action => {
            action.type = "button";
            action.setAttribute("role", "menuitem");
            action.addEventListener("click", () => close(binding));
      });

      const binding = {
            menu,
            target,
            open: false
      };

      target.addEventListener("click", event => {
            event.stopPropagation();
            binding.open ? close(binding, true) : open(binding);
      });

      menu.addEventListener("click", event => event.stopPropagation());
      window.addEventListener("resize", () => position(binding));
      window.addEventListener("scroll", () => position(binding), true);
      bindings.add(binding);
};

document.querySelectorAll(".fab-menu").forEach(init);

document.addEventListener("click", () => {
      bindings.forEach(binding => close(binding));
});

document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;

      bindings.forEach(binding => {
            if (binding.open) close(binding, true);
      });
});

const observer = new MutationObserver(records => {
      records.forEach(record => {
            record.addedNodes.forEach(node => {
                  if (!(node instanceof Element)) return;

                  if (node.matches(".fab-menu")) init(node);
                  node.querySelectorAll(".fab-menu").forEach(init);
            });
      });
});

observer.observe(document.documentElement, {
      childList: true,
      subtree: true
});
})();
