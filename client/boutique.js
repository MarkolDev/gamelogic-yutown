import {
  items,
  collectionHome,
  decor,
  orders,
  quote,
  styles,
  facade,
  rank,
  price,
  collection,
  milestones,
  costs,
  lot,
  width,
  discount,
} from "./rules.js";
import { art } from "./sprites.js";
import { sprite } from "./pixels.js";

export const cottage = sprite(
  [
    ".......a.......",
    "......aaa...cc.",
    ".....wrrrw..cc.",
    "....wbbbbrw.cc.",
    "...wrrrarrwwcc.",
    "..wrrraaarrrw..",
    ".wwwwwwwwwwwww.",
    "wbbggggrggggbbw",
    ".caaacrrrcaaac.",
    ".cayayraryayac.",
    ".caaacrbacaaac.",
    ".cccccbrbcbccc.",
    ".wwwwwrrrwwwww.",
    "......www......",
  ],
  {
    w: "#f1fcff",
    a: "#ffd563",
    r: "#f7474e",
    c: "#b45739",
    b: "#571f37",
    g: "#24a073",
    y: "#ff8d35",
  },
  "pic house-sprite",
);
const keys = Object.keys(items);
export function thumb(k) {
  const n = keys.indexOf(k);
  return (
    '<i class="model" style="background-position:' +
    (n % 6) * 20 +
    "% " +
    (Math.floor(n / 6) * 100) / 6 +
    '%" aria-hidden="true"></i>'
  );
}
const coin = (n) => '<span class="value">' + art.coin + n + "</span>";
const button = (act, val, text, cls = "", disabled = false) =>
  '<button data-act="' +
  act +
  '" data-val="' +
  val +
  '" class="' +
  cls +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  text +
  "</button>";
const tabs = (act, names, current) =>
  '<nav class="tabs">' +
  names.map((n, i) => button(act, i, n, i === current ? "on" : "")).join("") +
  "</nav>";
const meter = (value, max) =>
  '<div class="meter"><i style="width:' +
  Math.min(100, (value * 100) / max) +
  '%"></i></div>';
export function heading(name, p) {
  return '<span class="brand">' + name + "</span>" + coin(p.cash);
}
export function shopSheet(p, h, tab) {
  const list = Object.keys(decor).concat(
    Object.keys(collectionHome),
    keys.filter(
      (k) => !Object.hasOwn(decor, k) && !Object.hasOwn(collectionHome, k),
    ),
  );
  const stock = (k) => h.stock[k] || 0;
  const cards = list
    .filter((k) => {
      const cat = items[k][1];
      return tab === 0
        ? cat === "Зимний декор"
        : tab === 1
          ? !["Улица", "Зимний декор"].includes(cat)
          : tab === 2
            ? ["Улица", "Растения"].includes(cat)
            : stock(k) > 0;
    })
    .map((k) => {
      const [label, , , , , need = 1] = items[k];
      const locked = need > rank(h),
        cost = price(h, k);
      const tag = locked
        ? '<span class="need"><i data-lucide="lock-keyhole"></i> Ур. ' +
          need +
          "</span>"
        : stock(k)
          ? '<span class="owned">В наличии ×' + stock(k) + "</span>"
          : coin(cost);
      return button(
        locked ? "inspect" : "pick",
        k,
        thumb(k) + "<strong>" + label + "</strong>" + tag,
        "ware" +
          (locked ? " locked" : !stock(k) && cost > p.cash ? " poor" : ""),
      );
    })
    .join("");
  const perk = discount(h);
  return (
    tabs("wares", ["Декор", "Мебель", "Двор", "Склад"], tab) +
    '<div class="shop-note">' +
    (tab === 3
      ? "Установка со склада бесплатна"
      : tab === 0 && perk
        ? "Скидка на декор " + perk + "% учтена"
        : "Оплата после расстановки") +
    button("plan", "", cottage + "Ур. " + rank(h) + " ›", "shortcut") +
    "</div>" +
    '<div class="shelf">' +
    (cards || "<p>Склад пуст. Сюда можно убрать мебель из дома и двора.</p>") +
    "</div>"
  );
}
export function collectionCard(p, h) {
  const n = collection(h),
    i = p.awards || 0,
    goal = milestones[i];
  return (
    '<div class="album"><strong>Зимняя коллекция</strong><b>' +
    n +
    " / " +
    Object.keys(decor).length +
    "</b></div>" +
    meter(n, Object.keys(decor).length) +
    (goal
      ? "<p>Поставь " +
        goal[0] +
        " " +
        (goal[0] === 3 ? "вида" : "видов") +
        " украшений из коллекции в доме или во дворе. Каждый вид считается один раз.</p>" +
        (n >= goal[0]
          ? button("collection", i, "Забрать " + coin(goal[1]), "wide gold")
          : '<div class="album">Награда за ' +
            goal[0] +
            " " +
            (goal[0] === 3 ? "вида" : "видов") +
            coin(goal[1]) +
            "</div>")
      : "<p>Все три награды получены!</p>") +
    '<div class="album-grid">' +
    Object.keys(decor)
      .map((k) =>
        button(
          "inspect",
          k,
          thumb(k),
          h.objects.some((o) => o.kind === k) ? "found" : "missing",
        ).replace("<button", '<button aria-label="' + items[k][0] + '"'),
      )
      .join("") +
    "</div>"
  );
}
export function planSheet(p, h, tab, preview) {
  const own = p.id === h.id,
    lvl = rank(h),
    style = styles[preview - 1],
    equipped = preview === facade(h);
  const nav = tabs(
    "estateTab",
    own ? ["Фасад", "Планировка", "Коллекция"] : ["Фасад", "Планировка"],
    tab,
  );
  if (tab === 2)
    return nav + '<div class="rack">' + collectionCard(p, h) + "</div>";
  if (tab === 1)
    return (
      nav +
      '<div class="rack">' +
      [
        ["expand", "Ширина дома", width(h) * 2 + " м", 2],
        ["floor", "Этажи", 1 + h.floor + " из 2", 1],
        ["land", "Ширина участка", lot(h) * 2 + " м", 1],
        ["wall", "Стены", ["Кедр", "Мята", "Роза"][h.wall]],
        ["wood", "Пол", ["Сосна", "Орех", "Мёд"][h.wood]],
      ]
        .map(([k, label, value, max]) => {
          const cost = costs[k] || costs.paint;
          const full = h[k] === max;
          return (
            '<div class="plan-row"><span>' +
            label +
            "<small>" +
            value +
            "</small></span>" +
            button(
              "planChange",
              k,
              full ? "Готово" : (max ? "Улучшить" : "Сменить") + coin(cost),
              full ? "" : "purchase",
              full || cost > p.cash || (!own && !h.permissions[p.id]?.plan),
            ) +
            "</div>"
          );
        })
        .join("") +
      "<p>При расширении дома вещи на месте пристройки перейдут на склад. Отмена не возвращает монеты.</p></div>"
    );
  const unlocked = preview <= lvl;
  const extra = Object.keys(decor).filter((k) => items[k][5] === preview);
  const needed = style.cost - p.cash;
  const cta = !own
    ? button("close", "", "Вернуться", "wide")
    : equipped
      ? button("shop", "", art.gift + "Выбрать украшения", "wide gold")
      : unlocked
        ? button("facade", preview, "Применить бесплатно", "gold wide")
        : preview > lvl + 1
          ? button(
              "look",
              lvl + 1,
              "Сначала открой уровень " + (lvl + 1),
              "wide",
            )
          : needed > 0
            ? button(
                "tasks",
                "",
                "Не хватает " + coin(needed) + " · Задания",
                "wide",
              )
            : button(
                "upgrade",
                preview,
                "Улучшить до ур. " + preview + coin(style.cost),
                "wide gold",
              );
  return (
    nav +
    '<div class="rack"><div class="levels">' +
    styles
      .map((st, i) =>
        button(
          "look",
          i + 1,
          (i < lvl ? art.star : '<i data-lucide="lock-keyhole"></i>') + (i + 1),
          (preview === i + 1 ? "chosen " : "") + (i < lvl ? "open" : ""),
        ),
      )
      .join("") +
    "</div>" +
    '<div class="album"><strong>' +
    style.title +
    "</strong>" +
    (equipped
      ? "<b>Выбран</b>"
      : unlocked
        ? "<b>Открыт</b>"
        : coin(style.cost)) +
    "</div>" +
    '<p class="perk">' +
    style.perk +
    '</p><div class="unlocks">' +
    extra
      .slice(0, preview === 1 ? 3 : 2)
      .map(thumb)
      .join("") +
    "<span>" +
    (preview === 1
      ? "6 украшений"
      : extra.map((k) => items[k][0]).join(" · ")) +
    "<small>" +
    (preview === 1
      ? "Стартовая коллекция"
      : "Скидка на декор " + 5 * (preview - 1) + "%") +
    "</small></span></div>" +
    cta +
    '<small class="fine">' +
    (unlocked
      ? "Открытые фасады можно менять бесплатно"
      : "Уровень и скидка останутся при смене фасада") +
    "</small></div>"
  );
}
export function workshop(p) {
  const sold = p.sold || 0,
    payout = quote(p);
  return (
    '<div class="rack"><div class="album"><strong>Заказы на сегодня</strong><b>' +
    sold +
    " / " +
    orders.length +
    '</b></div><div class="orders">' +
    orders
      .map(
        (n, i) =>
          '<div class="' +
          (i < sold ? "paid" : i === sold ? "current" : "") +
          '">' +
          thumb("gift") +
          (i < sold ? "Сдано" : coin(n)) +
          "</div>",
      )
      .join("") +
    "</div><p>" +
    (sold === orders.length
      ? "Все заказы готовы. Можно вернуть стоимость материалов."
      : "Материалы стоят " +
        costs.craft +
        " монет. Прибыль за следующий заказ составит " +
        (payout - costs.craft) +
        " монет.") +
    " Новые заказы в 00:00 UTC.</p>" +
    '<div class="album">Игрушек в запасе <b>' +
    p.toys +
    "</b></div>" +
    button(
      "make",
      "",
      "Сделать игрушку " + coin(costs.craft),
      "wide",
      p.cash < costs.craft,
    ) +
    button(
      "sell",
      "",
      (sold < orders.length ? "Сдать заказ " : "Вернуть материалы ") +
        coin(payout),
      "wide gold",
      !p.toys,
    ) +
    button("decorate", "", "Украсить домашнюю ель", "wide", !p.toys) +
    button("shareCraft", "", "Украсить городскую ель", "wide", !p.toys) +
    button("tree", "city", "Открыть ёлочный ларёк", "wide") +
    "</div>"
  );
}
