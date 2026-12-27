import { names, items } from "./rules.js";
import { avatar, chosenMark } from "./pixels.js";
export function profiles(chosen) {
  document.querySelector("#profiles").innerHTML = names
    .map((n, i) =>
      i
        ? `<button data-act="select" data-val="${i}" aria-pressed="${chosen === i}" class="profile ${chosen === i ? "active" : ""}">${avatar(i)}<div><strong>${n}</strong><small>ID ${i}</small></div><div class="radio">${chosen === i ? chosenMark : ""}</div></button>`
        : "",
    )
    .join("");
  lucide.createIcons();
}

export const extra = (btn) => [
  btn("dev", "DEV"),
  btn("logout", "Сменить игрока"),
];
export function tools({ fps, renderer, pos, peers, row, btn, list }) {
  return (
    "<p>" +
    Math.round(fps) +
    " FPS · " +
    renderer.info.render.calls +
    " вызовов · " +
    pos.x.toFixed(1) +
    " / " +
    pos.z.toFixed(1) +
    "<br>В сети · " +
    Object.keys(peers)
      .map((i) => names[i])
      .join(", ") +
    "</p>" +
    row(btn("logout", "Сменить ID"), btn("devMoney", "+1000 ❖")) +
    row(
      '<select id="devitem">' +
        list(
          items,
          (k, v) => '<option value="' + k + '">' + v[0] + "</option>",
        ) +
        "</select>",
      btn("devGift", "Выдать"),
    ) +
    row(btn("reset", "Сбросить участок"), btn("restore", "Откатить")) +
    row(
      btn("day", "День / вечер"),
      btn("weather", "Снег"),
      btn("map", "Карта"),
      btn("friends", "Права"),
    )
  );
}
export function action(a, send, me, state) {
  switch (a) {
    case "devMoney":
    case "reset":
      send(a);
      return true;
    case "devGift":
      send(a, { kind: document.querySelector("#devitem").value });
      return true;
    case "restore":
      send("undo", { owner: me.id, rev: state.homes[me.id].rev });
      return true;
  }
}
