import { art } from "./sprites.js";
import { names, plots, shops, villagers, season } from "./rules.js";

const px = (x) => 50 + x * 1.217;
const py = (z) => 49 + z * 1.107;

// Fixed seed keeps the little forests and the path lights in place on updates.
function terrain() {
  const parts = [];
  let seed = 41;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rect = (x, y, w, h, fill) =>
    parts.push(
      '<rect x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        w +
        '" height="' +
        h +
        '" fill="' +
        fill +
        '"/>',
    );
  const pine = (x, y, size) => {
    parts.push(
      '<g transform="translate(' + x + " " + y + ") scale(" + size + ')">',
    );
    rect(-4, 1, 9, 2, "#5478ad");
    rect(-1, -2, 2, 4, "#352948");
    for (let j = 0; j < 3; j++) {
      const span = 4 - j;
      rect(-span, -3 * j - 3, span * 2, 3, "#163a59");
      rect(1 - span, -3 * j - 4, 2 * span - 2, 3, "#296889");
      rect(1 - span, -3 * j - 4, 2 * span - 2, 1.5, "#b3edff");
    }
    rect(-1, -11, 2, 2, "#dff4ff");
    parts.push("</g>");
  };
  rect(0, 0, 180, 180, "#82a3d4");
  for (let i = 0; i < 130; i++) {
    const x = Math.floor(rand() * 180),
      y = Math.floor(rand() * 180);
    rect(
      x,
      y,
      Math.ceil(rand() * 6),
      Math.ceil(rand() * 3),
      i % 2 ? "#8aafdc" : "#7798cb",
    );
  }
  for (const x of [-13, 13]) {
    const u = Math.round(px(x) * 1.8);
    rect(u - 6, 0, 12, 180, "#bfe4fb");
    rect(u - 4, 0, 8, 180, "#4e679e");
  }
  for (const z of [-16, 14]) {
    const v = Math.round(py(z) * 1.8);
    rect(0, v - 6, 180, 12, "#bfe4fb");
    rect(0, v - 4, 180, 8, "#4e679e");
    for (let i = 0; i < 180; i += 7) rect(i, v, 3, 1, "#93b7e5");
  }
  for (const edge of [2, 178]) {
    for (let i = 2; i < 185; i += 6)
      pine(edge + Math.floor(rand() * 6) - 3, i, 0.55 + rand() * 0.63);
    for (let i = 1; i < 183; i += 6)
      pine(i, edge + Math.floor(rand() * 7), 0.67 + rand() * 0.46);
  }
  for (let y of [2, 63, 121]) {
    for (let x of [49, 111])
      for (let i = 0; i < 5; i++)
        pine(x + (i % 2) * 18, y + i * 9, 0.55 + rand() * 0.56);
  }
  for (let x of [56, 67, 113, 124])
    for (let y of [51, 62, 111, 122]) {
      rect(x, y - 2, 1, 3, "#17324f");
      rect(x - 1, y - 4, 3, 2, "#ffe479");
    }
  for (let i = 0; i < 230; i++)
    rect(Math.floor(rand() * 180), Math.floor(rand() * 180), 1, 1, "#deefff");
  return (
    '<svg class="terrain" aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 180 180">' +
    parts.join("") +
    "</svg>"
  );
}
let background = "";
export function townMap(me, pos, peers) {
  background ||= terrain();
  const pin = (x, z, title, icon, action, val, cls = "") =>
    '<button class="where ' +
    cls +
    '" style="left:' +
    px(x) +
    "%;top:" +
    py(z) +
    '%" data-act="' +
    action +
    '" data-val="' +
    val +
    '">' +
    icon +
    "<span>" +
    title +
    "</span></button>";
  const homes = plots
    .slice(1)
    .map(([x, z], k) => {
      const id = k + 1,
        own = me.id === id;
      const cls =
        (own ? "mine " : "") +
        (me.quests[id] === "ready" ? "reward " : "") +
        (peers[id] && !own ? "online " : "") +
        "home-" +
        id;
      return pin(
        x,
        z,
        own ? "Мой дом" : names[id] || villagers[id],
        art.house,
        "visit",
        id,
        cls,
      );
    })
    .join("");
  const stores = shops
    .map(([x, z, title], i) =>
      pin(x, z, title, i ? art.coat : art.shop, "goto", i),
    )
    .join("");
  const [x, z] = pos.zone ? plots[pos.zone] : [pos.x, pos.z];
  // Keep the location marker clear of the captions on the three rows of pins.
  const y = py(z);
  const caption = [-30, 0, 26]
    .map((p) => py(p) + 9)
    .find((label) => Math.abs(label - y) < 4.8);
  const mapY = caption === undefined ? y : caption + 5;
  const marker =
    '<i class="you" style="left:' + px(x) + "%;top:" + mapY + '%"></i>';
  return (
    '<div class="townmap">' +
    background +
    homes +
    stores +
    pin(...season.city, "Ёлка", art.tree, "goto", "city", "city") +
    marker +
    "</div>" +
    '<div class="map-note"><b></b> Ты здесь · Коснись места для перехода</div>'
  );
}
