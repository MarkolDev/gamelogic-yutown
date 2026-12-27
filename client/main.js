import { mini, account, gate, attachBack } from "./telegram.js";
const local = mini ? null : await import("./local.js");
import {
  phone,
  timeText,
  wardrobe,
  trees,
  journal,
  interior,
  tour,
} from "./handset.js";
import { fitStudio, prepareStudio, studioFrame } from "./studio.js";
import {
  suits,
  interiors,
  capacity,
  stampCount,
  dailyPattern,
} from "./festival.js";
import { arcade, runCatch } from "./arcade.js";
import {
  rank,
  facade,
  styles,
  price,
  milestones,
  collection,
} from "./rules.js";
import {
  planSheet,
  shopSheet,
  heading,
  cottage,
  workshop,
} from "./boutique.js";
import { townMap } from "./map.js";
import { hearth, fireside, eveningUI } from "./evening.js";
import { postcard, shot, sharePicture } from "./postcard.js";
import { view, sparks, vibrate } from "./mobile.js";
import { art } from "./sprites.js";
import { wishPanel, celebrate, sparkleAt, flock } from "./wish.js";
import * as T from "three";
import {
  scene,
  camera,
  renderer,
  render,
  rebuild,
  updateSnow,
  resize,
  blocks,
} from "./world.js";
import { person, group, clear, pi, box, furniture, batch } from "./art.js";
import {
  names,
  aliases,
  plots,
  shops,
  villagers,
  spawn,
  items,
  clothes,
  workers,
  drifts,
  rights,
  costs,
  season,
  width,
  lot,
  fits,
  bounds,
  npcPos,
} from "./rules.js";
const $ = (q) => document.querySelector(q),
  icons = () => lucide.createIcons(),
  ico = (i) => '<i data-lucide="' + i + '"></i>';
const login = $("#login"),
  panel = $("#panel"),
  hud = $("#hud"),
  canvas = $("#game"),
  labels = $("#labels");
let chosen = 1,
  wishing = false;
if (!mini)
  try {
    const saved = Number(localStorage.getItem("yutown:last-profile"));
    if ([1, 2, 3].includes(saved)) chosen = saved;
  } catch {}
import { avatar, hat, sparkle, start } from "./pixels.js";
$(".logo").innerHTML = hat + "Yutown" + sparkle + sparkle;
$(".play").innerHTML = start + "Играть";
if (mini) {
  names.splice(0, names.length, ...aliases);
  const card = $("#profiles");
  card.innerHTML =
    '<div class="tg-namecard">' +
    avatar(account.slot) +
    "<div><strong></strong><small></small></div></div>";
  card.querySelector("strong").textContent =
    account.first || names[account.slot];
  card.querySelector("small").textContent =
    "Город №" + account.room + " · " + names[account.slot];
  icons();
  attachBack();
} else local.profiles(chosen);
function panorama(t, quest = false) {
  const { width: w, height: h, portrait } = view;
  let z = portrait ? 26.3 : 20.25;
  camera.position.set(portrait ? 4.35 : 7.5, 4.81, z);
  camera.lookAt(0, 3.98, 1);
  const angle =
    (2 * Math.atan(((portrait ? 0.32 : 0.63) * h) / w) * 180) / Math.PI;
  camera.fov = portrait
    ? T.MathUtils.clamp(angle, 50, 82)
    : Math.max(48, angle);
  const slide = quest ? -0.228 : portrait ? 0.063 : 0;
  camera.setViewOffset(
    w,
    h,
    portrait || quest ? 0 : -w * 0.172,
    slide * h,
    w,
    h,
  );
  render(t, { zone: 0, x: 0, z: 10 }, false, true);
}
function playCamera() {
  camera.clearViewOffset();
  camera.aspect = view.width / view.height;
  camera.fov =
    view.portrait && !build && !first
      ? T.MathUtils.clamp(
          (2 * Math.atan(0.336 / camera.aspect) * 180) / Math.PI,
          61,
          83,
        )
      : 61;
  camera.updateProjectionMatrix();
}
function sit(active) {
  close();
  byFire = active;
  quiet = false;
  actors.visible = !active;
  labels.innerHTML = "";
  hud.classList.remove("quiet");
  playCamera();
  if (active) {
    if (
      !hearth(house(), pos.f) ||
      !fireside(camera, performance.now() / 1000, house(), pos.f)
    ) {
      sit(false);
      toast("Оставь перед камином немного больше места");
      return;
    }
  }
  canvas.animate([{ opacity: 0.43 }, { opacity: 1 }], { duration: 380 });
  drawHUD();
}
const lighting = () => (pos?.zone ? (state.tints?.[pos.zone - 1] ?? 0) : 0);
function endWish() {
  wishing = false;
  $("#stars").hidden = true;
  actors.visible = true;
  playCamera();
  refresh();
}
function enterWish() {
  if (!me || build || photo) return;
  close();
  wishing = true;
  actors.visible = false;
  labels.innerHTML = "";
  hud.hidden = true;
  if (pos.zone) rebuild(state);
  wishPanel(me.constellation || 0);
  icons();
}
let state,
  me,
  pos,
  ws,
  peers = {},
  offset = 0,
  mode = "",
  build = false,
  closeUp = null,
  ghost,
  first = false,
  day = false,
  weather = true,
  byFire = false,
  quiet = false,
  photo = false,
  greeting = false,
  selfie = false,
  filter = "",
  muted = true,
  ready = false;
const roomYaw = -0.78,
  roomPitch = 0.383,
  streetPitch = 0.117;
let yaw = 0,
  pitch = streetPitch,
  dist = 8.19,
  vy = 0,
  last = 0,
  stepAt = 0,
  swat = 0,
  nextDig = 0,
  fps = 0,
  lastSend = 0,
  invite = 0,
  near,
  selected,
  keys = {},
  joy = [0, 0],
  drag,
  digPointer = null,
  stick = null,
  targetDoor = null,
  toastTimer,
  latest = "",
  context = "",
  soundCtx,
  air,
  settings = { quality: 1, music: 28, effects: 48, ambient: 20, auto: true };
const street = new Audio("/noel.mp3"),
  indoors = new Audio("/night.mp3"),
  crackle = new Audio("/hearth.mp3"),
  bells = new Audio("/sleigh.mp3");
street.loop = indoors.loop = crackle.loop = true;
let nextBell = 0,
  nextCrackle = 0;
for (const track of [indoors, crackle, bells, street]) track.preload = "none";
function chirp() {
  if (!soundCtx || muted || !settings.effects || document.hidden) return;
  const c = soundCtx;
  for (let i = 0; i < 2; i++) {
    const osc = c.createOscillator(),
      gain = c.createGain(),
      t = c.currentTime + i * 0.104;
    osc.frequency.setValueAtTime(1750 + i * 250, t);
    osc.frequency.exponentialRampToValueAtTime(3350, t + 0.03);
    osc.frequency.exponentialRampToValueAtTime(2150 - i * 250, t + 0.088);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.00046 * settings.effects, t + 0.013);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.094);
  }
}

function atmosphere(distance) {
  if (muted || !soundCtx || document.hidden) return;
  const volume = settings.ambient / 100;
  if (distance < 8 && volume > 0) {
    if (crackle.paused && performance.now() > nextCrackle) {
      nextCrackle = performance.now() + 2000;
      crackle.play().catch(() => {});
    }
    crackle.volume = volume * (1 - distance / 8);
  } else if (!crackle.paused) crackle.pause();
  if (!pos.zone && volume > 0 && performance.now() > nextBell) {
    nextBell = performance.now() + 24000 + Math.random() * 24000;
    bells.volume = volume * 0.55;
    bells.play().catch(() => {});
  }
}

const actors = group(scene),
  fly = flock(actors),
  marker = group(scene),
  actorMap = new Map();
function sound() {
  if (!soundCtx) {
    soundCtx = new AudioContext();
    const noise = soundCtx.createBuffer(
      1,
      soundCtx.sampleRate * 3,
      soundCtx.sampleRate,
    );
    let a = noise.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    const src = soundCtx.createBufferSource(),
      low = soundCtx.createBiquadFilter();
    src.buffer = noise;
    src.loop = true;
    low.frequency.value = 310;
    air = soundCtx.createGain();
    src.connect(low).connect(air).connect(soundCtx.destination);
    src.start();
  }
  nextCrackle = 0;
  if (!document.hidden) soundCtx.resume().catch(() => {});
  if (document.hidden) return;
  const music = pos?.zone ? indoors : street;
  music.volume = muted ? 0 : settings.music * 0.008;
  if (pos?.zone) {
    street.pause();
    bells.pause();
  } else {
    indoors.pause();
    crackle.pause();
  }
  if (muted) {
    bells.pause();
    crackle.pause();
  } else if (!nextBell) nextBell = performance.now() + 10500;
  bells.volume = settings.ambient * 0.0055;
  if (!crackle.paused) crackle.volume = settings.ambient * 0.005;

  air.gain.value = muted || pos?.zone ? 0 : settings.ambient * 0.00086;
  if (muted || !settings.music) music.pause();
  else music.play().catch(() => {});
  $('.corner [data-act="sound"]').innerHTML = ico(
    muted ? "volume-x" : "volume-2",
  );
  icons();
}
function step(dig = false) {
  if (muted || !soundCtx || document.hidden) return;
  const c = soundCtx,
    n = c.createBufferSource(),
    gain = c.createGain(),
    low = c.createBiquadFilter();
  n.buffer = c.createBuffer(
    1,
    Math.floor(c.sampleRate * (dig ? 0.39 : 0.18)),
    c.sampleRate,
  );
  let a = n.buffer.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  low.frequency.value = pos.zone ? 330 : dig ? 1800 : 950;
  gain.gain.value = settings.effects * 0.005;
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    c.currentTime + (dig ? 0.39 : 0.18),
  );
  n.connect(low).connect(gain).connect(c.destination);
  n.start();
}
function toast(text) {
  $("#toast").textContent = text;
  $("#toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").hidden = true), 2750);
}
const now = () => Date.now() + offset;
let lastPosition = "",
  reconnectTimer;
function syncPosition() {
  if (!pos || !ready || ws?.readyState !== WebSocket.OPEN) return;
  const packet = JSON.stringify({ type: "pos", pos });
  if (lastPosition === packet) return;
  ws.send(packet);
  lastPosition = packet;
}
function send(type, data = {}) {
  if (ws?.readyState !== WebSocket.OPEN || (type !== "login" && !ready)) {
    toast("Ожидание соединения");
    return;
  }
  if (type !== "login") syncPosition();
  ws.send(JSON.stringify({ type, token: crypto.randomUUID(), ...data }));
}
function connect() {
  clearTimeout(reconnectTimer);
  if (document.hidden) return;
  lastPosition = "";
  let socket = (ws = new WebSocket(
    (location.protocol === "https:" ? "wss://" : "ws://") +
      location.host +
      "/play",
  ));
  ws.onopen = () =>
    send("login", mini ? { ticket: account.ticket } : { id: chosen });
  ws.onclose = (e) => {
    if (ws !== socket) return;
    ready = false;
    releaseControls();
    if (mini && [4001, 4003, 1008].includes(e.code)) {
      ws = null;
      gate(
        e.code === 4001
          ? "Игра открыта на другом устройстве."
          : "Запусти игру заново из Telegram.",
      );
      return;
    }
    if (e.code === 4001) {
      location.reload();
      return;
    }
    toast("Переподключение…");
    if (!document.hidden) reconnectTimer = setTimeout(connect, 1200);
  };
  ws.onmessage = (e) => {
    if (ws !== socket) return;
    let m = JSON.parse(e.data);
    if (m.error || m.info) {
      autoNext = false;
      if (m.error && mode === "run") show("arcade");
      return toast(m.error || m.info);
    }
    if (m.invite) {
      invite = m.invite;
      toast(names[invite] + " приглашает в гости • Друзья");
      if (mode === "friends") show(mode);
    }
    if (m.peers) {
      const membershipChanged =
        Object.keys(m.peers).join() !== Object.keys(peers).join();
      peers = m.peers;
      if (membershipChanged && mode === "phone" && $(".bigtime span"))
        $(".bigtime span").textContent =
          "Yutown · В сети " + Object.keys(peers).length;
      if (membershipChanged && (mode === "map" || mode === "friends"))
        show(mode);
      return;
    }
    if (!m.state) return;
    let prev = state;
    state = m.state;
    me = state.me;
    offset = state.now - Date.now();
    if (m.login) {
      close();
      ready = true;
      if (wishing) endWish();
      if (byFire) sit(false);
      if (!mini)
        try {
          localStorage.setItem("yutown:last-profile", String(me.id));
        } catch {}
      login.hidden = true;
      hud.hidden = false;
      playCamera();
      settings = me.settings;
      if (!pos) {
        pos = { ...me.pos, y: 0, dig: false, walk: false };
        if (pos.zone) {
          yaw = pos.f ? 0 : roomYaw;
          pitch = roomPitch;
        }
      }
      if (startSettings) {
        settings = { ...settings, ...startSettings };
        send("settings", { values: settings });
        startSettings = null;
      }
      resize(settings.quality);
      sound();
      refresh();
    } else {
      if (prev.me.constellation !== me.constellation && wishing) {
        wishPanel(me.constellation);
        icons();
        if (me.constellation === 31) {
          celebrate();
          chirp();
        }
      }
      if (!prev.me.route?.pattern && me.route?.pattern) {
        celebrate();
        chirp();
        toast("Узор дня собран · +85 монет");
      } else if (prev.me.outfit.suit !== me.outfit.suit && me.outfit.suit) {
        toast("Образ надет · " + suits[me.outfit.suit][0]);
        sparks(view.width / 2, view.height * 0.34);
        chirp();
      } else if ((prev.me.days || 0) !== (me.days || 0)) {
        chirp();
        toast("Новая марка · +90 монет");
        sparks(view.width / 2, view.height * 0.35, 36);
      } else if (rank(prev.homes[me.id]) !== rank(state.homes[me.id])) {
        const r = rank(state.homes[me.id]);
        vibrate(36);
        toast(styles[r - 1].title + " · уровень " + r);
        sparks(view.width / 2, view.height * 0.27, 38);
        chirp();
      } else if (prev.me.cash !== me.cash)
        toast(
          (me.cash > prev.me.cash ? "+" : "") +
            (me.cash - prev.me.cash) +
            " монет",
        );
      if (
        Object.keys(state.town.pine || {}).length >= 6 &&
        Object.keys(prev.town.pine || {}).length < 6
      ) {
        celebrate();
        chirp();
        toast("На площади зажглись огни!");
      }
      if (me.done !== prev.me.done && me.done === 2)
        toast("Задание дня выполнено • Откройте задания");
      settings = me.settings;
      if (wishing) return;
      if (
        mode === "tree" &&
        autoNext &&
        trinkets()[slot]?.id === me.id &&
        trinkets()[slot]?.kind === toy
      ) {
        vibrate(24);
        chirp();
        const r = $(".hook.chosen")?.getBoundingClientRect();
        if (r) sparks(r.x + r.width / 2, r.y + r.height / 2, 18);
      }
      if (
        JSON.stringify([prev.homes, prev.town.stars, prev.town.pine]) !==
        JSON.stringify([state.homes, state.town.stars, state.town.pine])
      )
        refresh();
      else {
        if (
          !pos.zone &&
          JSON.stringify(prev.town.snow) !== JSON.stringify(state.town.snow)
        )
          updateSnow(state);
        drawHUD();
      }
      if (
        mode === "arcade" &&
        me.round &&
        me.round.seed !== prev.me.round?.seed
      )
        show("run");
      else if (mode === "run" && !me.round) show("arcade");
      else if (mode && !["settings", "gallery", "run"].includes(mode))
        show(mode);
    }
  };
}
function refresh() {
  if (
    pos.zone &&
    (pos.f > house().floor || Math.abs(pos.x) > width(house()) - 0.36)
  ) {
    pos.f = 0;
    pos.x = 0;
    pos.z = 2.2;
  }
  playCamera();
  rebuild(state, pos.zone, pos.f, build);
  drawHUD();
}
function travel(where) {
  canvas.animate([{ opacity: 0.14 }, { opacity: 1 }], { duration: 420 });
  close();
  cancelBuild();
  first = false;
  photo = false;
  selfie = false;
  canvas.style.filter = "";
  yaw = where.zone && !where.f ? roomYaw : 0;
  pitch = where.zone ? roomPitch : streetPitch;
  vy = 0;
  pos = { ...spawn(1), ...where };
  refresh();
  sound();
  syncPosition();
}
function visit(i) {
  travel({ x: plots[i][0], z: plots[i][1] + 9.6 });
}
function houseId() {
  return (
    pos.zone ||
    [1, 2, 3].find(
      (i) => Math.abs(pos.x - plots[i][0]) < 11 && Math.abs(pos.z) < 12,
    )
  );
}
const house = () => state.homes[houseId()];
function interact() {
  if (!near || mode || build || photo) return;
  const { act, v } = near;
  if (act === "enter") travel({ zone: v, x: 0, z: 2.16 });
  if (act === "exit") travel({ x: plots[pos.zone][0], z: 6.25, a: pi });
  if (act === "stairs")
    travel({ zone: pos.zone, f: 1 - pos.f, x: -3, z: pos.f ? 2.78 : -2.42 });
  if (act === "dig") {
    if (performance.now() < nextDig) return;
    const [plot, index] = v,
      [x, z] = drifts[index];
    pos.a = Math.atan2(pos.x - plots[plot][0] - x, pos.z - plots[plot][1] - z);
    vibrate(19);
    swat = performance.now() + 510;
    nextDig = swat + 90;
    step(true);
    send("dig", { plot, index });
  }
  if (act === "talk") {
    selected = v;
    send("talk", { plot: v });
    show("npc");
  }
  if (act === "tree") action("tree", v || "mine");
  if (act === "show") show(v);
}
function proximity() {
  near = null;
  function check(x, z, r, label, act, v) {
    let d = Math.hypot(pos.x - x, pos.z - z);
    if (d < r && (!near || near.d > d)) near = { d, label, act, v };
  }
  if (pos.zone) {
    check(0, 3.8, 1.9, "Выйти", "exit");
    if (house().floor)
      check(-3, pos.f ? -2.45 : 2.45, 1.8, pos.f ? "Вниз" : "Наверх", "stairs");
    for (let o of house().objects.filter((o) => o.f === pos.f)) {
      if (["wardrobe", "mirror"].includes(o.kind))
        check(o.x, o.z, 2, "Гардероб", "show", "wardrobe");
      if (o.kind === "tree" && me.id === pos.zone)
        check(o.x, o.z, 1.9, "Украсить ель", "tree");
    }
  } else {
    for (let i = 1; i <= 6; i++) {
      let [x, z] = plots[i];
      if (i <= 3) check(x, z + 4.3, 2.95, "Войти • " + names[i], "enter", i);
      else
        check(
          ...npcPos(i, now()),
          3,
          "Поговорить • " + villagers[i],
          "talk",
          i,
        );
      drifts.forEach(([a, b], j) => {
        const s = state.town.snow[i + "-" + j],
          n = s && now() - s.time < 180000 ? s.n : 0;
        if (n < 3)
          check(x + a, z + b, 2.85, "Убрать снег " + n + "/3", "dig", [i, j]);
      });
    }
    for (let [x, z, title, app] of shops)
      check(x, z + 4.6, 3, title, "show", app === "clothes" ? "wardrobe" : app);
    check(...season.city, 4.55, "Общая ёлка", "tree", "city");
    check(-5, 30.1, 2.38, "Ларёк игрушек", "tree", "city");
    const [tx, tz] = plots[me.id];
    // The drift beside the fir needs a continuous hold. The fir also has its own HUD button.
    if (near?.act !== "dig" && digPointer === null && !keys.KeyE)
      check(tx + 6, tz + 6, 3, "Моя ёлка", "tree", "mine");
  }
  const id = near?.label || "";
  if (id !== latest) {
    latest = id;
    const label = view.compact
      ? near?.act === "dig"
        ? id + " · держи"
        : id
      : "E  ·  " + id;
    $(".hint").innerHTML = id ? btn("interact", label, "", "gold") : "";
  }
}
function move(dt, ms) {
  let vx = +!!keys.KeyD - !!keys.KeyA + joy[0],
    vz = +!!keys.KeyS - !!keys.KeyW + joy[1],
    l = Math.hypot(vx, vz);
  if (targetDoor) {
    const [tx, tz] = plots[targetDoor],
      dx = tx - pos.x,
      dz = tz + 4.3 - pos.z;
    if (l > 0.03 || ms > doorUntil) targetDoor = null;
    else if (Math.hypot(dx, dz) < 2.78) {
      const id = targetDoor;
      targetDoor = null;
      return travel({ zone: id, x: 0, z: 2.16 });
    } else {
      vx = dx * Math.cos(yaw) - dz * Math.sin(yaw);
      vz = dx * Math.sin(yaw) + dz * Math.cos(yaw);
      l = Math.hypot(vx, vz);
    }
  }
  let running =
    targetDoor ||
    keys.ShiftLeft ||
    keys.ShiftRight ||
    Math.hypot(...joy) > 0.87;
  let speed = ((running ? 6 : 3.34) * dt) / Math.max(1, l);
  let dx = (vx * Math.cos(yaw) + vz * Math.sin(yaw)) * speed,
    dz = (-vx * Math.sin(yaw) + vz * Math.cos(yaw)) * speed;
  let h = house();
  function legal(x, z) {
    if (
      pos.zone
        ? Math.abs(x) > width(h) - 0.39 || Math.abs(z) > 3.52
        : Math.abs(x) > 40 || z > 38 || z < -40
    )
      return false;
    return !blocks.some(
      (b) =>
        Math.abs(b.x - x) < b.w / 2 + 0.28 &&
        Math.abs(b.z - z) < b.d / 2 + 0.28 &&
        pos.y < b.height,
    );
  }
  if (l > 0.03) {
    pos.a = Math.atan2(-dx, -dz);
    if (legal(pos.x + dx, pos.z)) pos.x += dx;
    if (legal(pos.x, pos.z + dz)) pos.z += dz;
    if (ms > stepAt && pos.y <= 0.01) {
      step();
      stepAt = ms + (running ? 260 : 410);
    }
  }
  if (first) pos.a = yaw;
  pos.walk = l > 0.03;
  pos.dig = ms < swat;
  if (keys.Space && pos.y === 0) vy = 5.5;
  vy -= dt * 16;
  pos.y = Math.max(0, pos.y + vy * dt);
  if (pos.zone) pos.y = Math.min(0.91, pos.y);
  if (!pos.y) vy = 0;
  proximity();
  if ((keys.KeyE || digPointer !== null) && near?.act === "dig") interact();
}
function character(key, p, look, id, t, label) {
  if (p.zone !== pos.zone || p.f !== pos.f) return;
  const indoor = !!p.zone && settings.auto,
    sig = JSON.stringify([look, indoor, id]);
  let actor = actorMap.get(key);
  if (actor?.sig !== sig) {
    if (actor) {
      clear(actor);
      actors.remove(actor);
    }
    actor = person(actors, look, indoor, id);
    actor.sig = sig;
    actorMap.set(key, actor);
  }
  actor.visible = true;
  let steps = 0;
  if (!p.zone)
    for (let [x, z] of plots.slice(1))
      if (Math.abs(p.x - x) < 1.53 && p.z - z < 5.68 && p.z - z > 4)
        steps = 0.18 + Math.floor((5.68 - (p.z - z)) / 0.46) * 0.265;
  actor.position.set(p.x, p.y + steps, p.z);
  actor.rotation.y = p.a + pi;
  actor.animate(t, p.walk ? 0.67 : 0, p.dig);
  if (label) tag(label, p.x, 2.62 + p.y, p.z);
  return actor;
}
function tag(label, x, y, z) {
  if (Math.hypot(x - pos.x, z - pos.z) > 14) return;
  const v = new T.Vector3(x, y, z).project(camera);
  if (
    v.z < 1 &&
    v.z > 0 &&
    Math.abs(v.x) < 1 &&
    Math.abs(v.y) < 1 &&
    !photo &&
    !build &&
    !mode
  )
    context +=
      '<span style="left:' +
      (1 + v.x) * 50 +
      "%;top:" +
      (1 - v.y) * 50 +
      '%">' +
      label +
      "</span>";
}
function people(t) {
  context = "";
  for (let a of actorMap.values()) a.visible = false;
  let player = character("me", pos, me.outfit, me.id, t);
  player.visible = !build && dist > (selfie ? 1.27 : 2.08);
  for (let [id, p] of Object.entries(peers))
    if (+id !== me.id)
      character(id, p, state.outfits[id - 1], +id, t, names[id]);
  for (let id = 1; id <= 3; id++) {
    const mine = id === me.id,
      p = mine ? pos : peers[id];
    fly(
      id,
      t,
      p,
      !!(
        state.birds?.[id - 1] &&
        p &&
        p.zone === pos.zone &&
        p.f === pos.f &&
        !build &&
        (!mine || player.visible)
      ),
      mine ? yaw : undefined,
    );
  }
  if (!pos.zone) {
    for (let i = 4; i <= 6; i++) {
      let [x, z] = npcPos(i, now()),
        a = Math.cos(now() / 3500 + i) > 0 ? -pi / 2 : pi / 2;
      character(
        "npc" + i,
        { ...spawn(1), x, z, a, walk: true },
        { coat: ["blue", "purple", "red"][i - 4] },
        i - 3,
        t,
        villagers[i] + "  •  " + (me.quests[i] === "ready" ? "✓" : "…"),
      );
    }
    for (let [x, z, label] of shops) tag(label, x, 4.2, z + 4.9);
    tag("Ларёк игрушек", -5, 3.54, 29);
    for (let i = 1; i <= 3; i++) {
      let [x, z] = plots[i],
        j = state.homes[i].job;
      if (i !== me.id) tag(names[i], x, 4.29, z + 5.65);
      if (j)
        character(
          "job" + i,
          { ...spawn(1), x: x + 2 * Math.sin(t), z: z + 6, dig: true },
          { coat: "home" },
          1,
          t,
          workers[j.kind][0],
        );
    }
  }
  if (context !== labels.innerHTML) labels.innerHTML = context;
}
function follow(dt) {
  if (build) {
    const [x, z] = pos.zone ? [0, 0] : plots[houseId()];
    if (!pos.zone && ghost && closeUp) {
      const d = Math.max(5, 3.8 / camera.aspect);
      camera.position.set(x + closeUp.x, d * 0.64, z + closeUp.z + d * 0.77);
      camera.lookAt(x + closeUp.x, 0.45, z + closeUp.z);
      return;
    }
    camera.position.set(
      x,
      pos.zone
        ? Math.max(10, (1.85 * width(house())) / camera.aspect)
        : Math.max(21, 19 / camera.aspect),
      z + (pos.zone ? 2 : 6),
    );
    camera.lookAt(x, 0, z + (pos.zone ? 0 : 2));
    return;
  }
  const portrait = view.portrait && !first && !selfie;
  let a = selfie ? pos.a + pi : yaw,
    focus = new T.Vector3(
      pos.x,
      (pos.zone && !first && !selfie
        ? 1.19
        : first || selfie
          ? 1.53
          : portrait
            ? 2.59
            : 2.08) + pos.y,
      pos.z,
    ),
    dir = new T.Vector3(
      Math.sin(a) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(a) * Math.cos(pitch),
    );
  if (portrait && !pos.zone) {
    // Offset the camera so the player does not obscure the door or the wreath.
    dir.x += 0.246 * Math.cos(a);
    dir.z -= 0.246 * Math.sin(a);
  }
  let target = first
    ? 0.03
    : selfie
      ? 2.48
      : pos.zone
        ? portrait
          ? 5.15
          : 4.89
        : portrait
          ? photo
            ? 14.55
            : 12.45
          : 8.19;
  if (pos.zone && selfie) target = 1.84;
  for (let d = 0.12; d < target; d += 0.12) {
    let x = focus.x + dir.x * d,
      z = focus.z + dir.z * d,
      y = focus.y + dir.y * d;
    if (
      y < 0.19 ||
      (pos.zone &&
        (Math.abs(x) > width(house()) - 0.27 ||
          z < -3.66 ||
          (first && y > 3.18))) ||
      blocks.some(
        (b) =>
          b.height >= 1.6 &&
          Math.abs(b.x - x) < b.w / 2 + 0.2 &&
          Math.abs(b.z - z) < b.d / 2 + 0.2 &&
          y < b.height + 0.2,
      )
    ) {
      target = Math.max(0.026, d - 0.14);
      break;
    }
  }
  dist =
    target < dist && !first
      ? target
      : dist + (target - dist) * (1 - Math.exp(-11 * dt));
  camera.position.copy(focus).addScaledVector(dir, dist);
  if (portrait && pos.zone) camera.position.y -= 0.14;
  if (pos.zone && !selfie && !first && dist > 2.08) {
    const shift =
      Math.min(1.29, dist * 0.26) * Math.min(camera.aspect * 1.58, 1);
    focus.x -= shift * Math.cos(a);
    focus.z += shift * Math.sin(a);
  }
  if (portrait && !pos.zone) {
    const shift = dist * 0.087;
    focus.x += shift * Math.cos(a);
    focus.z -= shift * Math.sin(a);
  }
  camera.lookAt(focus);
}
function frame(ms) {
  requestAnimationFrame(frame);
  if (
    view.compact &&
    ms - last < (me && !wishing && !byFire && settings.quality > 0 ? 15 : 32)
  )
    return;
  let dt = Math.min(0.1, (ms - last) / 1000),
    t = ms / 1000;
  fps = fps * 0.94 + 60 / Math.max(ms - last, 1);
  last = ms;
  if (document.hidden) return;
  if (wishing) {
    panorama(t, true);
    return;
  }
  if (byFire) {
    if (!fireside(camera, t, house(), pos.f)) {
      sit(false);
      return;
    }
    render(t, pos, day, weather, lighting());
    atmosphere(0.9);
    return;
  }
  if (!me) {
    if (!mode) panorama(t);
    return;
  }
  if (studioMode(mode)) {
    if (ms - lastShowFrame >= 32) {
      lastShowFrame = ms;
      studioFrame(t, renderer);
    }
    return;
  }
  if (showroom) {
    if (ms - lastShowFrame >= 48) {
      lastShowFrame = ms;
      viewHouse(t);
    }
    return;
  }
  if (mode) return;
  if (ready && !mode && !build && !photo) move(dt, ms);
  else {
    pos.walk = false;
    pos.dig = false;
  }
  if (ready && ms - lastSend > 72) {
    syncPosition();
    lastSend = ms;
  }
  follow(dt);
  people(t);
  const d = render(t, pos, day, weather, lighting());
  atmosphere(d);
}
requestAnimationFrame(frame);
const btn = (a, label, v = "", cl = "") =>
  `<button data-act="${a}" data-val="${v}" class="${cl}">${label}</button>`;
const row = (...values) => '<div class="row">' + values.join("") + "</div>";
const caught = () =>
  ((me.constellation || 0).toString(2).match(/1/g) || []).length;
const cash = (n) => n + " ❖";
let startSettings;
const apps = {
  tree: ["tree-pine", "Ёлки"],
  design: ["paint-roller", "Дизайн"],
  tour: ["heart", "В гости"],
  arcade: ["gift", "Лови подарки"],
  journal: ["mail", "Зимняя почта"],
  shop: ["armchair", "Декор"],
  estate: ["house", "Дом"],
  clothes: ["shopping-bag", "Одежда"],
  friends: ["users", "Друзья"],
  map: ["map-pin", "Карта"],
  bank: ["wallet", "Банк"],
  tasks: ["list-checks", "Задания"],
  wardrobe: ["shirt", "Гардероб"],
  camera: ["camera", "Камера"],
  gallery: ["images", "Галерея"],
  craft: ["gift", "Мастерская"],
  jobs: ["hammer", "Помощники"],
  settings: ["settings", "Настройки"],
};
function drawHUD() {
  latest = "";
  labels.innerHTML = "";
  hud.hidden = false;
  hud.dataset.mode = photo ? "photo" : build ? "build" : "walk";
  const top =
    '<div class="top"><div class="pill">' +
    (view.compact ? avatar(me.id) : ico(pos.zone ? "house" : "snowflake")) +
    (pos.zone ? names[pos.zone] + " · " + (pos.f + 1) + " эт." : "Yutown") +
    "</div>" +
    btn("bank", art.coin + " " + me.cash) +
    "</div>";
  if (byFire) {
    hud.dataset.mode = "fire";
    hud.innerHTML = eveningUI(lighting(), pos.zone === me.id, muted, ico, btn);
    $('[data-act="endFire"]').setAttribute("aria-label", "Встать");
    $('#hud [data-act="sound"]').setAttribute(
      "aria-label",
      muted ? "Включить звук" : "Выключить звук",
    );
    icons();
    return;
  }
  if (photo) {
    hud.innerHTML =
      '<div class="photo-tools">' +
      btn(
        "greeting",
        art.gift + "Открытка",
        "",
        "icon-label " + (greeting ? "gold" : ""),
      ) +
      btn("leavePhoto", ico("x"), "", "icon") +
      "</div>" +
      '<div class="actionbar">' +
      btn("self", selfie ? "Обзор" : "Селфи") +
      btn(
        "filter",
        filter === "sepia(.7)" ? "Тепло" : filter ? "Ч/б" : "Фильтр",
      ) +
      btn("shoot", ico("camera") + " Снять", "", "gold") +
      "</div>";
    if (greeting) {
      const frame = postcard(view.width, view.height);
      frame.id = "trim";
      hud.prepend(frame);
    }
  } else if (build) {
    hud.innerHTML =
      top +
      '<div class="corner">' +
      btn("done", ico("check") + " Готово", "", "gold") +
      '</div><div class="actionbar">' +
      (ghost
        ? btn("cancel", view.compact ? ico("x") : "Отмена") +
          btn("rotate", ico("rotate-cw") + (view.compact ? "" : " R")) +
          (ghost.id ? btn("remove", "На склад") : "") +
          btn(
            "apply",
            ghost.id
              ? "Перенести"
              : house().stock[ghost.kind]
                ? "Установить"
                : cash(price(house(), ghost.kind)) + " · Купить",
            "",
            "gold",
          )
        : btn("shop", ico("armchair") + " Каталог") +
          btn("plan", "Дом") +
          btn("undo", ico("undo-2")) +
          btn("redo", ico("redo-2")) +
          btn("history", ico("history"))) +
      "</div>";
  } else {
    hud.innerHTML =
      top +
      '<div class="corner">' +
      btn("view", ico(first ? "person-standing" : "eye"), "", "icon") +
      btn("menu", ico("menu"), "", "icon") +
      "</div>" +
      (me.constellation === 31
        ? ""
        : '<div class="quest-pin">' +
          btn(
            "wish",
            art.bird +
              "<span>Звёздные крылья</span>" +
              art.star +
              caught() +
              "/5",
          ) +
          "</div>") +
      '<div class="dock">' +
      [
        ["phone", "smartphone", "Телефон"],
        ["build", "hammer", "Строить"],
        ...(view.compact ? [["camera", "camera", "Фото"]] : []),
        ["tasks", "scroll-text", "Задания"],
        ["map", "map", "Карта"],
      ]
        .map(([a, i, l]) => btn(a, (art[a] || ico(i)) + l))
        .join("") +
      '</div><div class="hint"></div><div id="joy"><b></b></div><div class="touch">' +
      btn("jump", ico("arrow-big-up"), "", "icon") +
      "</div>";
  }
  if (!build && !photo && !pos.zone) {
    const fir = document.createElement("div");
    fir.className = "fir-pin";
    fir.innerHTML = btn("tree", art.tree + "Ёлки", "mine");
    hud.append(fir);
  }
  if (!build && !photo && !pos.zone) {
    const pin = document.createElement("div");
    pin.className = "fire-pin estate-pin";
    pin.innerHTML = btn(
      "estate",
      cottage + "Дом · " + rank(state.homes[me.id]),
    );
    hud.append(pin);
  }
  if (!build && !photo && pos.zone && hearth(house(), pos.f)) {
    const pin = document.createElement("div");
    pin.className = "fire-pin";
    pin.innerHTML = btn("rest", art.flame + "У огня");
    hud.append(pin);
  }
  if (
    build &&
    ghost &&
    !ghost.id &&
    ["Зимний декор", "Растения"].includes(items[ghost.kind][1])
  ) {
    const place = document.createElement("div");
    place.className = "fire-pin switch-place";
    place.innerHTML = btn(
      "changePlace",
      ico("arrow-left-right") + (pos.zone ? "Во двор" : "В дом"),
    );
    hud.append(place);
  }
  if (build && ghost && !pos.zone) {
    const pin = document.createElement("div");
    pin.className = "fire-pin zoom-pin";
    pin.innerHTML = btn(
      "zoomPiece",
      ico(closeUp ? "zoom-out" : "zoom-in") +
        (closeUp ? "Весь двор" : "Приблизить"),
    );
    hud.append(pin);
  }
  if (build && view.compact) {
    const detail = document.createElement("div");
    detail.className = "edit-tools";
    detail.innerHTML = ghost
      ? '<div class="piece"><strong>' +
        items[ghost.kind][0] +
        '</strong><span></span></div><div class="stepper">' +
        [
          ["x-1", "left", "Влево"],
          ["z-1", "up", "Вверх"],
          ["z1", "down", "Вниз"],
          ["x1", "right", "Вправо"],
        ]
          .map(
            ([v, d, title]) =>
              '<button data-act="nudge" data-val="' +
              v +
              '" aria-label="' +
              title +
              ' на 25 см">' +
              ico("arrow-" + d) +
              "</button>",
          )
          .join("") +
        "</div>"
      : '<div class="piece"><strong>' +
        (pos.zone ? "Комната" : "Двор") +
        "</strong><span>Коснись предмета, чтобы передвинуть</span></div>";
    hud.append(detail);
    placementStatus();
  }
  const captions = {
    leavePhoto: "Закрыть камеру",
    view: "Сменить вид",
    menu: "Меню",
    jump: "Прыжок",
    undo: "Отменить",
    redo: "Повторить",
    history: "История",
    cancel: "Отмена",
    rotate: "Повернуть",
  };
  for (const b of hud.querySelectorAll("button"))
    if (captions[b.dataset.act])
      b.setAttribute("aria-label", captions[b.dataset.act]);
  icons();
}
let shopTab = 0,
  homeTab = 0,
  looking = 1,
  showroom = false,
  lastShowFrame = 0;
let suit = "fox",
  mineOnly = 0,
  city = false,
  toy = "ruby",
  slot = 0,
  theme = 0,
  tourId = 1,
  tourInside = false;
const studioMode = (m) => m === "wardrobe" || m === "tree";
const houseMode = (m) => ["plan", "shop", "tour", "design"].includes(m);
const trinkets = () =>
  (city ? state.town.pine : state.homes[me.id].trinkets) || {};
function emptySlot() {
  const slots = trinkets(),
    mine = Object.keys(slots).filter((i) => slots[i].id === me.id);
  if (!city || mine.length < 4)
    for (let i = 0; i < capacity; i++) if (!slots[i]) return i;
  return +mine[0] || 0;
}
const selectedHouse = () =>
  mode === "tour"
    ? state.homes[tourId]
    : mode === "design"
      ? state.homes[me.id]
      : house() || state.homes[me.id];
setInterval(() => {
  if (mode === "phone")
    for (const el of panel.querySelectorAll("time")) el.innerText = timeText();
}, 5000);

function shopInterior() {
  return (
    mode === "design" ||
    (mode === "tour" && tourInside) ||
    (mode === "shop" && (shopTab === 1 || (shopTab !== 2 && !!pos.zone)))
  );
}
function viewHouse(t, poster = false) {
  const h = selectedHouse(),
    [x, z] = plots[h.id],
    sheet = $(".sheet");
  if (!sheet) return;
  const w = view.width,
    height = view.height;
  const side = !poster && sheet.offsetLeft > w * 0.38;
  const safeTop = poster
    ? 0
    : parseFloat(getComputedStyle(panel).paddingTop) || 0;
  const available = Math.max(
    100,
    (poster || side ? height : sheet.offsetTop) - safeTop,
  );
  const room = shopInterior();
  const span = room
    ? Math.max(
        4.5,
        (6.7 * available) / Math.max(120, side ? sheet.offsetLeft : w),
      )
    : Math.max(
        12.05 + 3 * h.floor + (width(h) - 4) * 0.26,
        ((width(h) * 2 + 5) * available) /
          Math.max(120, side ? sheet.offsetLeft : w),
      );
  camera.fov =
    (2 * Math.atan((span * height) / ((room ? 13.5 : 40) * available)) * 180) /
    pi;
  camera.position.set(x + 3.45, 5.88 + h.floor * 1.6, z + 24);
  camera.lookAt(x, 4.76 + 1.6 * h.floor + 0.12 * (width(h) - 4), z + 4);
  if (room) {
    camera.position.set(-1.6, 3.04, 3.95);
    camera.lookAt(0.53, 1.43, -2.62);
  }
  camera.setViewOffset(
    w,
    height,
    side ? (w - sheet.offsetLeft) / 2 : 0,
    (height - available) / 2 - safeTop,
    w,
    height,
  );
  if (room)
    render(
      t,
      { zone: h.id, x: 0, z: 1 },
      false,
      false,
      mode === "design" ? interiors[theme][7] : state.tints[h.id - 1],
    );
  else render(t, { zone: 0, x, z: z + 10, showcase: true }, false, weather);
}
function displayHouse() {
  const h = selectedHouse();
  const sample = mode === "plan" && homeTab === 0 ? looking : facade(h);
  const world = {
    ...state,
    homes: {
      ...state.homes,
      [h.id]: {
        ...h,
        facade: sample,
        ...(mode === "design" ? { wall: 0, wood: 0, theme } : {}),
      },
    },
  };
  showroom = true;
  document.documentElement.setAttribute("data-showroom", "");
  actors.visible = marker.visible = false;
  if (shopInterior())
    rebuild(world, h.id, mode === "shop" && pos.zone ? pos.f : 0, false);
  else rebuild(world);
  viewHouse(performance.now() / 1000);
}
function leaveHouseView() {
  if (!showroom) return;
  showroom = false;
  document.documentElement.removeAttribute("data-showroom");
  actors.visible = marker.visible = true;
  playCamera();
  rebuild(state, pos.zone, pos.f, build);
  follow(0);
  render(performance.now() / 1000, pos, day, weather, lighting());
}
function close() {
  document.documentElement.removeAttribute("data-studio");
  leaveHouseView();
  mode = "";
  panel.hidden = true;
  panel.innerHTML = "";
  releaseControls();
}
const grid = (content, cls = "grid") =>
  '<div class="' + cls + '">' + content + "</div>";
const list = (dict, fn) =>
  Object.entries(dict)
    .map(([k, v]) => fn(k, v))
    .join("");
const appBtn = (a) => btn(a, (art[a] || ico(apps[a][0])) + apps[a][1]);
function show(m) {
  releaseControls();
  const same = mode === m;
  const choicesTop = same ? $(".choices")?.scrollTop || 0 : 0;
  const scrollList = same ? $(".suitlist")?.scrollTop || 0 : 0,
    scrollChoices = same ? $(".choices")?.scrollLeft || 0 : 0;
  document.documentElement.toggleAttribute(
    "data-studio",
    studioMode(m) || m === "run",
  );
  if (!houseMode(m)) leaveHouseView();
  if (
    m === "tour" &&
    (!same || (!state.town.tour?.[tourId] && tourId !== me.id))
  ) {
    tourId = me.id;
    tourInside = false;
  }
  if (!same && m === "design") theme = state.homes[me.id].theme || 0;
  if (!same && m === "wardrobe") {
    suit = me.outfit.suit || "fox";
    mineOnly = 0;
  }
  if (
    same &&
    m === "tree" &&
    trinkets()[slot]?.kind === toy &&
    trinkets()[slot]?.id === me.id &&
    autoNext
  ) {
    slot = emptySlot();
    autoNext = false;
  }

  if (!same && m === "shop") shopTab = 0;
  if (!same && m === "plan") {
    homeTab = 0;
    looking = Math.min(styles.length, rank(selectedHouse()) + 1);
  }
  let scroll = same ? $(".sheet")?.scrollTop || 0 : 0;
  mode = m;
  let h = pos && house(),
    mine = me && state.homes[me.id],
    s = "",
    title = apps[m]?.[1],
    back = me && apps[m] && !build;
  switch (m) {
    case "menu":
      title = "Yutown 1.0";
      s =
        grid(["friends", "settings", "camera"].map(appBtn).join(""), "apps") +
        (view.compact
          ? "<h3>Как играть</h3><p>Слева двигай джойстик, справа веди пальцем для обзора. Для бега отклони джойстик до края. На дорожке коснись двери, чтобы зайти. У сугроба удерживай кнопку уборки.</p>"
          : "<h3>Управление</h3><p>WASD — движение · Shift — бег · Пробел — прыжок · Мышь с зажатой кнопкой — обзор · V — камера · E — действие · B — строительство · P — телефон · Esc — меню.</p><p>На телефоне двигайте джойстик и ведите пальцем по миру. Подойдите к двери или к сугробу, чтобы увидеть действие.</p>") +
        row(
          ...(local?.extra(btn) || []),
          btn("close", "Продолжить", "", "gold"),
        );
      break;
    case "phone":
      s = phone(state, peers);
      break;
    case "journal":
      s = journal(me);
      break;
    case "arcade":
      s = arcade(me);
      break;
    case "run":
      s = '<div class="gamecatch"></div>';
      break;
    case "tree":
      s = trees(state, city, toy, slot);
      break;
    case "tour":
      title = "Выставка домов";
      s = tour(state, tourId, tourInside);
      break;
    case "design":
      title = heading("Интерьер", me);
      s = interior(me, mine, theme);
      break;
    case "settings":
      s =
        row(btn("sound", muted ? "Включить звук" : "Выключить звук")) +
        ["music", "effects", "ambient"]
          .map((k, i) =>
            row(
              ["Музыка", "Эффекты", "Окружение"][i],
              `<input type="range" min="0" max="100" data-setting="${k}" value="${settings[k]}">`,
            ),
          )
          .join("") +
        "<h3>Качество графики</h3>" +
        row(
          ...["Низкое", "Среднее", "Высокое"].map((v, i) =>
            btn("quality", v, i, i === settings.quality ? "gold" : ""),
          ),
        ) +
        (me
          ? row(
              btn("day", day ? "Наступит вечер" : "Наступит день"),
              btn("weather", weather ? "Выключить снег" : "Включить снег"),
            ) +
            row(
              btn(
                "auto",
                "Домашний свитер · " + (settings.auto ? "авто" : "вручную"),
              ),
            )
          : "");
      break;
    case "map":
      s = townMap(me, pos, peers);
      break;
    case "friends":
      s = invite
        ? row(
            btn(
              "visit",
              "Принять приглашение от " + names[invite],
              invite,
              "gold",
            ),
          )
        : "";
      if (mini && state.residents.length === 1)
        s +=
          "<p>Ты первый житель этого города. Здесь появятся соседи, когда они заселятся.</p>";
      for (let i = 1; i <= 3; i++)
        if (i !== me.id && (!mini || state.residents.includes(i))) {
          s +=
            "<h3>" +
            names[i] +
            (peers[i] ? " • в сети" : " • офлайн") +
            "</h3>" +
            row(btn("visit", "В гости", i), btn("invite", "Пригласить", i)) +
            "<p>Права в моём доме</p>" +
            row(
              list(rights, (k, v) =>
                btn(
                  "grant",
                  v,
                  i + "-" + k,
                  mine.permissions[i]?.[k] ? "gold" : "",
                ),
              ),
            );
        }
      break;
    case "bank":
      s =
        '<div class="card">YUTOWN &nbsp; • &nbsp; ' +
        names[me.id] +
        "<strong>" +
        cash(me.cash) +
        "</strong>•••• &nbsp; 000" +
        me.id +
        '</div><h3>Сегодня · UTC</h3><div class="summary"><span>Получено<b>+' +
        state.totals.income +
        "</b></span><span>Потрачено<b>−" +
        state.totals.spending +
        "</b></span></div>" +
        row(
          btn("tasks", "Как заработать"),
          btn("estate", "Дом · ур. " + rank(mine)),
        ) +
        (mini && state.residents.length === 1
          ? ""
          : "<h3>Перевод монет</h3>" +
            row(
              '<select id="target">' +
                names
                  .map((n, i) =>
                    i && i !== me.id && (!mini || state.residents.includes(i))
                      ? '<option value="' + i + '">' + n + "</option>"
                      : "",
                  )
                  .join("") +
                "</select>",
              '<input id="amount" type="number" min="1" value="10">',
            ) +
            row(btn("transfer", "Перевести", "", "gold"))) +
        "<h3>История</h3>" +
        state.ledger
          .map((e) =>
            row(
              "<small>" +
                new Date(e.time).toLocaleTimeString("ru") +
                " · " +
                e.label +
                "</small>",
              (e.delta > 0 ? "+" : "") + e.delta,
            ),
          )
          .join("");
      break;
    case "tasks": {
      const goal = milestones[me.awards || 0],
        n = collection(mine);
      s =
        (goal
          ? "<h3>Зимняя коллекция · " +
            n +
            "/" +
            goal[0] +
            "</h3><p>Размести разные украшения из лавки. Награда " +
            cash(goal[1]) +
            "</p>" +
            row(
              n >= goal[0]
                ? btn("collection", "Забрать награду", me.awards || 0, "gold")
                : btn("album", "Коллекция"),
              btn("shop", "В лавку"),
            )
          : "") +
        row(btn("craft", "Заказы на игрушки · " + (me.sold || 0) + "/3")) +
        "<p>Сугроб приносит " +
        costs.clear +
        " монет. За уборку во дворе другого игрока получишь ещё " +
        costs.help +
        ", за поручение жителя — " +
        costs.quest +
        ".</p>" +
        (me.constellation === 31
          ? "<h3>Снегирь</h3>" +
            row(
              btn(
                "bird",
                art.bird + (me.bird ? "Отпустить снегиря" : "Позвать с собой"),
              ),
            )
          : row(
              btn(
                "wish",
                art.bird + " Звёздные крылья · " + caught() + "/5",
                "",
                "gold",
              ),
            )) +
        "<h3>Чистая улица · " +
        Math.min(2, me.done) +
        "/2</h3><p>Уберите два сугроба. Подойдите к снегу во дворе и удерживайте кнопку уборки или клавишу E.</p>" +
        (me.claimed
          ? "Награда получена"
          : me.done >= 2
            ? btn("daily", "Забрать " + cash(costs.daily), "", "gold")
            : "Награда " + cash(costs.daily)) +
        "<h3>" +
        season.name +
        "</h3><p>Украсьте городскую ёлку игрушкой из ларька или мастерской. " +
        (state.town.donors[me.id]
          ? "Спасибо за помощь!"
          : "Награда " + cash(season.bonus)) +
        "</p>" +
        row(btn("craft", "Мастерская"), btn("tree", "К ёлке", "city")) +
        "<h3>Соседи</h3>" +
        [4, 5, 6]
          .map((i) =>
            row(
              btn("visit", villagers[i], i),
              {
                active: "Уберите снег",
                ready: "Вернитесь за наградой",
                paid: "Выполнено",
              }[me.quests[i]] || "Поговорите",
            ),
          )
          .join("");
      break;
    }
    case "npc":
      title = villagers[selected];
      s =
        "<p>" +
        ({
          active:
            "Поможешь расчистить мой двор? Убери любой сугроб у моего дома и вернись за " +
            cash(costs.quest) +
            ".",
          ready: "Спасибо! Подойди ко мне ещё раз за наградой.",
          paid: "Спасибо за чистый двор! Загляни завтра.",
        }[me.quests[selected]] || "Привет!") +
        "</p>" +
        btn("close", "До встречи");
      break;
    case "craft":
      title = heading("Мастерская", me);
      s = workshop(me);
      break;
    case "jobs":
      s = mine.job
        ? "<p>" +
          workers[mine.job.kind][0] +
          " работает до " +
          new Date(mine.job.until).toLocaleTimeString("ru") +
          "</p>"
        : "";
      if (!mine.job)
        s = list(
          workers,
          (k, [n, price, time]) =>
            "<p>" +
            {
              clean: "Расчистит двор",
              build: "Расширит комнату",
              decor: "Добавит пять украшений и подарок на склад",
            }[k] +
            " за " +
            time +
            " с</p>" +
            row(btn("hire", n + " · " + cash(price), k)),
        );
      break;
    case "wardrobe":
      s = wardrobe(me, suit, mineOnly);
      break;
    case "clothes":
      s =
        btn("wardrobe", "Готовые образы", "", "wide gold") +
        grid(
          list(clothes, (k, [n, slot, c]) =>
            btn(
              "wear",
              ico(
                {
                  hat: "cloud",
                  coat: "shirt",
                  shoe: "footprints",
                  extra: "glasses",
                }[slot],
              ) +
                n +
                "<small>" +
                (!me.owned.includes(k)
                  ? cash(c)
                  : me.outfit[slot] === k
                    ? "Надето"
                    : "Надеть") +
                "</small>",
              k,
              me.outfit[slot] === k ? "gold" : "",
            ),
          ),
        ) +
        "<p>Выбор вещи вернёт классический образ. Автосмена свитера действует только для него.</p>";
      break;
    case "shop":
      title = heading("Зимняя лавка", me);
      s = shopSheet(me, selectedHouse(), shopTab);
      break;
    case "plan":
      title = heading(
        selectedHouse().id === me.id ? "Мой дом" : names[selectedHouse().id],
        me,
      );
      s =
        planSheet(me, selectedHouse(), homeTab, looking) +
        (selectedHouse().id === me.id
          ? row(btn("design", "Интерьер"), btn("tour", "Выставка"))
          : "");
      break;
    case "history":
      title = "История моего дома";
      s =
        state.history
          .map((e) =>
            row(names[e.actor], e.label + (e.undone ? " · отменено" : "")),
          )
          .join("") || "Пока пусто";
      break;
    case "dev":
      if (!local) return close();
      title = "DEV · localhost";
      s = local.tools({ fps, renderer, pos, peers, row, btn, list });
      break;
    case "gallery":
      s = '<div class="gallery"></div>';
      break;
    default:
      return close();
  }
  if (m === "tasks")
    s =
      row(
        btn(
          "journal",
          art.star + "Зимняя почта · " + stampCount(me) + "/3",
          "",
          "gold",
        ),
        btn("arcade", "Играть"),
      ) + s;
  panel.dataset.app = m;
  panel.dataset.tab = m === "plan" ? String(homeTab) : "";
  panel.hidden = false;
  panel.innerHTML =
    studioMode(m) || m === "phone" || m === "run"
      ? s
      : '<div class="sheet"><h2>' +
        (back ? btn("phone", ico("chevron-left")) : "") +
        title +
        btn("close", ico("x")) +
        "</h2>" +
        s +
        "</div>";
  if ($(".sheet")) {
    if (same) $(".sheet").style.animation = "none";
    $(".sheet").scrollTop = scroll;
  }
  if (houseMode(m)) displayHouse();
  if (studioMode(m)) {
    prepareStudio(m, me, m === "tree" ? toy : suit, trinkets(), slot, city);
    studioFrame(performance.now() / 1000, renderer);
    if ($(".suitlist")) $(".suitlist").scrollTop = scrollList;
    if ($(".choices")) {
      $(".choices").scrollLeft = scrollChoices;
      $(".choices").scrollTop = choicesTop;
    }
    for (const hook of panel.querySelectorAll(".hook"))
      hook.setAttribute("aria-label", "Ветка " + (+hook.dataset.val + 1));
  }
  if (m === "run")
    runCatch($(".gamecatch"), me.round, (payload) => send("endCatch", payload));
  $('#panel [data-act="close"]')?.setAttribute("aria-label", "Закрыть");
  $('#panel [data-act="phone"]')?.setAttribute("aria-label", "Назад");
  icons();
  if (m === "gallery") gallery();
}
async function photos() {
  return new Promise((resolve, reject) => {
    let req = indexedDB.open("Yutown", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("photos");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function gallery(add, onSaved) {
  try {
    const db = await photos(),
      store = db.transaction("photos", "readwrite").objectStore("photos");
    let query = store.get(account?.gallery ?? me.id);
    query.onsuccess = () => {
      let pics = query.result || [];
      if (add) {
        pics.unshift(add);
        store.put(pics.slice(0, 12), account?.gallery ?? me.id);
        store.transaction.oncomplete = () => {
          toast("Сохранено в галерею");
          onSaved?.();
        };
        store.transaction.onabort = () => toast("Не удалось сохранить снимок");
      } else if ($(".gallery"))
        $(".gallery").innerHTML =
          pics
            .map(
              (v, i) =>
                '<p><img src="' +
                v +
                '"><a download="Yutown-' +
                i +
                '.jpg" href="' +
                v +
                '">Скачать фото</a>' +
                (navigator.share ? btn("share", "Поделиться", i) : "") +
                "</p>",
            )
            .join("") || "Снимков пока нет";
    };
    db.close();
  } catch {
    toast("Нет доступа к галерее");
  }
}
function shoot() {
  gallery(shot(canvas, filter, $("#trim")));
  canvas.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 280 });
  sparks(view.width / 2, view.height * 0.74, 10);
}
function cancelBuild() {
  clear(marker);
  build = false;
  closeUp = null;
  ghost = null;
}
function startBuild() {
  if (!house()) return toast("Сначала перейдите на жилой участок");
  close();
  build = true;
  first = false;
  refresh();
}
function placementStatus() {
  if (!ghost || !build || !$(".edit-tools") || !$('[data-act="apply"]')) return;
  const ok = fits(house(), ghost);
  const affordable =
    ghost.id ||
    house().stock[ghost.kind] ||
    me.cash >= price(house(), ghost.kind);
  const el = $(".piece span");
  el.innerText = !affordable
    ? "Не хватает " + cash(price(house(), ghost.kind) - me.cash)
    : ok
      ? "Можно поставить"
      : "Выбери другое место";
  el.style.color = ok && affordable ? "#9affcf" : "#ffa899";
  $('[data-act="apply"]').disabled = !ok || !affordable;
}
function preview() {
  placementStatus();
  clear(marker);
  if (!ghost) return;
  const [x, z] = pos.zone ? [0, 0] : plots[houseId()];
  marker.position.set(x, 0, z);
  const [w, d] = bounds(ghost);
  const color = fits(house(), ghost) ? 0x72ffbc : 0xff3852;
  for (let s of [-1, 1]) {
    box(
      marker,
      color,
      ghost.x + s * (w / 2 + 0.065),
      0.14,
      ghost.z,
      0.105,
      0.08,
      d + 0.24,
      true,
    );
    box(
      marker,
      color,
      ghost.x,
      0.14,
      ghost.z + s * (d / 2 + 0.065),
      w + 0.24,
      0.08,
      0.105,
      true,
    );
  }
  furniture(marker, ghost);
  batch(marker);
}
function aim(e) {
  let ray = new T.Raycaster(),
    p = new T.Vector3();
  ray.setFromCamera(
    new T.Vector2(
      (e.clientX / view.width) * 2 - 1,
      1 - (e.clientY / view.height) * 2,
    ),
    camera,
  );
  if (!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), p))
    return;
  const [x, z] = pos.zone ? [0, 0] : plots[houseId()],
    f = pos.zone ? pos.f : -1;
  p.x -= x;
  p.z -= z;
  if (!ghost) {
    if (e.type !== "pointerdown") return;
    let found = house()
      .objects.filter(
        (o) =>
          o.f === f &&
          Math.abs(o.x - p.x) < bounds(o)[0] / 2 + 0.16 &&
          Math.abs(o.z - p.z) < bounds(o)[1] / 2 + 0.16,
      )
      .sort((a, b) => +(a.kind === "rug") - +(b.kind === "rug"))[0];
    if (!found) return show("shop");
    ghost = { ...found };
    drawHUD();
  } else {
    const nx = Math.round(p.x * 4) / 4,
      nz = Math.round(p.z * 4) / 4;
    if (ghost.x === nx && ghost.z === nz) return;
    ghost.x = nx;
    ghost.z = nz;
  }
  preview();
}
function changeSetting(k, v) {
  settings = { ...settings, [k]: v };
  if (k === "quality") resize(v);
  if (!me) startSettings = { ...startSettings, [k]: v };
  else send("settings", { values: { [k]: v } });
  if (soundCtx) sound();
}
let autoNext = false;
function action(a, v) {
  if (local?.action(a, send, me, state)) return;
  switch (a) {
    case "playCatch":
      send("startCatch");
      break;
    case "stamp":
    case "patternPrize":
    case "groupPrize":
      send(a);
      break;
    case "openSuit":
      show("wardrobe");
      suit = v;
      show("wardrobe");
      break;
    case "trySuit":
      suit = v;
      show("wardrobe");
      vibrate();
      break;
    case "suitTab":
      mineOnly = +v;
      if (mineOnly) suit = me.outfit.suit || "classic";
      $(".suitlist").scrollTop = 0;
      show("wardrobe");
      break;
    case "dress":
      send("suit", { kind: v });
      break;
    case "tree":
      city = v === "city";
      if (city && (pos.zone || Math.hypot(pos.x, pos.z - 26) > 3.7))
        travel({ z: 29.25 });
      autoNext = false;
      slot = emptySlot();
      show("tree");
      break;
    case "pin":
      autoNext = false;
      slot = +v;
      show("tree");
      break;
    case "toy":
      autoNext = false;
      toy = v;
      show("tree");
      vibrate();
      break;
    case "hintPattern": {
      const next = dailyPattern(state.town.day, trinkets()).find(
        (piece) => !piece.done,
      );
      if (!next || city) break;
      slot = next.index;
      toy = next.kind;
      autoNext = false;
      show("tree");
      $(".choices .picked")?.scrollIntoView({
        block: "nearest",
        inline: "center",
      });
      toast("Повесь игрушку в золотой круг");
      break;
    }
    case "unhang":
      autoNext = false;
      send("unhang", { index: slot, previous: trinkets()[slot]?.kind });
      break;
    case "hang":
      autoNext = true;
      send("hang", {
        kind: toy,
        city,
        index: slot,
        previous: trinkets()[slot]?.kind || "",
      });
      break;
    case "themePreview":
      theme = +v;
      show("design");
      break;
    case "theme":
      send("theme", { index: +v, rev: state.homes[me.id].rev });
      break;
    case "indoorShop":
      if (pos.zone !== me.id) travel({ zone: me.id, z: 2.16 });
      show("shop");
      action("wares", 1);
      break;
    case "publish":
      send("publish", { on: !!+v });
      break;
    case "tourHome":
      tourId = +v;
      show("tour");
      break;
    case "angle":
      tourInside = !!+v;
      show("tour");
      break;
    case "heart":
      send("heart", { to: +v });
      break;
    case "houseCard": {
      viewHouse(performance.now() / 1000, true);
      const pic = shot(canvas, "", postcard(view.width, view.height));
      gallery(pic, () => {
        if (mode === "tour") show("gallery");
      });
      break;
    }

    case "estate":
    case "album":
      if (houseId() !== me.id) visit(me.id);
      show("plan");
      if (a === "album") {
        homeTab = 2;
        show("plan");
      }
      break;
    case "wares":
    case "estateTab":
      if (a === "wares") shopTab = +v;
      else homeTab = +v;
      $(".sheet").scrollTop = 0;
      show(mode);
      break;
    case "look":
      looking = +v;
      show("plan");
      vibrate();
      break;
    case "upgrade":
    case "facade":
      send(a, {
        index: +v,
        owner: selectedHouse().id,
        rev: selectedHouse().rev,
      });
      break;
    case "collection":
      send("collection", { index: +v });
      break;
    case "inspect":
      if ((items[v][5] || 1) > rank(selectedHouse())) {
        const need = items[v][5];
        show("plan");
        homeTab = 0;
        looking = need;
        show("plan");
        toast(items[v][0] + " · уровень " + need);
      } else action("pick", v);
      break;
    case "rest":
      sit(true);
      break;
    case "endFire":
      sit(false);
      break;
    case "hideTools":
      quiet = true;
      hud.classList.add("quiet");
      break;
    case "saveFire":
      gallery(shot(canvas, "", postcard(view.width, view.height)));
      sparks(view.width * 0.5, view.height * 0.72);
      break;
    case "tint":
      send("tint", { index: Number(v) });
      vibrate();
      break;
    case "wish":
      enterWish();
      break;
    case "light":
      send("light", { index: Number(v) });
      break;
    case "closeStars":
      endWish();
      break;
    case "bird":
      if (!me.bird) chirp();
      send("bird", { on: !me.bird });
      break;
    case "select":
      chosen = +v;
      local?.profiles(chosen);
      break;
    case "play":
      if (ws) return;
      $(".play").disabled = true;
      $(".play").textContent = "Входим…";
      if (!soundCtx) muted = false;
      sound();
      connect();
      break;
    case "logout":
      location.reload();
      break;
    case "close":
      close();
      break;
    case "view":
      first = !first;
      pitch = first ? 0.08 : pos.zone ? roomPitch : streetPitch;
      playCamera();
      drawHUD();
      break;
    case "interact":
      interact();
      break;
    case "jump":
      if (!pos.y) vy = 5.5;
      break;
    case "sound":
      muted = !muted;
      sound();
      if (byFire) drawHUD();
      if (mode) show(mode);
      break;
    case "day":
      day = !day;
      show(mode);
      break;
    case "weather":
      weather = !weather;
      show(mode);
      break;
    case "quality":
      changeSetting("quality", +v);
      show(mode);
      break;
    case "auto":
      changeSetting("auto", !settings.auto);
      show(mode);
      break;
    case "visit":
      invite = 0;
      visit(+v);
      break;
    case "goto": {
      if (v === "city") travel({ z: 29.25 });
      else travel({ x: shops[v][0], z: shops[v][1] + 6 });
      break;
    }
    case "grant": {
      const [i, kind] = v.split("-");
      send("grant", {
        to: +i,
        kind,
        on: !state.homes[me.id].permissions[i]?.[kind],
      });
      break;
    }
    case "invite":
      send("invite", { to: +v });
      break;
    case "transfer":
      send("transfer", {
        amount: +$("#amount").value,
        to: +$("#target").value,
      });
      break;
    case "wear":
    case "hire":
      send(a, { kind: v });
      break;
    case "shareCraft":
      travel({ z: 29.25 });
      send("decorate", { city: true });
      break;
    case "make":
      send("craft");
      break;
    case "daily":
    case "sell":
    case "decorate":
      send(a);
      break;
    case "build":
      startBuild();
      if (build && !view.compact)
        toast("Нажмите на предмет для переноса или откройте каталог");
      break;
    case "done":
      cancelBuild();
      refresh();
      break;
    case "pick": {
      const lotHome = selectedHouse();
      if (!lotHome.stock[v] && me.cash < price(lotHome, v)) {
        toast(
          "Не хватает " +
            cash(price(lotHome, v) - me.cash) +
            " · Загляни в задания",
        );
        break;
      }
      let outside = items[v][1] === "Улица",
        inside = !["Улица", "Растения", "Зимний декор"].includes(items[v][1]);
      if (items[v][1] === "Растения" && mode === "shop") {
        outside = shopTab === 2;
        inside = shopTab === 1;
      }
      if (!house() || (outside && pos.zone) || (inside && !pos.zone)) {
        let i = houseId() || me.id;
        if (outside || (!inside && !shopInterior())) visit(i);
        else travel({ zone: i, z: 2.16 });
      }
      if (!build) startBuild();
      close();
      ghost = {
        x: pos.zone ? 0 : 3,
        z: pos.zone ? 1.5 : 6,
        r: 0,
        kind: v,
        f: pos.zone ? pos.f : -1,
      };
      if (!fits(house(), ghost)) {
        search: for (let z = -3.5; z <= (pos.zone ? 3.5 : 9.5); z += 0.25)
          for (let x = -width(house()) + 0.5; x < width(house()); x += 0.25) {
            const candidate = { ...ghost, x, z };
            if (fits(house(), candidate)) {
              ghost = candidate;
              break search;
            }
          }
      }
      closeUp = !pos.zone && ghost.z >= 4.5 ? { x: ghost.x, z: ghost.z } : null;
      drawHUD();
      preview();
      break;
    }
    case "changePlace": {
      const { kind, r } = ghost;
      if (pos.zone) visit(pos.zone);
      else travel({ zone: houseId(), z: 2.16 });
      action("pick", kind);
      if (ghost) {
        ghost.r = r;
        preview();
      }
      break;
    }
    case "zoomPiece":
      closeUp = closeUp ? null : { x: ghost.x, z: ghost.z };
      drawHUD();
      break;
    case "nudge": {
      if (!ghost) break;
      const axis = v[0];
      ghost[axis] += Number(v.slice(1)) * 0.25;
      if (closeUp && Math.abs(ghost[axis] - closeUp[axis]) > 1.5)
        closeUp[axis] = ghost[axis];
      preview();
      break;
    }
    case "rotate":
      if (ghost) {
        ghost.r = (ghost.r + 1) % 4;
        preview();
      }
      break;
    case "apply":
    case "remove":
      if (a === "apply" && !fits(house(), ghost))
        return toast("Выберите свободное место");
      send("edit", {
        ...ghost,
        owner: houseId(),
        rev: house().rev,
        remove: a === "remove",
      });
    case "cancel":
      closeUp = null;
      ghost = null;
      preview();
      drawHUD();
      break;
    case "undo":
    case "redo":
      send(a, { owner: houseId(), rev: house().rev });
      break;
    case "planChange":
      send("plan", {
        owner: selectedHouse().id,
        rev: selectedHouse().rev,
        kind: v,
      });
      break;
    case "camera":
      close();
      photo = true;
      first = false;
      playCamera();
      drawHUD();
      break;
    case "self":
      selfie = !selfie;
      drawHUD();
      break;
    case "greeting":
      greeting = !greeting;
      drawHUD();
      break;
    case "share":
      sharePicture(document.querySelectorAll(".gallery img")[+v].src).catch(
        (error) => {
          if (error.name !== "AbortError")
            toast("Сохраните фото кнопкой «Скачать»");
        },
      );
      break;
    case "shoot":
      shoot();
      break;
    case "filter":
      filter =
        filter === ""
          ? "sepia(.7)"
          : filter === "sepia(.7)"
            ? "grayscale(1)"
            : "";
      canvas.style.filter = filter;
      drawHUD();
      break;
    case "leavePhoto":
      photo = false;
      greeting = false;
      selfie = false;
      filter = "";
      canvas.style.filter = "";
      drawHUD();
      break;
    default:
      show(a);
  }
}
document.addEventListener("click", (e) => {
  if (e.pointerId != null && e.pointerId === lastDigPointer) {
    lastDigPointer = null;
    return;
  }
  let button = e.target.closest("button");
  if (button) {
    if (button.dataset.act === "light") {
      sparkleAt(button);
      button.disabled = true;
    }
    if (
      ["play", "pick", "apply", "jump", "shoot", "rotate", "wish"].includes(
        button.dataset.act,
      )
    )
      vibrate();
    action(button.dataset.act, button.dataset.val);
  } else if (e.target === panel) close();
});
document.addEventListener("change", (e) => {
  if (e.target.dataset.setting)
    changeSetting(e.target.dataset.setting, +e.target.value);
});
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (wishing) {
    if (e.code === "Escape") endWish();
    return;
  }
  if (byFire) {
    if (e.code === "Escape") sit(false);
    return;
  }
  if (e.code === "Escape") {
    if (mode) close();
    else if (me)
      action(photo ? "leavePhoto" : ghost ? "cancel" : build ? "done" : "menu");
    return;
  }
  if (!me || mode) return;
  keys[e.code] = true;
  if (build) {
    if (e.code === "KeyR") action("rotate");
    return;
  }
  if (photo) return;
  if (e.code === "KeyV") action("view");
  if (e.code === "KeyE") interact();
  if (e.code === "KeyB") action("build");
  if (e.code === "KeyP") show("phone");
});
addEventListener("keyup", (e) => delete keys[e.code]);
let doorUntil = 0;
function releaseControls() {
  keys = {};
  joy = [0, 0];
  stick = drag = digPointer = targetDoor = null;
  if (pos) {
    pos.walk = pos.dig = false;
    swat = 0;
    syncPosition();
  }
  const knob = $("#joy b");
  if (knob) knob.style.transform = "";
}
window.addEventListener("blur", releaseControls);
document.addEventListener("visibilitychange", () => {
  releaseControls();
  if (document.hidden) {
    for (const a of [indoors, street, bells, crackle]) a.pause();
    soundCtx?.suspend().catch(() => {});
  } else {
    if (ws?.readyState === WebSocket.CLOSED) connect();
    if (soundCtx) sound();
  }
});
window.addEventListener("game-resize", () => {
  releaseControls();
  if (studioMode(mode)) {
    fitStudio();
    return;
  }
  if (showroom) {
    viewHouse(performance.now() / 1000);
    return;
  }
  if (me && !wishing) {
    playCamera();
    drawHUD();
    if (mode) {
      follow(0);
      render(performance.now() / 1000, pos, day, weather, lighting());
    }
  } else if (!me && mode) panorama(performance.now() / 1000);
});
canvas.addEventListener("webglcontextrestored", () => {
  resize(settings.quality);
  if (me) refresh();
  if (showroom) displayHouse();
});
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
canvas.onpointerdown = (e) => {
  if (byFire) {
    quiet = !quiet;
    hud.classList.toggle("quiet", quiet);
    return;
  }
  if (!me || mode || wishing || drag) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: 0 };
  if (build) aim(e);
};
canvas.onpointermove = (e) => {
  if (drag?.id !== e.pointerId || !me || mode || wishing) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  drag.moved += Math.hypot(dx, dy);
  drag.x = e.clientX;
  drag.y = e.clientY;
  if (build) {
    if (e.buttons && ghost && drag.moved > 5) aim(e);
    return;
  }
  if (drag.moved < 4) return;
  targetDoor = null;
  yaw -= dx * (e.pointerType === "touch" ? 0.007 : 0.006);
  pitch = T.MathUtils.clamp(pitch + dy * 0.005, -0.75, 1.18);
};
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (e) => {
      if (drag?.id !== e.pointerId) return;
      const tap = drag.moved < 9 && e.type === "pointerup";
      drag = null;
      if (
        !tap ||
        !me ||
        mode ||
        wishing ||
        build ||
        photo ||
        e.pointerType === "mouse"
      )
        return;
      // Only a tap on the visible front door, from its path, starts a short approach.
      const id = houseId();
      if (
        !pos.zone &&
        id &&
        Math.abs(pos.x - plots[id][0]) < 1.6 &&
        pos.z >= 4.2 &&
        pos.z <= 11.7
      ) {
        const ray = new T.Raycaster(),
          p = new T.Vector3();
        ray.setFromCamera(
          new T.Vector2(
            (2 * e.clientX) / view.width - 1,
            1 - (2 * e.clientY) / view.height,
          ),
          camera,
        );
        if (
          ray.ray.intersectPlane(
            new T.Plane(new T.Vector3(0, 0, 1), -4.38),
            p,
          ) &&
          Math.abs(p.x - plots[id][0]) < 1.35 &&
          p.y > 0.25 &&
          p.y < 3.86
        ) {
          targetDoor = id;
          doorUntil = performance.now() + 4000;
          sparks(e.clientX, e.clientY, 7);
          vibrate();
        }
      }
    };
function moveStick(e) {
  const x = e.clientX - stick.x,
    y = e.clientY - stick.y;
  const length = Math.hypot(x, y);
  const force = Math.min(1, Math.max(0, (length - 5) / (stick.radius - 5)));
  joy = length ? [(x / length) * force, (y / length) * force] : [0, 0];
  const knob = $("#joy b");
  if (knob)
    knob.style.transform =
      "translate(" +
      joy[0] * stick.radius +
      "px," +
      joy[1] * stick.radius +
      "px)";
}
// Touch browsers may dispatch a click onto the replacement prompt after a hold.
let lastDigPointer = null;
hud.addEventListener("pointerdown", (e) => {
  if (e.pointerId === lastDigPointer) lastDigPointer = null;
  if (e.target.closest("#joy") && !stick) {
    const b = $("#joy").getBoundingClientRect();
    stick = {
      id: e.pointerId,
      x: b.x + b.width / 2,
      y: b.y + b.height / 2,
      radius: b.width * 0.312,
    };
    hud.setPointerCapture(e.pointerId);
    moveStick(e);
  } else if (e.target.closest('[data-act="interact"]') && near?.act === "dig") {
    lastDigPointer = digPointer = e.pointerId;
    hud.setPointerCapture(e.pointerId);
    interact();
  }
});
hud.addEventListener("pointermove", (e) => {
  if (stick?.id === e.pointerId) moveStick(e);
});
for (const kind of ["pointerup", "pointercancel", "lostpointercapture"])
  hud.addEventListener(kind, (e) => {
    if (digPointer === e.pointerId) digPointer = null;
    if (stick?.id !== e.pointerId) return;
    stick = null;
    joy = [0, 0];
    const knob = $("#joy b");
    if (knob) knob.style.transform = "";
  });
let sheetDrag = null;
panel.addEventListener("pointerdown", (e) => {
  if (
    e.pointerType !== "touch" ||
    !e.target.closest("h2") ||
    e.target.closest("button")
  )
    return;
  sheetDrag = { y: e.clientY, id: e.pointerId };
  panel.setPointerCapture(e.pointerId);
});
panel.addEventListener("pointermove", (e) => {
  if (sheetDrag?.id === e.pointerId && $(".sheet"))
    $(".sheet").style.translate =
      "0 " + Math.max(0, e.clientY - sheetDrag.y) + "px";
});
for (const event of ["pointerup", "pointercancel"])
  panel.addEventListener(event, (e) => {
    if (sheetDrag?.id !== e.pointerId) return;
    if ($(".sheet")) $(".sheet").style.translate = "";
    if (event === "pointerup" && e.clientY - sheetDrag.y > 75) close();
    sheetDrag = null;
  });
