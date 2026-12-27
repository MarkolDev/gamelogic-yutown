import { width, bounds, partitions } from "./rules.js";
import { view } from "./mobile.js";
import { art } from "./sprites.js";

export const moods = ["Янтарь", "Сияние", "Клюква"];
export const hearth = (home, floor) =>
  home?.objects.find((o) => o.kind === "fire" && o.f === floor);

// Keep the observer on the lit side of a rotated fireplace, even in a small room.
export function fireside(camera, t, home, floor) {
  const obj = hearth(home, floor);
  if (!obj) return false;
  const a = (obj.r * Math.PI) / 2,
    u = Math.cos(a),
    v = Math.sin(a);
  const blocks = partitions(home);
  for (const o of home.objects) {
    if (
      o.id === obj.id ||
      o.f !== floor ||
      [
        "rug",
        "gift",
        "stool",
        "stand",
        "bench",
        "bed",
        "sofa",
        "chair",
        "table",
      ].includes(o.kind)
    )
      continue;
    const [w, d] = bounds(o);
    blocks.push({ x: o.x, z: o.z, w, d });
  }
  const drift = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : Math.sin(t * 0.21);
  const end = view.portrait ? 2.95 : 3.47;
  let reach = 0.58;
  for (let r = 0.66; r <= end; r += 0.08) {
    const side = r * (0.08 + drift * 0.057);
    const x = obj.x + u * side + v * r,
      z = obj.z - v * side + u * r;
    if (
      Math.abs(x) > width(home) - 0.23 ||
      Math.abs(z) > 3.74 ||
      blocks.some(
        (b) =>
          Math.abs(x - b.x) < b.w / 2 + 0.11 &&
          Math.abs(z - b.z) < b.d / 2 + 0.11,
      )
    )
      break;
    reach = r;
  }
  if (reach < 1.34) return false;
  const slide = (0.08 + drift * 0.057) * reach;
  camera.position.set(
    obj.x + u * slide + v * reach,
    1.27 + 0.063 * drift,
    obj.z - v * slide + u * reach,
  );
  const side = view.portrait ? 0.025 : 0.41;
  camera.lookAt(
    obj.x + side * u,
    0.99 + 0.117 * Math.min(1, reach / 2),
    obj.z - side * v,
  );
  camera.fov = Math.min(
    96,
    Math.max(
      52,
      (2 *
        Math.atan(Math.max(1.47, 1.13 / camera.aspect) / (reach - 0.35)) *
        180) /
        Math.PI,
    ),
  );
  camera.updateProjectionMatrix();
  return true;
}
export function eveningUI(tint, owner, muted, ico, btn) {
  return (
    '<div class="photo-tools">' +
    btn("sound", ico(muted ? "volume-x" : "volume-2"), "", "icon") +
    btn("endFire", ico("x"), "", "icon") +
    "</div>" +
    '<div class="quiet-controls">' +
    (owner
      ? '<div class="light-picks">' +
        moods
          .map((m, i) =>
            btn("tint", "<i></i>" + m, i, i === tint ? "selected" : ""),
          )
          .join("") +
        "</div>"
      : "") +
    '<div class="row">' +
    btn("saveFire", art.gift + "Открытка", "", "gold") +
    btn("hideTools", ico("expand") + "Без кнопок") +
    "</div></div>"
  );
}
