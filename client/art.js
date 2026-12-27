import { dress, trimTree } from "./couture.js";
import { furnishings } from "./furnish.js";
import { suits, interiors } from "./festival.js";
import { ornament } from "./ornaments.js";
import { clothes, partitions } from "./rules.js";
import {
  pi,
  snow,
  wood,
  cream,
  amber,
  red,
  green,
  group,
  box,
  soft,
  orb,
  cyl,
  shadow,
  glow,
  pool,
  batch,
} from "./blocks.js";
import {
  pine,
  lantern,
  windowPane,
  ribbon,
  voxel,
  mantle,
  tuftedRug,
  paneling,
  snowPal,
  parcel,
} from "./holiday.js";
export * from "./blocks.js";
export * from "./holiday.js";
export function furniture(g, o, stars = 0, house = {}) {
  const t = group(g, o.x, 0, o.z);
  t.rotation.y = (o.r * pi) / 2;
  const b = (...args) => soft(t, ...args),
    k = o.kind;
  const palette = interiors[house.theme || 0];
  furnishings(t, k);
  ornament(t, k);
  if (k === "tree") {
    trimTree(pine(t, 0, 0, 2.46, true, stars), house.trinkets);
    parcel(t, 0.345, 0.51, 0.359, 0xcb1333, amber);
    parcel(t, -0.364, 0.534, 0.43, 0x10917a, cream);
    parcel(t, 0.08, 0.696, 0.249, 0xffbd3d, red);
  }
  if (k === "light") lantern(t, 0, 0, 2.9);
  if (k === "rug") tuftedRug(t, palette[6]);
  if (k === "sofa" || k === "chair" || k === "bench") {
    let w = k === "chair" ? 1.2 : k === "bench" ? 2 : 2.5,
      c = k === "bench" ? wood : palette[5];
    b(wood, 0, 0.27, 0, w, 0.37, 0.8);
    b(c, 0, 0.54, 0, w, 0.27, 0.99);
    b(c, 0, 0.9, -0.38, w, 0.84, 0.29);
    for (let s of [-1, 1]) {
      b(c, s * (w / 2 - 0.11), 0.73, 0, 0.22, 0.46, 0.99);
      if (k === "sofa")
        b(
          s === 1 ? cream : red,
          s * 0.68,
          0.95,
          -0.1,
          0.53,
          0.49,
          0.25,
        ).rotation.z = s * 0.24;
    }
    if (k === "sofa") {
      b(0xce2744, 0.548, 1.348, -0.39, 0.668, 0.067, 0.322);
      b(0xc32942, 0.548, 1.069, -0.537, 0.668, 0.606, 0.088);
      for (let j of [-1, 1]) {
        b(cream, 0.548 + j * 0.216, 1.069, -0.582, 0.034, 0.606, 0.022);
        b(cream, 0.548, 1.069 + j * 0.175, -0.584, 0.668, 0.038, 0.023);
      }
      for (let x of [-0.78, 0, 0.78])
        b(0x548278, x, 0.689, 0.03, 0.69, 0.1, 0.713);
    }
  } else if (["table", "stool", "bed"].includes(k)) {
    let bed = k === "bed",
      w = k === "stool" ? 0.6 : 1.8,
      d = bed ? 2.4 : k === "stool" ? 0.6 : 1,
      h = bed || k === "stool" ? 0.5 : 0.84;
    b(wood, 0, h, 0, w, 0.16, d);
    for (let s of [-1, 1])
      for (let j of [-1, 1])
        b(wood, s * (w / 2 - 0.12), h / 2, j * (d / 2 - 0.12), 0.13, h, 0.13);
    if (bed) {
      b(cream, 0, 0.72, 0, w, 0.34, d);
      b(0xb43242, 0, 0.86, 0.37, w, 0.24, 1.69);
      b(snow, 0, 0.98, -0.77, 1.5, 0.25, 0.58);
    }
  } else if (k === "lamp") {
    cyl(t, wood, 0, 1, 0, 0.08, 2);
    cyl(t, wood, 0, 0.09, 0, 0.54, 0.18);
    for (let i = 0; i < 4; i++)
      cyl(
        t,
        i % 2 ? amber : 0xffde8a,
        0,
        1.64 + i * 0.128,
        0,
        0.645 - i * 0.05,
        0.126,
        0.645 - i * 0.05,
        true,
      );
    for (let i of [1.561, 2.098])
      cyl(
        t,
        wood,
        0,
        i,
        0,
        i < 2 ? 0.674 : 0.491,
        0.042,
        i < 2 ? 0.674 : 0.491,
      );
    glow(t, 0, 1.85, 0.32, 2);
    pool(t, 0, 0, 3, 0.092);
  } else if (k === "plant") {
    cyl(t, cream, 0, 0.3, 0, 0.59, 0.56);
    for (let i = 0; i < 7; i++)
      orb(
        t,
        green,
        0.22 * Math.sin(i),
        0.87 + 0.34 * Math.cos(3 * i),
        0.2 * Math.cos(i),
        0.28,
        0.71,
        0.25,
      ).rotation.z = Math.sin(i);
  } else if (k === "fire") {
    mantle(t);
  } else if (["wardrobe", "stand", "mirror", "fridge"].includes(k)) {
    let w = { wardrobe: 1.6, stand: 0.8, mirror: 0.98, fridge: 0.9 }[k],
      h = k === "stand" ? 0.8 : 2.24,
      d = k === "mirror" ? 0.4 : 0.79;
    b(k === "fridge" ? snow : wood, 0, h / 2, 0, w, h, d);
    if (k === "mirror") {
      b(0xd38c46, 0, h / 2, 0.218, w - 0.067, h - 0.085, 0.075);
      b(0x7095bf, 0, h / 2, 0.261, w - 0.14, h - 0.18, 0.038);
      for (let y of [0.47, 1.42]) {
        for (let i = 0; i < 7; i++) {
          b(
            0xbde2ff,
            i * 0.102 - 0.306,
            y + i * 0.096,
            0.29,
            0.102,
            0.17,
            0.024,
          );
          if (i < 4)
            b(
              0xcfe8ff,
              i * 0.102 - 0.3,
              y + 0.29 + i * 0.096,
              0.29,
              0.102,
              0.065,
              0.021,
            );
        }
      }
      ribbon(t, 0, h - 0.03, 0.316, 0.55);
    } else
      for (let j of [-1, 1]) {
        b(
          k === "fridge" ? snow : 0xa96a47,
          w * j * 0.24,
          h / 2,
          d / 2,
          w * 0.46,
          h - 0.15,
          0.09,
        );
        orb(t, amber, j * 0.09, h * 0.46, d / 2 + 0.1, 0.09);
      }
    if (k === "wardrobe") {
      b(0x58273b, 0, h, 0, w + 0.089, 0.132, d + 0.13);
      for (let j of [-1, 1]) {
        b(0x864531, j * 0.37, 1.228, 0.47, 0.544, 1.52, 0.066);
        b(0xb87548, j * 0.37, 1.228, 0.51, 0.46, 1.428, 0.046);
        b(amber, j * 0.113, 1.028, 0.56, 0.078, 0.164, 0.061);
      }
      const shelf = group(t, 0, h + 0.067, 0);
      parcel(shelf, -0.31, 0, 0.491, 0x157764, amber);
      parcel(shelf, 0.279, 0, 0.367, red, cream);
    }
  } else if (k === "gift")
    parcel(
      t,
      0,
      0,
      0.636,
      [red, 0x209580, 0xffb93c][o.r % 3],
      o.r ? cream : amber,
    );
  else if (k === "snowman") snowPal(t);
  if (k !== "rug")
    shadow(t, 0, 0, k === "sofa" ? 4 : 2.9, k === "sofa" ? 2.45 : 2.22);
  return t;
}
export function person(g, look = {}, indoors = false, id = 1) {
  const skinKey = look.suit && look.suit !== "classic" ? look.suit : null;
  const t = group(g),
    body = group(t),
    coat = skinKey
      ? suits[skinKey][2]
      : (clothes[indoors ? "home" : look.coat]?.[3] ?? red),
    shoe = clothes[look.shoe]?.[3] ?? wood;
  const skin = [0, 0xffc393, 0xc17b59, 0xffceb2][id],
    hair = [0, 0x542a24, 0x311e28, 0xbb592e][id];
  shadow(t, 0, 0, 1.66, 1, 0.095);
  const legs = [],
    arms = [];
  for (let s of [-1, 1]) {
    let l = group(body, s * 0.145, 0.64, 0);
    legs.push(l);
    soft(l, 0x253454, 0, -0.22, 0, 0.24, 0.46, 0.29);
    soft(l, shoe, 0, -0.46, 0.04, 0.274, 0.25, 0.426);
    let a = group(body, s * 0.345, 1.06, 0);
    arms.push(a);
    a.rotation.z = s * 0.16;
    soft(a, coat, 0, -0.236, 0, 0.24, 0.54, 0.32);
    orb(a, cream, 0, -0.5, 0.02, 0.25, 0.29, 0.28);
  }
  soft(body, coat, 0, 0.87, 0, 0.686, 0.68, 0.513);
  soft(body, cream, 0, 0.59, 0, 0.693, 0.09, 0.52);
  for (let y of [0.71, 0.88, 1.05]) orb(body, amber, 0, y, 0.27, 0.059);
  const head = group(body, 0, 1.55, 0);
  soft(head, hair, 0, 0.033, -0.055, 0.884, 0.82, 0.77);
  soft(head, skin, 0, -0.044, 0.088, 0.814, 0.676, 0.686);
  for (let s of [-1, 1]) {
    orb(head, 0x311e28, s * 0.162, -0.066, 0.432, 0.073, 0.117, 0.047);
    orb(head, 0xffffff, s * 0.162 + 0.01, -0.043, 0.455, 0.022);
    orb(head, 0xf18a7e, s * 0.26, -0.148, 0.42, 0.114, 0.051, 0.035);
    soft(head, hair, s * 0.367, 0.049, 0.283, 0.125, 0.29, 0.154);
    if (!skinKey && look.extra === "glasses")
      soft(head, 0x2a2337, s * 0.17, -0.057, 0.45, 0.297, 0.2, 0.05);
  }
  for (let i = -1; i <= 1; i++)
    orb(head, hair, i * 0.209, 0.226, 0.36, 0.33, 0.23, 0.186).rotation.z =
      i * 0.36 + 0.29;
  soft(head, 0x9b4838, 0, -0.187, 0.434, 0.084, 0.024, 0.016);
  if (skinKey) dress(skinKey, head, body, arms, legs);
  else if (!indoors) {
    if (look.hat === "ears") {
      for (let s of [-1, 1])
        orb(head, coat, s * 0.446, 0.03, 0, 0.26, 0.38, 0.38);
      soft(head, coat, 0, 0.39, 0, 0.95, 0.15, 0.25);
    } else {
      for (let i = 0; i < 3; i++)
        box(
          head,
          coat,
          0,
          0.417 + i * 0.129,
          0,
          0.957 - i * 0.156,
          0.157,
          0.957 - i * 0.156,
        );
      for (let i = -3; i <= 3; i++)
        for (let s of [-1, 1])
          box(
            head,
            cream,
            i * 0.115,
            0.493 + 0.062 * (i % 2 === 0),
            s * 0.474,
            0.071,
            0.071,
            0.057,
          );
      soft(head, cream, 0, 0.265, 0, 1, 0.203, 0.99);
      orb(head, cream, 0, 0.787, 0, 0.31);
    }
    if (look.extra !== "glasses") {
      soft(body, 0xffac38, 0, 1.174, 0, 0.81, 0.188, 0.67);
      soft(body, 0xffac38, -0.217, 1.001, 0.29, 0.167, 0.395, 0.116);
    }
  }
  for (let i = -3; i <= 3; i++) {
    box(
      body,
      cream,
      i * 0.078,
      0.85 + (i % 2 === 0 ? 0.025 : -0.036),
      -0.267,
      0.055,
      0.063,
      0.029,
    );
    box(
      head,
      hair,
      i * 0.102,
      0.019,
      -0.45,
      0.113,
      0.543 + ((i + 3) % 3) * 0.075,
      0.06,
    );
  }
  for (let s of [-1, 1])
    box(
      body,
      indoors ? red : cream,
      0,
      0.851 + s * 0.115,
      -0.267,
      0.684,
      0.029,
      0.026,
    );
  if (!skinKey && !indoors && look.extra !== "glasses") {
    box(body, 0xffb026, 0.169, 1.024, -0.298, 0.162, 0.371, 0.097);
    box(body, cream, 0.169, 0.913, -0.354, 0.163, 0.053, 0.036);
  }
  const spade = group(arms[0], 0, -0.5, 0.06);
  cyl(spade, wood, 0, 0, 0.4, 0.06, 1.48).rotation.x = pi / 2;
  soft(spade, 0x4579a7, 0, -0.04, 1.12, 0.54, 0.12, 0.6);
  spade.visible = false;
  batch(head);
  t.animate = (time, speed, dig) => {
    let swing = Math.sin(time * 10) * speed;
    body.position.y = 0.024 * Math.sin(time * 3) + Math.abs(swing) * 0.055;
    legs.forEach((l, i) => {
      l.rotation.x = (i ? 1 : -1) * swing;
      arms[i].rotation.x = -l.rotation.x * 0.74;
    });
    spade.visible = !!dig;
    body.rotation.x = 0;
    if (dig) {
      arms[0].rotation.x = 0.36 + 0.56 * Math.sin(time * 10);
      body.rotation.x = 0.18 + 0.17 * Math.sin(time * 10);
    }
  };
  return t;
}
export function room(g, h, f, open, front, ceiling) {
  const palette = interiors[h.theme || 0];
  let w = 4 + h.expand * 2,
    wall = [palette[2], 0x71a19a, 0xd78d94][h.wall],
    base = [palette[3], 0x815042, 0xd49356][h.wood];
  box(g, 0x44202a, 0, -0.116, 0, w * 2, 0.186, 8);
  for (let i = 0; i < 14; i++) {
    let py = 0.132 + i * 0.236;
    for (let s of [-1, 1])
      box(
        g,
        wall + (i % 3) * 0x050405,
        s * (w - 0.089),
        py,
        0,
        0.022,
        0.222,
        7.81,
      );
    box(g, wall + (i % 3) * 0x050405, 0, py, -3.91, w * 2, 0.222, 0.026);
  }
  for (let j = 0; j < 20; j++)
    box(
      g,
      base + (j % 3) * 0x040505,
      0,
      -0.09,
      j * 0.4 - 3.8,
      w * 2,
      0.18,
      0.394,
    );
  for (let s of [-1, 1]) {
    box(g, wall, s * w, 1.67, 0, 0.18, 3.34, 8);
    if (s < 0 || !open) {
      box(s > 0 ? front : g, wall, 0, 1.67, 4 * s, 2 * w, 3.34, 0.18);
      box(s > 0 ? front : g, wood, 0, 0.14, s * 3.86, w * 2, 0.27, 0.14);
    }
    box(g, wood, s * (w - 0.14), 0.14, 0, 0.14, 0.27, 8);
    windowPane(g, s * 2.4, 2, -3.84, 1.45, 1.6, true, palette[4]);
    if (h.expand) {
      let side = group(g, s * (w - 0.12), 0, 0);
      side.rotation.y = (-s * pi) / 2;
      windowPane(side, 0, 2, 0, 1.46, 1.7, true, palette[4]);
    }
    box(g, wood, s * (w - 0.12), 3.18, 0, 0.24, 0.25, 8);
    box(g, wood, s * (w - 0.12), 1.6, -3.82, 0.29, 3.2, 0.29);
  }
  for (let p of partitions(h)) {
    box(g, wall, p.x, 1.67, p.z, p.w, p.height, p.d);
    box(g, wood, p.x, 1.4, Math.sign(p.z) * 1.04, 0.23, 2.8, 0.14);
    box(g, wood, p.x, 0.15, p.z, 0.23, 0.3, p.d);
  }
  if (h.expand)
    for (let s of [-1, 1]) box(g, wood, s * 4, 2.74, 0, 0.23, 0.18, 2.2);
  box(g, wood, 0, 3.22, -3.8, 2 * w, 0.22, 0.33);
  paneling(g, w);
  // Welcome mat, including in rooms loaded from older saves.
  if (!f) {
    const mat = group(g, 0, 0.014, 3.376);
    box(mat, 0x154942, 0, 0, 0, 1.88, 0.02, 0.72);
    box(mat, 0x329061, 0, 0.013, 0, 1.77, 0.018, 0.599);
    for (let j of [-1, 0, 1]) {
      let tree = group(mat, j * 0.46, 0.031, 0);
      tree.rotation.x = -pi / 2;
      voxel(
        tree,
        ["..w..", ".www.", "..w..", ".www.", "wwwww", "..a.."],
        { w: cream, a: amber },
        0,
        0,
        0,
        0.078,
        0.01,
      );
    }
  }
  if (!open) {
    box(ceiling, cream, 0, 3.43, 0, 2 * w, 0.18, 8);
    soft(front, wood, 0, 1.31, 3.8, 1.65, 2.62, 0.21);
    orb(front, amber, -0.53, 1.24, 3.66, 0.14);
  }
  if (h.floor) {
    if (!f)
      for (let i = 0; i < 12; i++)
        box(
          g,
          wood,
          -3,
          (i + 1) * 0.132,
          2.3 - i * 0.42,
          1.47,
          (i + 1) * 0.264,
          0.43,
        );
    else {
      box(g, wood, -3, 0.03, 0, 1.56, 0.055, 5);
      for (let i = 0; i < 12; i++)
        box(g, cream, -3, 0.066, 2.3 - i * 0.42, 1.4, 0.022, 0.068);
    }
  }
  for (let o of h.objects) if (o.f === f) furniture(g, o, h.stars, h);
}
