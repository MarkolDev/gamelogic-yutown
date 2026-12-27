import { drops, score, challengeLength } from "./festival.js";
import { art } from "./sprites.js";
import { vibrate } from "./mobile.js";
import { thumb } from "./boutique.js";

export function arcade(p) {
  return (
    '<div class="flyer">' +
    thumb("sleigh") +
    "<strong>Лови подарки</strong><span>20 секунд · Рекорд " +
    (p.best || 0) +
    "</span></div>" +
    (p.result
      ? "<h3>Последний раунд · " +
        p.result.points +
        " очк.</h3>" +
        (p.result.payout && p.route?.caught
          ? "<p>Награда за день получена · +65 монет</p>"
          : "")
      : "") +
    '<p>Веди санки пальцем или стрелками. Лови коробки и золотые звёзды. Объезжай ледышки!</p><div class="points">' +
    art.gift +
    " +1 " +
    art.star +
    " +3 " +
    thumb("polar") +
    ' −2</div><button class="wide gold" data-act="playCatch">Играть</button><button class="wide" data-act="journal">Зимняя почта</button><p>' +
    (p.route?.caught
      ? "Сегодня можно улучшить рекорд."
      : "Набери 6 очков, чтобы получить 65 монет и выполнить дело дня.") +
    "</p>"
  );
}
export function runCatch(el, round, finish) {
  const pattern = drops(round.seed),
    trace = [];
  el.innerHTML =
    '<div class="catchtop"><button data-act="arcade" aria-label="Выйти">×</button><strong>0 очк.</strong><time>20 с</time></div><div class="runway">' +
    pattern
      .map(
        (d) =>
          "<i hidden>" +
          (d.kind === "box"
            ? art.gift
            : d.kind === "gold"
              ? art.star
              : thumb("polar")) +
          "</i>",
      )
      .join("") +
    '<div class="sled">' +
    thumb("sleigh") +
    '</div></div><div class="slidehere">← Веди санки пальцем →</div>';
  const field = el.querySelector(".runway"),
    sled = el.querySelector(".sled"),
    pieces = [...field.children];
  let x = 0.5,
    start = performance.now(),
    last = 0,
    ended = false,
    prev = 0,
    nextDrop = 0;
  const move = (v) => {
    // Milliprecision keeps a full 20-second drag inside the 4 KiB WebSocket limit.
    x = Math.round(Math.max(0.08, Math.min(0.92, v)) * 1000) / 1000;
    sled.style.left = x * 100 + "%";
  };
  const steer = (e) => {
    const r = field.getBoundingClientRect();
    move((e.clientX - r.left) / r.width);
  };
  el.onpointerdown = (e) => {
    if (e.target.closest("button")) return;
    el.setPointerCapture(e.pointerId);
    steer(e);
  };
  el.onpointermove = (e) => {
    if (e.buttons) steer(e);
  };
  el.tabIndex = -1;
  el.focus();
  el.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key))
      move(x + (e.key === "ArrowLeft" ? -0.092 : 0.092));
  };
  function animate(ms) {
    if (!el.isConnected || ended) return;
    const elapsed = Math.max(0, ms - start),
      s = elapsed / 1000;
    if (s >= challengeLength) {
      ended = true;
      finish({ trace, seed: round.seed });
      return;
    }
    if (elapsed - last >= 80 && x !== (trace.at(-1)?.[1] ?? 0.5)) {
      last = elapsed;
      trace.push([Math.round(elapsed), x]);
    }
    el.querySelector("time").textContent =
      Math.ceil(challengeLength - s) + " с";
    if (nextDrop < pattern.length && s >= pattern[nextDrop].at) {
      while (nextDrop < pattern.length && s >= pattern[nextDrop].at) nextDrop++;
      const points = score(round.seed, trace, s);
      if (prev !== points) {
        el.querySelector("strong").textContent = points + " очк.";
        vibrate(points > prev ? 12 : 37);
        sled.animate(
          [
            {
              scale: 1.16,
              filter: points > prev ? "brightness(2)" : "sepia(1)",
            },
            { scale: 1 },
          ],
          { duration: 191 },
        );
        prev = points;
      }
    }
    pattern.forEach((d, i) => {
      const f = (s - d.at) / d.flight + 1,
        part = pieces[i];
      part.hidden = f < 0 || f > 1;
      if (!part.hidden) {
        part.style.left = d.x * 100 + "%";
        part.style.top = f * 90 + "%";
        part.style.rotate = Math.sin(s * 5 + i) * 11 + "deg";
      }
    });
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
