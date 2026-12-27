import {
  box,
  group,
  glow,
  pool,
  shadow,
  pi,
  snow,
  wood,
  red,
  green,
  cream,
  amber,
} from "./blocks.js";
const dark = 0x392239,
  oak = 0x9a4933,
  berry = 0xd82843,
  brass = 0xe5963b,
  ice = 0xbedaff;
const colors = [
  0xffcf59, 0xff4846, 0xffe6a1, 0x52f6de, 0xffc553, 0xff5b82, 0xffeb9a,
  0x91c9ff,
];
const sides = [-1, 1];
export function voxel(g, rows, palette, x, y, z, unit, depth, lit = false) {
  // Join adjacent runs of one colour on the same row.
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length;) {
      const code = row[i],
        start = i;
      while (row[i] === code) i++;
      if (code !== ".")
        box(
          g,
          palette[code],
          x + ((start + i - row.length) / 2) * unit,
          y + ((rows.length - 1) / 2 - j) * unit,
          z,
          unit * (i - start),
          unit,
          depth,
          lit,
        );
    }
  });
}
export function bulb(g, x, y, z, size, i) {
  const color = colors[i % colors.length];
  box(g, color, x, y, z, size, size * 1.22, size, true);
  glow(g, x, y, z + size * 0.6, size * 5.4);
}
export function star(g, x, y, z, size) {
  voxel(
    g,
    [
      "....a....",
      "....b....",
      "...aba...",
      "aaabbbaaa",
      ".abbbbba.",
      "..abbba..",
      "..abbba..",
      ".aba.aba.",
      ".a.....a.",
    ],
    { a: 0xff9a27, b: 0xffed91 },
    x,
    y,
    z,
    size / 9,
    size * 0.23,
    true,
  );
  glow(g, x, y, z + size * 0.16, size * 2.9);
}
export function ribbon(g, x, y, z, s) {
  voxel(
    g,
    [
      ".rr.....rr.",
      "rmrr...rrmr",
      "rmmrrgrrmmr",
      "brrrgGgrrrb",
      ".bbbrgrbbb.",
      "...rr.rr...",
      "..rr...rr..",
      "..b.....b..",
    ],
    { r: 0xf52942, m: 0xa70c24, b: 0x821630, g: brass, G: amber },
    x,
    y,
    z,
    s / 11,
    s * 0.15,
  );
}
export function wreath(g, x, y, z, s) {
  voxel(
    g,
    [
      "....GggG....",
      "..GgGtgggG..",
      ".gggGgggtrG.",
      ".grtg..Gggg.",
      "Ggg......GgG",
      "ggG......gtg",
      "ggt......Ggg",
      "Ggg......ggG",
      ".gtgG..Ggtg.",
      ".GgggggtggG.",
      "..GgtggggG..",
      "....GggG....",
    ],
    { g: 0x076041, G: 0x103935, t: 0x289355, r: berry },
    x,
    y,
    z,
    s / 12,
    s * 0.2,
  );
  for (let j = 0; j < 8; j++)
    bulb(
      g,
      x + Math.cos((j * pi) / 4) * s * 0.367,
      y + Math.sin((j * pi) / 4) * s * 0.367,
      z + s * 0.13,
      s * 0.07,
      j % 2,
    );
  ribbon(g, x, y + s * 0.36, z + s * 0.23, s * 0.62);
}
export function stringLights(g, x, y, z, w, sag, count, bough = true) {
  const dx = w / count;
  for (let j = 0; j < count; j++) {
    const u = (j + 0.5) / count,
      px = x + w * (u - 0.5),
      py = y - 4 * sag * u * (1 - u);
    box(
      g,
      bough ? 0x0c443b : 0x32253d,
      px,
      py,
      z,
      dx + 0.022,
      bough ? 0.18 : 0.04,
      bough ? 0.16 : 0.024,
    ).rotation.z = ((8 * u - 4) * sag) / w;
    if (bough) {
      box(
        g,
        j % 2 ? 0x137249 : 0x0e5638,
        px,
        py + 0.036,
        z + 0.05,
        dx * 0.62,
        0.235,
        0.12,
      ).rotation.z = j % 2 ? 0.38 : -0.38;
      if (j % 3 === 0)
        box(g, berry, px + 0.06, py - 0.03, z + 0.145, 0.095, 0.095, 0.076);
    }
    bulb(g, px, py - (bough ? 0.096 : 0.062), z + 0.146, 0.094, j);
  }
}
export function pine(g, x, z, h, party = false, extra = 0) {
  const t = group(g, x, 0, z);
  t.scale.setScalar(h / 5);
  shadow(t, 0, 0, 5.6, 4.6);
  box(t, wood, 0, 0.57, 0, 0.41, 1.14, 0.41);
  const near = Math.hypot(x, z) < 44 || party;
  const frosty = !party || h > 3;
  const snowCap = party ? 0xc1dbeb : snow;
  for (let i = 0; i < 5; i++) {
    const y = 0.58 + i * 0.82,
      rad = 1.69 - i * 0.295;
    const foliage = [0x0a3640, 0x0d4746, 0x0f5147, 0x105f50, 0x186c54][i];
    for (let j = 0; j < (near ? 3 : 2); j++) {
      const r = rad * (1 - j * 0.16),
        a = y + j * 0.254;
      const c = !party && j === 2 ? snowCap : foliage;
      box(t, c, 0, a, 0, r * 1.96, 0.29, r * 1.2);
      box(t, c, 0, a + 0.01, 0, r * 1.27, 0.3, r * 1.96);
      if (near) box(t, c, 0, a + 0.02, 0, r * 1.66, 0.29, r * 1.66);
    }
    if (near)
      for (let k = 0; k < 12; k++) {
        let a = (k * pi) / 6,
          dx = Math.sin(a) * rad * 0.855,
          dz = Math.cos(a) * rad * 0.855;
        let dy = y + 0.025 * Math.round(3 * Math.sin(k * 57 + i * 16));
        box(t, foliage, dx, dy, dz, rad * 0.36, 0.36, rad * 0.36);
        if (frosty && (!party || k % 3 !== 0))
          box(
            t,
            snowCap,
            dx * 0.96,
            dy + 0.25,
            dz * 0.96,
            rad * 0.45,
            0.18 + 0.08 * (k % 2),
            rad * 0.44,
          );
      }
    if (party) {
      const n = 20 - i * 3;
      for (let j = 0; j < n; j++) {
        const a = pi * 2 * (j / n + i * 0.05),
          r = rad * 1.066;
        const px = Math.sin(a) * r,
          pz = Math.cos(a) * r,
          py = y + 0.047 + 0.16 * Math.sin(3 * a + i);
        bulb(t, px, py, pz, 0.139, j + 3 * i);
        if (j % 3 === 0) {
          box(t, brass, px, py - 0.108, pz, 0.077, 0.12, 0.077);
          box(
            t,
            j % 2 ? berry : 0xffb637,
            px,
            py - 0.253,
            pz,
            0.235,
            0.23,
            0.235,
          );
        }
      }
    }
  }
  box(t, frosty ? snow : green, 0, 4.66, 0, 0.37, 0.45, 0.37);
  box(t, frosty ? snow : green, 0, 4.95, 0, 0.18, 0.28, 0.18);
  if (party) {
    star(t, 0, 5.26, 0, 0.91);
    pool(t, 0, 0, 5);
  }
  for (let i = 0; i < Math.min(60, extra); i++) {
    let y = ((i * 13) % 36) / 10,
      a = 2.38 * i,
      r = 1.89 - y * 0.36;
    box(
      t,
      [0xff4761, 0xffdf55, 0x65ffdb][i % 3],
      r * Math.sin(a),
      0.75 + y,
      r * Math.cos(a),
      0.255,
      0.27,
      0.25,
      true,
    );
  }
  return t;
}
export function lantern(g, x, z, h = 3.8) {
  const p = group(g, x, 0, z);
  p.scale.setScalar(h / 3.8);
  const iron = 0x28213d;
  box(p, iron, 0, 1.45, 0, 0.18, 2.9, 0.18);
  box(p, iron, 0, 0.29, 0, 0.38, 0.58, 0.38);
  for (let y of [0.5, 2.48, 2.84, 3.54]) {
    let w = y < 2.8 ? 0.29 : 0.72;
    box(p, brass, 0, y, 0, w, 0.09, w);
  }
  box(p, 0xffd35d, 0, 3.2, 0, 0.52, 0.62, 0.52, true);
  box(p, 0xffefb9, 0, 3.17, 0, 0.54, 0.39, 0.54, true);
  for (let i of sides)
    for (let j of sides)
      box(p, iron, i * 0.268, 3.2, j * 0.268, 0.068, 0.7, 0.068);
  box(p, iron, 0, 3.65, 0, 0.91, 0.16, 0.91);
  box(p, snow, 0, 3.8, 0, 0.84, 0.14, 0.84);
  box(p, snow, 0, 3.92, 0, 0.51, 0.15, 0.51);
  box(p, iron, 0, 4.09, 0, 0.18, 0.2, 0.18);
  ribbon(p, 0, 2.55, 0.18, 0.69);
  glow(p, 0, 3.16, 0.33, 3.3);
  pool(p, 0, 0, 6);
  shadow(p, 0, 0, 1.4, 1.4);
}
export function windowPane(
  g,
  x,
  y,
  z,
  w = 1.65,
  h = 1.75,
  indoor = false,
  curtain = 0xed3c46,
) {
  const p = group(g, x, y, z);
  box(p, dark, 0, 0, 0, w + 0.32, h + 0.29, 0.2);
  if (indoor) {
    box(p, 0x253361, 0, 0, 0.115, w, h, 0.08, true);
    for (let j = 0; j < 20; j++)
      box(
        p,
        snow,
        Math.sin(j * 157) * w * 0.45,
        Math.sin(j * 13) * h * 0.42,
        0.172,
        0.037,
        0.037,
        0.022,
        true,
      );
    for (let i = 0; i < 4; i++) {
      let x = (i - 1.6) * w * 0.235;
      for (let j = 0; j < 4; j++)
        box(
          p,
          0x142146,
          x,
          -h * 0.43 + j * 0.13 + 0.11 * Math.sin(i * 12),
          0.171,
          0.47 - j * 0.1,
          0.14,
          0.03,
          true,
        );
    }
    box(p, ice, 0, -h * 0.44, 0.2, w, h * 0.13, 0.09);
    for (let s of sides) {
      for (let i = 0; i < 4; i++)
        box(
          p,
          i % 2 ? Math.floor(curtain / 2) & 0x7f7f7f : curtain,
          s * (w * 0.45 + i * 0.115),
          0.04,
          0.32 + (i % 2) * 0.04,
          0.12,
          h + 0.51,
          0.15,
        );
      box(p, amber, s * w * 0.585, -0.36, 0.41, 0.53, 0.105, 0.1);
    }
    box(p, wood, 0, h * 0.5 + 0.32, 0.25, w + 0.95, 0.11, 0.14);
  } else {
    const c = [
      0xff7125, 0xff993c, 0xffc052, 0xffdc77, 0xffe698, 0xffe8a4, 0xffd66b,
      0xffac37,
    ];
    for (let i = 0; i < 8; i++)
      box(
        p,
        c[i],
        0,
        h * ((i + 0.5) / 8 - 0.5),
        0.12,
        w,
        h / 8 + 0.002,
        0.075,
        true,
      );
    for (let s of sides) {
      box(
        p,
        0xef5931,
        s * w * 0.412,
        0.02,
        0.17,
        w * 0.165,
        h - 0.05,
        0.045,
        true,
      );
      box(
        p,
        0xff8840,
        s * w * 0.324,
        h * 0.34,
        0.17,
        w * 0.08,
        h * 0.29,
        0.041,
        true,
      );
      box(p, 0x4c2631, s * (w / 2 + 0.19), 0, 0.072, 0.285, h + 0.14, 0.12);
      for (let j = -2; j <= 2; j++)
        box(
          p,
          j % 2 ? 0x1d6850 : 0x295339,
          s * (w / 2 + 0.19),
          j * h * 0.19,
          0.16,
          0.26,
          h * 0.16,
          0.11,
        );
    }
  }
  for (let i of sides) {
    box(p, oak, (i * w) / 2, 0, 0.22, 0.115, h + 0.13, 0.16);
    box(p, oak, 0, (i * h) / 2, 0.22, w + 0.28, 0.125, 0.18);
  }
  box(p, dark, 0, 0, 0.2, 0.085, h, 0.135);
  box(p, dark, 0, 0.1, 0.2, w, 0.075, 0.135);
  box(p, dark, 0, -h / 2 - 0.16, 0.18, w + 0.5, 0.2, 0.44);
  if (!indoor) {
    box(p, snow, 0, -h / 2 - 0.035, 0.27, w + 0.5, 0.135, 0.42);
    box(p, snow, 0, h / 2 + 0.13, 0.22, w + 0.38, 0.12, 0.38);
    for (let j = 0; j < 3; j++)
      box(
        p,
        ice,
        (j - 1) * w * 0.39,
        h / 2 + 0.036,
        0.418,
        0.107,
        0.18 + (j % 2) * 0.13,
        0.08,
      );
    glow(p, 0, 0, 0.34, w * 2.35, h * 2.42);
    stringLights(p, 0, -h / 2 - 0.13, 0.46, w + 0.13, 0.09, 8);
  }
}
export function fence(g, x, z, l) {
  const t = group(g, x, 0, z);
  for (let s of sides) {
    const n = Math.floor((l - 2) / 0.52),
      dx = (l - 2) / n;
    for (let j = 0; j <= n; j++) {
      let px = s * (2 + j * dx),
        end = j === 0 || j === n;
      box(
        t,
        end ? dark : wood,
        px,
        0.54,
        0,
        end ? 0.43 : 0.34,
        end ? 1.29 : 1.04,
        0.22,
      );
      box(
        t,
        snow,
        px,
        end ? 1.24 : 1.05,
        0,
        end ? 0.5 : 0.38,
        0.13,
        end ? 0.48 : 0.31,
      );
      if (end) {
        box(t, 0x2d233b, px, 1.36, 0, 0.31, 0.16, 0.31);
        box(t, amber, px, 1.55, 0, 0.244, 0.25, 0.24, true);
        box(t, snow, px, 1.72, 0, 0.38, 0.09, 0.38);
        glow(t, px, 1.55, 0.15, 1.12);
        ribbon(t, px, 0.98, 0.18, 0.53);
      }
    }
    box(t, wood, (s * (l + 2)) / 2, 0.59, -0.085, l - 1.5, 0.22, 0.21);
    for (let i = 0; i < 2; i++)
      stringLights(
        t,
        s * (2 + (l - 2) * (0.25 + 0.5 * i)),
        1,
        0.15,
        (l - 2) / 2,
        0.39,
        11,
      );
  }
}
export function drift(g, x, z, w, h) {
  shadow(g, x, z, w * 1.5, w * 0.9);
  for (let i = 0; i < 4; i++) {
    let s = w * (1 - 0.207 * i);
    box(g, snow, x, h * (0.12 + i * 0.24), z, s, h * 0.25, s * 0.51);
    box(g, snow, x, h * (0.125 + i * 0.24), z, s * 0.68, h * 0.25, s * 0.7);
  }
}
function brickwork(g, x, y, z, w, h, d) {
  box(g, 0x542a36, x, y, z, w, h, d);
  let rows = Math.round(h / 0.245),
    cols = Math.round(w / 0.52);
  for (let j = 0; j < rows; j++) {
    const py = y - h / 2 + ((j + 0.5) * h) / rows;
    for (let k = 0; k < cols + (j % 2); k++) {
      let l = Math.max(0, k - (j % 2) * 0.5),
        r = Math.min(cols, k + 1 - (j % 2) * 0.5);
      let c = [0xb8593d, 0x8e3832, 0xa44935, 0x954239][(j * 3 + k * 7) % 4];
      box(
        g,
        c,
        x + w * ((l + r) / 2 / cols - 0.5),
        py,
        z,
        ((r - l) * w) / cols - 0.02,
        h / rows - 0.021,
        d + 0.043,
      );
    }
    for (let s of sides)
      box(
        g,
        j % 2 ? 0xa64c35 : 0x924335,
        x + (s * w) / 2,
        py,
        z,
        0.037,
        h / rows - 0.02,
        d - 0.046,
      );
  }
}
function sconce(g, x, y, z) {
  box(g, dark, x, y, z, 0.32, 0.6, 0.35);
  box(g, 0xffbd3d, x, y, z + 0.08, 0.28, 0.4, 0.34, true);
  box(g, 0xffef99, x, y, z + 0.26, 0.16, 0.3, 0.032, true);
  for (let s of sides)
    box(g, brass, x, y + 0.23 * s, z + 0.07, 0.38, 0.07, 0.45);
  glow(g, x, y, z + 0.315, 1.9);
}
function gable(g, w, e, rise) {
  const length = w + 0.63,
    n = Math.round(length * 4),
    dx = length / n,
    dy = (rise / w) * dx;
  for (let side of sides) {
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * dx * side,
        y = e + rise - j * dy;
      box(g, dark, x, y - 0.08, 0, dx + 0.005, 0.56, 9.52);
      box(g, oak, x, y - 0.15, 4.76, dx + 0.008, 0.34, 0.14);
      box(g, brass, x, y - 0.185, 4.848, dx + 0.01, 0.06, 0.044);
      box(g, snow, x, y + 0.347, 0, dx + 0.012, 0.51, 9.87);
      box(
        g,
        j % 5 === 1 ? ice : snow,
        x,
        y + 0.225,
        4.95,
        dx + 0.006,
        0.28 + 0.06 * (j % 3),
        0.18,
      );
      if (j % 3 === 1)
        box(g, ice, x, y + 0.019, 4.955, 0.086, 0.2 + (j % 4) * 0.055, 0.117);
      if (j % 2 === 0) {
        box(g, green, x, y - 0.38, 4.81, dx * 2.08, 0.215, 0.21).rotation.z =
          -side * Math.atan(rise / w);
        box(g, 0x178052, x, y - 0.32, 4.89, dx * 0.79, 0.28, 0.17);
        bulb(
          g,
          x,
          y - 0.48,
          4.99,
          0.138,
          Math.floor(j / 2) + (side < 0 ? 2 : 0),
        );
      }
      if (j % 4 === 0) {
        for (let k = -2; k <= 2; k++)
          box(
            g,
            j % 8 === 0 ? 0xe1eaff : 0xc2cef3,
            x,
            y + 0.62,
            k * 1.95 + 0.2 * Math.cos(j + k),
            dx * 0.98,
            0.045,
            0.36 + ((j + k + 4) % 4) * 0.22,
          );
      }
    }
    box(g, dark, side * (w + 0.55), e - 0.53, 0, 0.32, 0.41, 9.7);
    const edge = group(g, side * (w + 0.65), e - 0.66, 0);
    edge.rotation.y = (side * pi) / 2;
    for (let m of [-1, 1])
      stringLights(edge, 2.25 * m, 0, 0, 4.5, 0.42, 14, false);
  }
}
export function cabin(g, x, z, w = 4, f = 0, color = 0x9e4735, shop = false) {
  const t = group(g, x, 0, z),
    e = 4.08 + f * 3,
    rise = 3.56 + (w - 4) * 0.26,
    peak = e + rise;
  shadow(t, 0, 0, w * 3.85, 17);
  box(t, dark, 0, e / 2, 0, w * 2, e, 8);
  for (let j = 0; j < 14 + f * 10; j++) {
    let step = e / (14 + f * 10);
    box(
      t,
      color + (j % 3) * 0x050302,
      0,
      (j + 0.5) * step,
      0,
      w * 2 + 0.05,
      step - 0.021,
      8.05,
    );
  }
  brickwork(t, 0, 0.37, 0, w * 2 + 0.14, 0.74, 8.19);
  for (let j = 0; j < 16; j++)
    box(
      t,
      color + 0x080304,
      0,
      e + ((j + 0.5) * rise) / 16,
      0,
      2 * w * (1 - j / 16),
      rise / 16 - 0.013,
      8.06,
    );
  box(t, dark, 0, e - 0.29, 0, w * 2 + 0.18, 0.265, 8.34);
  box(t, brass, 0, e - 0.21, 4.19, w * 2, 0.051, 0.056);
  for (let s of sides) {
    box(t, dark, s * (w - 0.094), e / 2, 0, 0.31, e, 8.37);
    for (let j = 0; j < 14 + f * 10; j += 2)
      box(t, wood, s * w, (j + 0.55) * 0.294, 4.11, 0.36, 0.225, 0.264);
    for (let k = 0; k <= f; k++) {
      windowPane(t, s * 2.54, 2.08 + k * 3, 4.103, 1.52, 1.65);
      if (w > 4)
        windowPane(
          t,
          s * (w - 1.42),
          2.08 + k * 3,
          4.1,
          w === 6 ? 1 : 1.55,
          1.62,
        );
      const side = group(t, w * s, 0, 0);
      side.rotation.y = (s * pi) / 2;
      for (let j of [-2, 2])
        windowPane(side, j, 2.04 + k * 3, 0.05, 1.46, 1.53);
      stringLights(side, 0, 3.54 + k * 3, 0.16, 7.88, 0.44, 25);
    }
    box(t, wood, s * 1.27, e + 0.6, 4.145, 0.165, 1.58, 0.15);
    box(t, wood, s * 1.98, e + 0.58, 4.102, 0.155, 1.84, 0.12).rotation.z =
      -s * 0.85;
    stringLights(
      t,
      s * w * 0.5,
      e - 0.38,
      4.31,
      w - 0.1,
      0.28,
      Math.round(w * 3),
    );
    ribbon(t, s * (w - 0.26), e - 0.59, 4.52, 0.68);
    pool(t, s * 2.53, 4.81, 5.5);
    for (let j = 0; j < 3; j++)
      drift(t, s * (2.03 + j * 0.81), 4.56, 1.3, 0.52 + j * 0.107);
  }
  if (f) windowPane(t, 0, 5.09, 4.09, 1.15, 1.35);
  gable(t, w, e, rise);
  windowPane(t, 0, e + 1.055, 4.16, 1.42, 1.53);
  star(t, 0, e + 2.39, 4.64, 0.72);
  // A second, smaller roof above the entrance.
  const canopy = group(t, 0, 0, 4.87);
  for (let s of sides) {
    for (let j = 0; j < 6; j++) {
      box(
        canopy,
        dark,
        s * (0.13 + 0.26 * j),
        3.88 - j * 0.124,
        0,
        0.26,
        0.26,
        1.6,
      );
      box(
        canopy,
        snow,
        s * (0.13 + 0.26 * j),
        4.073 - j * 0.124,
        0,
        0.26,
        0.204,
        1.69,
      );
      bulb(canopy, s * (0.13 + 0.26 * j), 3.705 - j * 0.124, 0.85, 0.094, j);
    }
    box(t, dark, s * 1.227, 1.88, 5.35, 0.192, 2.85, 0.21);
    for (let j = 0; j < 13; j++)
      box(
        t,
        j % 2 ? berry : cream,
        s * 1.227,
        0.67 + j * 0.192,
        5.35,
        0.21,
        0.172,
        0.226,
      );
    for (let yy of [0.69, 2.99])
      box(t, oak, s * 1.227, yy, 5.35, 0.36, 0.22, 0.35);
    sconce(t, s * 1.228, 2.59, 5.43);
  }
  ribbon(t, 0, 3.61, 5.788, 0.85);
  box(t, dark, 0, 1.853, 4.17, 1.94, 3.24, 0.35);
  box(t, shop ? green : 0xbf2136, 0, 1.78, 4.34, 1.57, 2.87, 0.15);
  for (let j of sides) {
    box(t, 0x80182f, j * 0.34, 1.203, 4.42, 0.528, 0.88, 0.065);
    box(t, 0xa72835, j * 0.34, 1.203, 4.459, 0.407, 0.744, 0.034);
  }
  box(t, amber, 0.56, 1.56, 4.48, 0.154, 0.155, 0.14);
  wreath(t, 0, 2.412, 4.53, 1.11);
  for (let i = 0; i < 3; i++) {
    box(
      t,
      wood,
      0,
      0.085 + i * 0.118,
      5.51 - i * 0.45,
      3.18,
      0.18 + i * 0.245,
      0.546,
    );
    box(t, oak, 0, 0.176 + i * 0.245, 5.51 - i * 0.45, 3.26, 0.084, 0.566);
    for (let s of sides)
      box(
        t,
        snow,
        s * 1.39,
        0.24 + i * 0.245,
        5.5 - i * 0.45,
        0.5,
        0.104,
        0.55,
      );
  }
  for (let i = 0; i < 9; i++) {
    const z = 5.96 + i * 0.64;
    for (let s of sides)
      box(
        t,
        [0x9489a5, 0xa89baf, 0x8b7f96][(i + (s + 1)) % 3],
        s * 0.514,
        0.019,
        z,
        0.988,
        0.079,
        0.586,
      );
    if (i % 2)
      for (let s of sides) box(t, ice, s * 1.02, 0.079, z, 0.31, 0.101, 0.48);
  }
  pool(t, 0, 5.7, 7, 0.1);
  const cx = w * 0.59;
  brickwork(t, cx, peak - 0.454, -1.7, 1.035, 3.15, 1.066);
  box(t, dark, cx, peak + 1.04, -1.7, 1.27, 0.28, 1.27);
  box(t, snow, cx, peak + 1.25, -1.7, 1.37, 0.19, 1.39);
  box(t, dark, cx, peak + 1.355, -1.7, 0.74, 0.03, 0.77);
  return t;
}
export function stocking(g, x, y, z, s, c) {
  voxel(
    g,
    [
      "wwwww..",
      "wwwww..",
      ".rrrr..",
      ".rbrb..",
      ".rrrr..",
      ".rrrrww",
      ".bbbbww",
      "..bbbb.",
    ],
    { w: snow, r: c, b: 0x92253a },
    x,
    y,
    z,
    s / 8,
    0.08,
  );
}
export function mantle(t) {
  brickwork(t, 0, 0.76, 0, 1.86, 1.48, 0.7);
  box(t, 0x402034, 0, 0.59, 0.395, 1.41, 1.07, 0.08);
  box(t, 0x25142a, 0, 0.54, 0.445, 1.22, 0.937, 0.05);
  box(t, dark, 0, 0.088, 0.23, 1.96, 0.14, 0.71);
  box(t, wood, 0, 1.499, 0, 2, 0.185, 0.96);
  box(t, oak, 0, 1.59, 0, 2.07, 0.07, 1.01);
  for (let s of sides) {
    box(t, 0x562531, s * 0.21, 0.208, 0.511, 0.547, 0.175, 0.185).rotation.z =
      s * 0.16;
    stocking(t, s * 0.63, 1.073, 0.554, 0.528, s < 0 ? berry : green);
    for (let j = 0; j < 2; j++) {
      let x = s * (0.57 + j * 0.218),
        h = 0.26 + 0.13 * j;
      box(t, cream, x, 1.62 + h / 2, 0.161, 0.148, h, 0.148);
      bulb(t, x, 1.685 + h, 0.161, 0.088, 2);
    }
  }
  stringLights(t, 0, 1.52, 0.49, 1.98, 0.16, 12);
  glow(t, 0, 0.499, 0.624, 3.45);
  pool(t, 0, 0.64, 4, 0.098);
}
export function paneling(g, w) {
  // Panelling and a miniature snowy mountain print on the side wall.
  for (let s of sides) {
    const wall = group(g, s * (w - 0.11), 0, 0);
    wall.rotation.y = (-s * pi) / 2;
    for (let n = 0; n < 16; n++)
      box(
        wall,
        n % 2 ? 0x75392e : 0x874233,
        n * 0.48 - 3.6,
        0.41,
        0.01,
        0.46,
        0.815,
        0.027,
      );
    box(wall, wood, 0, 0.852, 0.044, 7.88, 0.124, 0.088);
    box(wall, brass, 0, 0.904, 0.078, 7.88, 0.031, 0.066);
    for (let k of [-1, 1])
      stringLights(wall, k * 1.93, 3.151, 0.11, 3.9, 0.452, 14, true);
    ribbon(wall, 0, 2.996, 0.298, 0.61);
    const frame = group(wall, w > 4 ? -2.29 : 0, 1.94, 0.04);
    if (s < 0) {
      box(frame, dark, 0, 0, 0, 2.52, 1.35, 0.105);
      box(frame, brass, 0, 0, 0.047, 2.39, 1.21, 0.061);
      voxel(
        frame,
        [
          "iiiiiiyiiiiiiiiiiiiii",
          "iiiyiiiiiiiiiiyyyiiii",
          "iiiiiiiiayiiiiyyyiiyi",
          "iyiiiiiaaaiiiiiiiiiii",
          "iiiiiaaabaaaiiiaaiiii",
          "iiaaabbabbbaaiaaaaiii",
          "iaabbcbbbbbaaacbbaaii",
          "abbcccccbbbdcdddbbbaa",
          "cdccdddddccdddddddddc",
          "ddedddddddddddddddded",
        ],
        {
          i: 0x233367,
          y: 0xffe6a5,
          a: 0xbaddff,
          b: 0x6774b1,
          c: 0x295a71,
          d: 0x123149,
          e: 0x294962,
        },
        0,
        0,
        0.094,
        0.108,
        0.023,
        true,
      );
    } else {
      box(wall, wood, 0, 1.64, 0.15, 2.37, 0.11, 0.31);
      for (let j = 0; j < 7; j++) {
        const h = 0.29 + ((j * 3) % 5) * 0.066;
        box(
          wall,
          [berry, brass, green][j % 3],
          0.09 + j * 0.133,
          1.69 + h / 2,
          0.132,
          0.115,
          h,
          0.239,
        );
      }
      for (let j = 0; j < 3; j++) {
        let h = 0.225 + 0.103 * j;
        box(wall, cream, -0.85 + j * 0.216, 1.697 + h / 2, 0.18, 0.16, h, 0.16);
        bulb(wall, -0.85 + j * 0.216, 1.75 + h, 0.18, 0.077, 0);
      }
      wreath(wall, 0, 2.495, 0.07, 0.66);
    }
    for (let i = 0; i < 5; i++) {
      let x = s * (0.22 + i * 0.447);
      box(g, wood, x, 0.5, -3.859, 0.422, 0.88, 0.093);
    }
  }
  for (let i = -1; i <= 1; i++)
    stringLights(g, i * w * 0.657, 3.17, -3.501, w * 0.66, 0.27, 12);
  wreath(g, 0, 2.347, -3.688, 0.846);
  for (let s of sides) ribbon(g, s * w * 0.33, 3.013, -3.28, 0.448);
}
export function tuftedRug(t, color = 0xac2438) {
  box(t, 0x762043, 0, 0.025, 0, 3, 0.04, 2);
  box(t, 0xe29d4a, 0, 0.05, 0, 2.85, 0.017, 1.85);
  box(t, color, 0, 0.061, 0, 2.74, 0.015, 1.74);
  for (let i = -1; i <= 1; i++) {
    const m = group(t, i * 0.807, 0.079, 0);
    m.rotation.x = -pi / 2;
    voxel(
      m,
      [
        "....a....",
        ".b..a..b.",
        "..b.a.b..",
        "...bab...",
        "aaabgbaaa",
        "...bab...",
        "..b.a.b..",
        ".b..a..b.",
        "....a....",
      ],
      { b: cream, g: amber, a: cream },
      0,
      0,
      0,
      0.075,
      0.016,
    );
  }
  for (let i = -7; i <= 7; i++)
    for (let s of sides) {
      box(
        t,
        i % 2 ? cream : amber,
        i * 0.17,
        0.081,
        s * 0.702,
        0.099,
        0.009,
        0.099,
      ).rotation.y = pi / 4;
      box(t, cream, s * 1.55, 0.038, i * 0.128, 0.15, 0.027, 0.063);
    }
}
export function parcel(g, x, z, size, color, tape) {
  const t = group(g, x, 0, z);
  t.scale.setScalar(size);
  box(t, color, 0, 0.435, 0, 0.958, 0.87, 0.958);
  box(t, color, 0, 0.79, 0, 1.03, 0.22, 1.03);
  box(t, tape, 0, 0.45, 0, 0.19, 0.925, 1.05);
  box(t, tape, 0, 0.45, 0, 1.05, 0.926, 0.19);
  for (let s of sides)
    box(t, tape, s * 0.14, 1.012, 0, 0.319, 0.159, 0.178).rotation.z = s * 0.48;
}
export function snowPal(t) {
  for (let [y, w, h] of [
    [0.59, 1.177, 1.08],
    [1.523, 0.876, 0.793],
  ]) {
    box(t, snow, 0, y, 0, w, h * 0.7, w * 0.7);
    box(t, snow, 0, y + 0.004, 0, w * 0.71, h, w * 0.72);
    box(t, snow, 0, y + 0.008, 0, w * 0.73, h * 0.689, w);
  }
  box(t, berry, 0, 1.12, 0, 0.896, 0.162, 0.91);
  box(t, red, -0.243, 0.883, 0.594, 0.204, 0.54, 0.088);
  box(t, cream, -0.243, 0.644, 0.599, 0.208, 0.082, 0.114);
  for (let s of sides) {
    box(t, 0x251e33, s * 0.18, 1.582, 0.439, 0.081, 0.099, 0.057);
    box(t, 0xe78875, s * 0.272, 1.491, 0.441, 0.098, 0.061, 0.043);
    box(t, wood, s * 0.77, 0.945, 0, 0.119, 0.772, 0.103).rotation.z =
      -s * 0.91;
    box(t, wood, s * 0.917, 1.222, 0, 0.064, 0.266, 0.085);
  }
  for (let i = -1; i <= 1; i++) {
    box(t, 0x35223b, 0, 0.6 + i * 0.206, 0.599, 0.098, 0.097, 0.038);
    box(
      t,
      0x35223b,
      i * 0.116,
      1.334 + Math.abs(i) * 0.041,
      0.442,
      0.068,
      0.054,
      0.041,
    );
  }
  box(t, 0xff7218, 0, 1.477, 0.55, 0.123, 0.119, 0.27);
  box(t, 0xff9f38, 0, 1.48, 0.711, 0.069, 0.069, 0.136);
  box(t, 0x201c3c, 0, 2.021, 0, 0.671, 0.466, 0.68);
  box(t, 0x271e36, 0, 1.867, 0, 1.031, 0.109, 1.026);
  box(t, red, 0, 1.972, 0, 0.694, 0.14, 0.691);
  box(t, snow, 0, 2.26, 0, 0.683, 0.084, 0.684);
}
