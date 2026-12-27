export const suits = {
  classic: ["Классика", 0, 0xcc3a43, 0xffca66],
  fox: ["Лисёнок", 0, 0xf06e26, 0xfff0cc],
  snow: ["Мишка", 125, 0xebefff, 0x459ad3],
  rabbit: ["Зефир", 165, 0xf887a5, 0xffe6ed],
  night: ["Звездочёт", 225, 0x5347ad, 0xffcf4d],
  fawn: ["Оленёнок", 195, 0x955339, 0xf64244],
  mint: ["Дракончик", 270, 0x13b59a, 0xffcf64],
  panda: ["Панда", 0, 0x2d3051, 0xedf2ff, 1],
  crown: ["Снежинка", 0, 0x458cd6, 0xc3ffff, 3],
  royal: ["Принц зимы", 0, 0x772653, 0xffbe41, 7],
};
export const baubles = {
  ruby: ["Рубин", 12, 0xff3559],
  sun: ["Солнышко", 15, 0xffc42c],
  frost: ["Снежинка", 20, 0x86eeff],
  bow: ["Бантик", 18, 0xed2657],
  mint: ["Мята", 16, 0x42ffb8],
  bell: ["Бубенец", 22, 0xffb52b],
  heart: ["Сердце", 25, 0xff769d],
  star: ["Звезда", 30, 0xffe372],
  violet: ["Комета", 28, 0xb687ff],
};
export const interiors = [
  ["Мандарин", 0, 0xb26242, 0xa35736, 0xed3c46, 0x39716c, 0xac2438, 0],
  ["Хвойный лес", 190, 0x38766e, 0x995431, 0xe89c41, 0xaa2d41, 0x136460, 0],
  ["Лунный лёд", 290, 0x43669f, 0x71546c, 0x349eaa, 0x4e5ac4, 0x2f879c, 1],
  ["Вишнёвый пирог", 340, 0x9b495c, 0x7d4138, 0xf57d85, 0xf1ad78, 0x8d244a, 2],
];
export const capacity = 12;
export const pins = [
  [0, 3.98],
  [-0.56, 3.14],
  [0.56, 3.14],
  [0, 2.52],
  [-1.03, 2.22],
  [1.03, 2.22],
  [-0.59, 1.63],
  [0.59, 1.63],
  [-1.45, 0.84],
  [-0.49, 0.77],
  [0.49, 0.77],
  [1.45, 0.84],
];
export const challengeLength = 20;
export const stampCount = (p) =>
  ["caught", "garden", "square"].filter((k) => p.route?.[k]).length;
export function drops(seed) {
  let x = seed;
  const next = () => (x = (x * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 26 }, (_, i) => ({
    x: 0.1 + 0.8 * next(),
    at: 2.1 + i * 0.686,
    flight: 1.55 + next() * 0.54,
    kind: i % 6 === 4 ? "gold" : i % 4 === 2 ? "ice" : "box",
  }));
}
export function score(seed, trace, time) {
  let n = 0,
    x = 0.5,
    j = 0;
  for (const d of drops(seed)) {
    if (d.at > time) break;
    while (j < trace.length && trace[j][0] <= d.at * 1000) x = trace[j++][1];
    if (Math.abs(d.x - x) < 0.166)
      n = Math.max(0, n + (d.kind === "gold" ? 3 : d.kind === "ice" ? -2 : 1));
  }
  return n;
}

// Both sides use the town's UTC date, including during an open session at midnight.
export const patternPrize = 85;
export function dailyPattern(day, slots = {}) {
  const n = Math.floor(Date.parse(day) / 86400000);
  const toys = Object.keys(baubles);
  return [0, 1, 2].map((i) => {
    const index = (n * 5 + i * 5) % pins.length;
    const kind = toys[(n + i * (1 + (Math.floor(n / 9) % 4))) % toys.length];
    return { index, kind, done: slots[index]?.kind === kind };
  });
}
