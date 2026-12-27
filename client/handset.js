import { avatar } from "./pixels.js";
import { art } from "./sprites.js";
import {
  stampCount,
  suits,
  baubles,
  interiors,
  pins,
  dailyPattern,
  patternPrize,
} from "./festival.js";
import { names, rank, styles } from "./rules.js";
const ico = (i) => '<i data-lucide="' + i + '"></i>';
const coin = (n) => '<span class="value">' + art.coin + n + "</span>";
const b = (a, html, v = "", cls = "", disabled = false) =>
  '<button data-act="' +
  a +
  '" data-val="' +
  v +
  '" class="' +
  cls +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  html +
  "</button>";
const tile = (i, row) =>
  '<i class="swatch" style="background-position:' +
  (i * 100) / 9 +
  "% " +
  (row * 100) / 3 +
  '%"></i>';
const links = [
  ["wardrobe", "Образы", tile(1, 0), "#ff9b37"],
  ["tree", "Ёлки", art.tree, "#21685e"],
  ["shop", "Декор", art.shop, "#c14c69"],
  ["estate", "Дом", art.house, "#568cea"],
  ["arcade", "Подарки", art.gift, "#7043ba"],
  ["journal", "Марки", art.star, "#e6613c"],
  ["tour", "В гости", ico("heart"), "#ec4282"],
  ["friends", "Друзья", ico("users-round"), "#12a896"],
  ["tasks", "Задания", art.tasks, "#4072d5"],
  ["craft", "Мастерская", art.build, "#ac5934"],
  ["jobs", "Помощники", ico("hard-hat"), "#e99013"],
  ["design", "Дизайн", ico("paint-roller"), "#7354bd"],
  ["map", "Карта", art.map, "#488b77"],
  ["camera", "Камера", art.camera, "#3d5078"],
  ["gallery", "Фото", ico("images"), "#ab488c"],
  ["settings", "Настройки", ico("settings"), "#667993"],
];
export const timeText = () =>
  new Date().toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
export function phone(state, peers) {
  const p = state.me,
    count = stampCount(p);
  const app = ([a, label, icon, color]) =>
    b(
      a,
      '<span style="--app:' + color + '">' + icon + "</span>" + label,
      "",
      "mobapp",
    );
  return (
    '<div class="device"><div class="statusline"><time>' +
    timeText() +
    "</time><i></i><span>" +
    ico("signal") +
    ico("wifi") +
    ico("battery-full") +
    "</span></div>" +
    '<div class="widget">' +
    b("bank", coin(p.cash), "", "cash-app") +
    b("close", ico("x"), "", "exit-app") +
    "</div>" +
    '<div class="bigtime"><time>' +
    timeText() +
    "</time><span>Yutown · В сети " +
    Math.max(1, Object.keys(peers).length) +
    "</span></div>" +
    b(
      "journal",
      art.bird +
        "<span>Зимняя почта<small>" +
        (p.route?.taken
          ? "Марка получена"
          : count === 3
            ? "Забери награду"
            : "Дела на сегодня · " + count + " / 3") +
        "</small></span>" +
        ico("chevron-right"),
      "",
      "mailbox",
    ) +
    '<div class="appfield">' +
    links.slice(0, 12).map(app).join("") +
    '</div><div class="tray">' +
    links.slice(12).map(app).join("") +
    "</div>" +
    b("close", "<i></i>", "", "homebar") +
    "</div>"
  );
}
export function journal(p) {
  const n = stampCount(p),
    days = p.days || 0;
  const row = (k, name, hint, act, v) =>
    b(
      act,
      "<span>" +
        { caught: art.gift, garden: art.tree, square: art.star }[k] +
        "</span><span>" +
        name +
        "<small>" +
        hint +
        "</small></span>" +
        ico(p.route?.[k] ? "circle-check" : "chevron-right"),
      v,
      "errand " + (p.route?.[k] ? "checked" : ""),
    );
  return (
    '<div class="stampcard"><strong>' +
    art.bird +
    " Альбом марок</strong><p>За три дела получишь марку и 90 монет. Можно пропускать дни, марки сохранятся.</p><div>" +
    Array.from(
      { length: 7 },
      (_, i) =>
        '<i class="' +
        (days > i ? "stamped" : "") +
        '">' +
        (days > i ? art.star : i + 1) +
        "</i>",
    ).join("") +
    "</div></div>" +
    row("caught", "Поймай подарки", "Набери 6 очков за раунд · +65", "arcade") +
    row(
      "garden",
      "Укрась свою ёлку",
      "Повесь игрушку или собери узор дня",
      "tree",
      "mine",
    ) +
    row(
      "square",
      "Зажги огни площади",
      "Укрась общую ёлку · за 6 веток всем +80",
      "tree",
      "city",
    ) +
    b(
      "stamp",
      p.route?.taken
        ? "До завтра!"
        : n === 3
          ? "Получить марку и " + coin(90)
          : "Выполнено " + n + " / 3",
      "",
      "wide gold",
      p.route?.taken || n < 3,
    ) +
    "<h3>Образы за марки · " +
    days +
    '</h3><div class="rewardfits">' +
    ["panda", "crown", "royal"]
      .map((k) =>
        b(
          "openSuit",
          tile(Object.keys(suits).indexOf(k), p.id - 1) +
            (days >= suits[k][4]
              ? "Открыт"
              : suits[k][4] +
                { panda: " марка", crown: " марки", royal: " марок" }[k]),
          k,
        ),
      )
      .join("") +
    "</div><p>Новые дела в 00:00 UTC. У каждой ёлки можно заменить свою игрушку.</p>"
  );
}
function head(title, p) {
  return (
    '<div class="studiohead">' +
    b("phone", ico("chevron-left")) +
    "<strong>" +
    title +
    "</strong>" +
    coin(p.cash) +
    b("close", ico("x")) +
    "</div>"
  );
}
export function wardrobe(p, k, filter) {
  const [title, cost, , , goal] = suits[k];
  const active = (p.outfit.suit || "classic") === k,
    owned = !cost || p.suits?.includes(k),
    locked = goal > (p.days || 0);
  return (
    head("Гардероб", p) +
    '<div class="diorama"></div><div class="fitfoot">' +
    '<div class="fitname"><strong>' +
    title +
    "</strong>" +
    (locked
      ? b("journal", "Марки · " + (p.days || 0) + "/" + goal)
      : b(
          "dress",
          active ? "Надето" : owned ? "Надеть" : "Купить " + coin(cost),
          k,
          "gold",
          active || (!owned && cost > p.cash),
        )) +
    "</div>" +
    '<div class="tabs">' +
    b("suitTab", "Все образы", 0, !filter ? "on" : "") +
    b("suitTab", "Мои", 1, filter ? "on" : "") +
    b("clothes", "По частям") +
    '</div><div class="suitlist">' +
    Object.entries(suits)
      .map(([v, [name, price, , , day]], i) => {
        const l = day > (p.days || 0),
          mine = !l && (!price || p.suits?.includes(v));
        if (filter && !mine) return "";
        return b(
          "trySuit",
          tile(i, p.id - 1) +
            name +
            "<small>" +
            (l
              ? ico("lock") + day + " " + art.star
              : mine
                ? (p.outfit.suit || "classic") === v
                  ? "Надето"
                  : "В шкафу"
                : coin(price)) +
            "</small>",
          v,
          v === k ? "picked" : "",
        );
      })
      .join("") +
    "</div></div>"
  );
}
function patternBar(day, slots, paid) {
  const pattern = dailyPattern(day, slots);
  const ready = pattern.every((piece) => piece.done);
  const icons = pattern
    .map(
      ({ kind, done }) =>
        '<span class="' +
        (done ? "match" : "") +
        '">' +
        tile(Object.keys(baubles).indexOf(kind), 3) +
        "</span>",
    )
    .join("");
  return (
    '<div class="participants pattern">' +
    b(
      ready ? "patternPrize" : "hintPattern",
      (paid ? "Узор дня собран" : ready ? "Забрать" : "Узор дня") +
        (paid
          ? ico("check")
          : icons +
            "+" +
            coin(patternPrize) +
            (ready ? "" : ico("chevron-right"))),
      "",
      ready ? "gold" : "",
      paid,
    ) +
    "</div>"
  );
}
export function trees(state, city, k, slot) {
  const { me: p, town } = state,
    slots = (city ? town.pine : state.homes[p.id].trinkets) || {},
    count = Object.keys(slots).length;
  const entries = Object.entries(baubles),
    [title, cost] = baubles[k],
    owned = p.keeps?.includes(k);
  const old = slots[slot],
    other = old && old.id !== p.id,
    full =
      city &&
      !old &&
      Object.values(slots).filter((o) => o.id === p.id).length >= 4;
  const participants = [1, 2, 3]
    .map((id) => {
      const used = Object.keys(slots).filter((i) => slots[i].id === id);
      if (!used.length) return "";
      const title = id === p.id ? "Вы" : names[id];
      return b(
        "pin",
        avatar(id) + title + " · " + used.length,
        used[0],
        id === p.id ? "mine" : "",
      );
    })
    .join("");
  const prize =
    city &&
    count >= 6 &&
    !town.festivalBonus?.[p.id] &&
    Object.values(slots).some((o) => o.id === p.id);
  return (
    head("Ёлочный ларёк", p) +
    '<div class="tabs firnav">' +
    b("tree", "Моя ёлка", "mine", !city ? "on" : "") +
    b("tree", "На площади", "city", city ? "on" : "") +
    "</div>" +
    '<div class="diorama firview">' +
    (!city
      ? patternBar(town.day, slots, p.route?.pattern)
      : participants
        ? '<div class="participants">' + participants + "</div>"
        : "") +
    pins
      .map((xy, i) =>
        b(
          "pin",
          slots[i] || i === slot ? "" : "+",
          i,
          "hook " + (i === slot ? "chosen " : "") + (slots[i] ? "has" : ""),
        ),
      )
      .join("") +
    "</div>" +
    '<div class="firfooter"><div class="firinfo">' +
    (city
      ? count >= 6
        ? "Огни зажглись!"
        : "Огни · " + count + " / 6"
      : "На ветках · " + count + " / 12") +
    (!city && old
      ? b("unhang", "Снять · " + baubles[old.kind][0])
      : prize
        ? b("groupPrize", "Забрать " + coin(80))
        : "<span>" +
          (old
            ? (old.id === p.id ? "Моя" : names[old.id]) +
              " · " +
              baubles[old.kind][0]
            : city
              ? "По 4 ветки каждому"
              : "Примерка · выбери ветку") +
          "</span>") +
    "</div>" +
    '<div class="choices">' +
    entries
      .map(([v, [name, price]], i) =>
        b(
          "toy",
          tile(i, 3) +
            name +
            "<small>" +
            (p.keeps?.includes(v) ? "Моя" : coin(price)) +
            "</small>",
          v,
          k === v ? "picked" : "",
        ),
      )
      .join("") +
    "</div>" +
    b(
      "hang",
      other
        ? "Ветка соседа"
        : full
          ? "Выбери свою ветку"
          : old?.kind === k
            ? "Уже на ветке"
            : (owned ? (old ? "Заменить" : "Повесить") : "Купить и повесить") +
              " · " +
              title +
              (owned ? "" : coin(cost)),
      "",
      "wide gold",
      other || full || old?.kind === k || (!owned && p.cash < cost),
    ) +
    "</div>"
  );
}
export function interior(p, h, choice) {
  const picked = interiors[choice],
    cost = p.themes?.includes(choice) ? 0 : picked[1],
    on = (h.theme || 0) === choice && !h.wall && !h.wood;
  return (
    '<div class="themes">' +
    interiors
      .map(([n, , wall, floor, drape], i) =>
        b(
          "themePreview",
          '<i style="background:linear-gradient(115deg,#' +
            wall.toString(16) +
            " 33%,#" +
            floor.toString(16) +
            " 34% 64%,#" +
            drape.toString(16) +
            ' 65%)"></i>' +
            n,
          i,
          choice === i ? "picked" : "",
        ),
      )
      .join("") +
    "</div><p>Стены, пол, шторы, диван, ковёр и свет. Мебель останется на месте.</p>" +
    b(
      "theme",
      on
        ? "Выбран"
        : cost
          ? "Оформить комнату " + coin(cost)
          : "Применить бесплатно",
      choice,
      "wide gold",
      on || cost > p.cash,
    ) +
    b("indoorShop", "Мебель для дома", "", "wide")
  );
}
export function tour(state, id, inside) {
  const p = state.me,
    t = state.town,
    h = state.homes[id],
    own = id === p.id,
    likes = t.hearts?.[id] || {},
    listed = t.tour?.[id];
  return (
    '<div class="tabs">' +
    b("angle", "Фасад", 0, !inside ? "on" : "") +
    b("angle", "Гостиная", 1, inside ? "on" : "") +
    '</div><div class="tour-list">' +
    [1, 2, 3]
      .filter((i) => i === p.id || t.tour?.[i])
      .map((i) =>
        b(
          "tourHome",
          avatar(i) + (i === p.id ? "Мой дом" : names[i]),
          i,
          i === id ? "picked" : "",
        ),
      )
      .join("") +
    "</div>" +
    '<div class="album"><strong>' +
    styles[(h.facade || rank(h)) - 1].title +
    "</strong><b>♥ " +
    Object.keys(likes).length +
    "</b></div>" +
    (own
      ? b(
          "publish",
          listed ? "Убрать с выставки" : "Показать соседям",
          Number(!listed),
          "wide gold",
        ) +
        b("houseCard", art.camera + "Сделать открытку", "", "wide") +
        "<p>Выставку видят игроки этого города. В галерее можно сохранить открытку и поделиться ею.</p>"
      : b(
          "heart",
          likes[p.id] ? "Сердечко отправлено" : "Подарить сердечко",
          id,
          "gold wide",
          likes[p.id],
        ) + b("visit", "Зайти в гости", id, "wide"))
  );
}
