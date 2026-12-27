import {
  box,
  group,
  cream,
  snow,
  wood,
  red,
  amber,
  glow,
  pi,
} from "./blocks.js";
import { ribbon, star, voxel, parcel, stringLights } from "./holiday.js";
import { suits, baubles, pins } from "./festival.js";
const ink = 0x291e36,
  rose = 0xff8493,
  gold = 0xf5ab33,
  side = [-1, 1];
export function dress(k, head, body, arms, legs) {
  const [, , c, a] = suits[k];
  const animal = ["fox", "panda", "rabbit", "snow", "fawn", "mint"].includes(k);
  const h = (...p) => box(head, ...p),
    b = (...p) => box(body, ...p);
  b(a, 0, 1.176, 0, 0.81, 0.162, 0.683);
  b(a, 0.198, 0.993, -0.311, 0.171, 0.442, 0.12);
  b(c, 0.198, 0.88, -0.378, 0.174, 0.059, 0.022);
  for (const s of side) {
    box(arms[s === 1 ? 1 : 0], a, 0, -0.394, 0.006, 0.258, 0.081, 0.345);
    box(legs[s === 1 ? 1 : 0], a, 0, -0.332, 0.042, 0.28, 0.097, 0.402);
  }
  if (animal) {
    h(k === "panda" ? snow : c, 0, 0.415, 0, 1.04, 0.478, 1.01);
    h(k === "panda" ? snow : c, 0, 0.684, -0.02, 0.851, 0.141, 0.854);
    h(c, 0, 0.13, -0.404, 1.041, 0.72, 0.315);
    h(a, 0, 0.177, 0.405, 1.031, 0.076, 0.248);
    for (const s of side) {
      h(c, s * 0.46, 0.031, 0.023, 0.136, 0.511, 0.963);
      h(a, s * 0.468, -0.144, 0.488, 0.141, 0.127, 0.072);
      h(
        ink,
        s * 0.216,
        0.449,
        0.526,
        k === "panda" ? 0.201 : 0.086,
        k === "panda" ? 0.17 : 0.096,
        0.05,
      );
      h(snow, s * 0.228, 0.468, 0.553, 0.027, 0.032, 0.016);
      h(rose, s * 0.328, 0.371, 0.523, 0.088, 0.045, 0.02);
      const ear = group(head, s * 0.36, 0.714, 0);
      ear.rotation.z = -s * 0.18;
      if (k === "rabbit") {
        box(ear, c, 0, 0.245, 0, 0.212, 0.568, 0.194);
        box(ear, snow, 0, 0.259, 0.102, 0.105, 0.406, 0.02);
      } else if (k === "fawn") {
        box(ear, wood, 0, 0.133, 0, 0.084, 0.495, 0.101);
        box(ear, wood, s * 0.098, 0.195, 0, 0.201, 0.068, 0.084);
        box(ear, wood, s * 0.195, 0.263, 0, 0.065, 0.187, 0.072);
        h(c, 0.554 * s, 0.583, 0, 0.27, 0.15, 0.19);
      } else if (k === "fox" || k === "mint") {
        for (let i = 0; i < 4; i++)
          box(
            ear,
            i > 2 ? ink : c,
            0,
            0.07 * i,
            0,
            0.271 - i * 0.06,
            0.097,
            0.18,
          );
        box(ear, cream, 0, 0.037, 0.091, 0.132, 0.122, 0.025);
      } else {
        box(ear, k === "panda" ? ink : c, 0, 0, 0, 0.276, 0.265, 0.279);
        box(
          ear,
          k === "panda" ? 0x504059 : rose,
          0,
          0.01,
          0.147,
          0.145,
          0.142,
          0.028,
        );
      }
    }
    h(snow, 0, 0.35, 0.529, 0.268, 0.127, 0.09);
    h(k === "fawn" ? red : ink, 0, 0.398, 0.596, 0.116, 0.07, 0.057);
    if (k === "mint")
      for (let i = 0; i < 4; i++)
        h(gold, 0, 0.768 - i * 0.069, 0.186 - i * 0.2, 0.125, 0.23, 0.118);
    b(k === "panda" ? snow : cream, 0, 0.842, 0.267, 0.367, 0.455, 0.079);
    b(k === "panda" ? ink : a, 0, 1.111, 0.327, 0.687, 0.128, 0.081);
    if (k === "rabbit") ribbon(head, -0.309, 0.671, 0.538, 0.342);
    if (k === "fox" || k === "mint") {
      const tail = group(body, -0.076, 0.64, -0.342);
      tail.rotation.z = 0.754;
      tail.rotation.x = -0.522;
      box(tail, c, 0, 0.238, 0, 0.289, 0.617, 0.292);
      box(tail, a, 0, 0.609, 0, 0.256, 0.22, 0.262);
    } else b(snow, 0, 0.698, -0.324, 0.282, 0.243, 0.235);
  } else {
    for (let j = 0; j < 5; j++)
      b(
        c,
        0,
        1.066 - j * 0.133,
        -0.318 - 0.046 * j,
        0.797 + 0.031 * j,
        0.155,
        0.132,
      );
    b(a, 0, 0.439, -0.531, 0.924, 0.073, 0.141);
    star(body, 0, 0.722, -0.543, 0.29);
    b(gold, 0, 0.697, 0.268, 0.709, 0.088, 0.033);
    star(body, 0, 1.112, 0.348, 0.192);
    if (k === "night") {
      h(c, 0, 0.25, 0, 1.36, 0.117, 1.18);
      for (let i = 0; i < 6; i++)
        h(
          i === 1 ? a : c,
          -0.022 * i * i,
          0.376 + i * 0.129,
          0,
          0.94 - i * 0.133,
          0.162,
          0.876 - i * 0.128,
        );
      star(head, -0.655, 0.95, 0.08, 0.28);
      star(head, 0.14, 0.614, 0.406, 0.254);
    } else {
      h(k === "royal" ? gold : a, 0, 0.293, 0, 1.03, 0.168, 1.02);
      for (let i = -2; i <= 2; i++) {
        let n = Math.abs(i) % 2 ? 0.166 : 0.29;
        h(a, i * 0.208, 0.36 + n / 2, 0.424, 0.129, n, 0.139);
        h(
          k === "royal" ? red : 0x9feaff,
          i * 0.208,
          0.383 + n,
          0.427,
          0.094,
          0.1,
          0.107,
          true,
        );
      }
      star(head, 0, 0.376, 0.535, 0.244);
    }
  }
}
export function jewel(g, k, x, y, z, scale = 1) {
  const n = group(g, x, y, z);
  n.scale.setScalar(scale);
  const c = baubles[k][2],
    b = (...args) => box(n, ...args);
  b(amber, 0, 0.188, 0, 0.099, 0.098, 0.074);
  if (k === "star") star(n, 0, 0, 0, 0.46);
  else if (k === "bow") ribbon(n, 0, 0, 0, 0.489);
  else if (k === "frost" || k === "heart") {
    voxel(
      n,
      k === "heart"
        ? [".pp.pp.", "prrprrp", "prrrrrp", ".prrrp.", "..prp..", "...p..."]
        : [
            "...p...",
            ".p.p.p.",
            "..ppp..",
            "pppwppp",
            "..ppp..",
            ".p.p.p.",
            "...p...",
          ],
      { p: c, r: red, w: snow },
      0,
      0,
      0,
      0.058,
      0.099,
      true,
    );
  } else if (k === "bell") {
    b(gold, 0, 0, 0, 0.239, 0.278, 0.215, true);
    b(amber, 0, -0.113, 0, 0.337, 0.069, 0.272, true);
    b(red, 0, -0.183, 0, 0.09, 0.082, 0.08);
  } else {
    b(c, 0, 0, 0, 0.286, 0.275, 0.244, true);
    b(c, 0, 0, 0.002, 0.212, 0.345, 0.216, true);
    b(c, 0, 0, 0, 0.343, 0.193, 0.217, true);
    b(snow, -0.058, 0.061, 0.126, 0.069, 0.07, 0.028, true);
    b(cream, 0, -0.057, 0.128, 0.283, 0.03, 0.021);
  }
  glow(n, 0, 0, 0.136, 0.579);
  return n;
}
export function trimTree(tree, slots = {}, city = false, skip = -1) {
  if (city && Object.keys(slots).length >= 6) {
    for (const s of side) {
      for (let j = 0; j < 4; j++) {
        const x = s * (0.88 + j * 0.39),
          y = 4.5 - j * 0.88;
        star(tree, x, y, 0, 0.32);
        glow(tree, x, y, 0.09, 0.88);
      }
    }
  }
  for (const [i, o] of Object.entries(slots)) {
    if (+i === skip) continue;
    const [x, y] = pins[i];
    jewel(tree, o.kind, x, y, 2.127 - y * 0.34, 1.11);
  }
}
export function stall(root) {
  const g = group(root, -5, 0, 29);
  const b = (...args) => box(g, ...args);
  for (let j = 0; j < 7; j++)
    b(j % 2 ? 0xa33732 : 0x8e222e, 0, 0.096 + j * 0.143, 0, 3.2, 0.135, 1.45);
  for (const s of side) b(wood, s * 1.48, 1.79, 0, 0.155, 1.842, 0.236);
  b(wood, 0, 1.06, 0, 3.46, 0.175, 1.67);
  for (let i = -6; i <= 6; i++) {
    b(i % 2 ? snow : red, i * 0.272, 2.61, 0, 0.274, 0.264, 1.968);
    b(i % 2 ? snow : red, i * 0.272, 2.424, 0.92, 0.274, 0.187, 0.136);
  }
  b(snow, 0, 2.804, 0, 3.674, 0.188, 2.034);
  stringLights(g, 0, 2.35, 0.996, 3.32, 0.19, 13);
  star(g, 0, 2.953, 0.118, 0.63);
  for (let [i, k] of Object.keys(baubles).entries())
    jewel(
      g,
      k,
      ((i % 5) - 2) * 0.593 + (i >= 5 ? 0.297 : 0),
      i >= 5 ? 1.856 : 1.381,
      0.32,
      1.106,
    );
  ribbon(g, 0, 0.6, 0.838, 0.933);
}
