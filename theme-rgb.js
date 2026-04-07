/**
 * Auto-generates light/dark theme palettes from a base RGB triple (stored per session).
 */
(function () {
  function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
  }

  function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
          break;
        case g:
          h = ((b - r) / d + 2) / 6;
          break;
        default:
          h = ((r - g) / d + 4) / 6;
      }
    }
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
  }

  function getOrCreateBaseRGB() {
    try {
      const raw = sessionStorage.getItem("mpjeThemeRGB");
      if (raw) {
        const o = JSON.parse(raw);
        if (typeof o.r === "number" && typeof o.g === "number" && typeof o.b === "number") {
          return {
            r: clamp(o.r, 0, 255),
            g: clamp(o.g, 0, 255),
            b: clamp(o.b, 0, 255)
          };
        }
      }
    } catch (e) {
      /* ignore */
    }
    const r = 55 + Math.floor(Math.random() * 170);
    const g = 55 + Math.floor(Math.random() * 170);
    const b = 55 + Math.floor(Math.random() * 170);
    const o = { r, g, b };
    try {
      sessionStorage.setItem("mpjeThemeRGB", JSON.stringify(o));
    } catch (e) {
      /* ignore */
    }
    return o;
  }

  function applyPalette(isDark) {
    const { r, g, b } = getOrCreateBaseRGB();
    const [h, sat] = rgbToHsl(r, g, b);
    const s = clamp(sat, 25, 92);
    const root = document.documentElement;

    root.style.setProperty("--theme-r", String(r));
    root.style.setProperty("--theme-g", String(g));
    root.style.setProperty("--theme-b", String(b));

    const sGradA = clamp(s + 14, 52, 92);
    const sGradB = clamp(s + 6, 45, 85);

    /* Apple-like neutrals + system blues; hue from session RGB only tints subtle gradients */
    if (!isDark) {
      root.style.setProperty("--bg", "#fbfbfd");
      root.style.setProperty("--text", "#1d1d1f");
      root.style.setProperty("--muted", "#6e6e73");
      root.style.setProperty("--card", "#ffffff");
      root.style.setProperty("--border", "#d2d2d7");
      root.style.setProperty("--accent", "#0071e3");
      root.style.setProperty("--accent-text", "#ffffff");
      root.style.setProperty("--grad-a", `hsl(${h}, ${clamp(sGradA, 35, 55)}%, 54%)`);
      root.style.setProperty("--grad-b", `hsl(${(h + 18) % 360}, ${clamp(sGradB, 30, 50)}%, 58%)`);
    } else {
      root.style.setProperty("--bg", "#000000");
      root.style.setProperty("--text", "#f5f5f7");
      root.style.setProperty("--muted", "#a1a1a6");
      root.style.setProperty("--card", "#1d1d1f");
      root.style.setProperty("--border", "#424245");
      root.style.setProperty("--accent", "#2997ff");
      root.style.setProperty("--accent-text", "#ffffff");
      root.style.setProperty("--grad-a", `hsl(${h}, ${clamp(s + 15, 45, 70)}%, 58%)`);
      root.style.setProperty("--grad-b", `hsl(${(h + 22) % 360}, ${clamp(s + 10, 40, 65)}%, 55%)`);
    }
  }

  function refresh() {
    const isDark = document.body.classList.contains("dark");
    applyPalette(isDark);
  }

  function init() {
    const saved = localStorage.getItem("mpjeTheme");
    if (saved === "dark") document.body.classList.add("dark");
    else document.body.classList.remove("dark");
    refresh();
  }

  window.MPJESTheme = { refresh, init, getOrCreateBaseRGB };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
