// The game works without a host SDK. Reflow when a webview or keyboard resizes.
const root = document.documentElement;
const coarse = matchMedia("(pointer:coarse)");
export const view = { width: 0, height: 0, compact: false, portrait: false };
function measure() {
  const h = Math.round(
    Math.min(innerHeight, window.visualViewport?.height || innerHeight),
  );
  root.style.setProperty("--window-h", h + "px");
}
measure();
const canvas = document.getElementById("game");
function layout() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const compact = w <= 700 || h <= 550 || coarse.matches;
  const portrait = (compact || w / h < 1.04) && w <= h * 1.07;
  Object.assign(view, {
    width: w,
    height: h,
    compact: compact || portrait,
    portrait,
  });
  root.toggleAttribute("data-small", view.compact);
  root.toggleAttribute("data-tall", portrait);
  root.toggleAttribute("data-side", view.compact && !portrait);
  root.toggleAttribute("data-short", h < 690);
  root.toggleAttribute("data-mini", h < 550);
  root.style.setProperty("--game-h", h + "px");
  window.dispatchEvent(new Event("game-resize"));
}
layout();
new ResizeObserver(layout).observe(canvas);
coarse.addEventListener("change", layout);
window.visualViewport?.addEventListener("resize", measure);
window.addEventListener("resize", measure);

export function vibrate(ms = 12) {
  if (!view.compact || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  try {
    const tg = window.Telegram?.WebApp;
    if (tg?.initData && tg.isVersionAtLeast?.("6.1") && tg.HapticFeedback)
      tg.HapticFeedback.impactOccurred(
        Array.isArray(ms) || ms > 23 ? "medium" : "light",
      );
    else navigator.vibrate?.(ms);
  } catch {}
}

export function sparks(x, y, count = 14) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < count; i++) {
    const bit = document.createElement("i"),
      a = i * 2.4,
      r = 35 + Math.random() * 65;
    bit.className = "pix-spark";
    bit.style.cssText =
      "left:" +
      x +
      "px;top:" +
      y +
      "px;background:" +
      ["#ffcd55", "#fffbc4", "#76fddb", "#ff6173"][i % 4];
    document.body.append(bit);
    const dx = Math.cos(a) * r,
      dy = Math.sin(a) * r - 42;
    bit.animate(
      [
        { transform: "scale(1.3)" },
        { transform: "translate(" + dx + "px," + dy + "px)", offset: 0.52 },
        {
          transform:
            "translate(" + dx * 1.35 + "px," + (dy + 68) + "px) scale(.3)",
          opacity: 0,
        },
      ],
      { duration: 540 + Math.random() * 460, easing: "ease-out" },
    ).onfinish = () => bit.remove();
  }
}
