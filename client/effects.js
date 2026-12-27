import * as T from "three";
import { group, box, pi, clear } from "./blocks.js";

// The fire follows the rotation of its furniture, including when a guest moves it.
export function fireplaces(parent) {
  const layer = group(parent),
    light = new T.PointLight(0xff621d, 0, 5.6, 1.48);
  layer.add(light);
  const tongues = [],
    hearths = [];
  const flames = group(layer);
  function load(h, f) {
    clear(flames);
    tongues.length = 0;
    hearths.length = 0;
    if (!h) return;
    for (let o of h.objects.filter((o) => o.f === f && o.kind === "fire")) {
      const fire = group(flames, o.x, 0, o.z);
      fire.rotation.y = (o.r * pi) / 2;
      hearths.push(
        new T.Vector3(0, 0.71, 1.08)
          .applyAxisAngle(new T.Vector3(0, 1, 0), fire.rotation.y)
          .add(fire.position),
      );
      for (let i = 0; i < 7; i++) {
        let x = (i - 3) * 0.131;
        let warm = box(fire, 0xff6213, x, 0.35, 0.538, 0.143, 0.4, 0.131, true);
        let hot = box(fire, 0xffd24b, x, 0.3, 0.599, 0.112, 0.22, 0.11, true);
        let spark = box(
          fire,
          0xffd988,
          x,
          0.36,
          0.606,
          0.037,
          0.037,
          0.031,
          true,
        );
        tongues.push({ warm, hot, spark, x, i });
      }
    }
  }
  function update(t, pos) {
    let nearest = Infinity;
    for (let v of hearths) {
      let d = Math.hypot(pos.x - v.x, pos.z - v.z);
      if (d < nearest) {
        nearest = d;
        light.position.copy(v);
      }
    }
    light.intensity = hearths.length
      ? 6.2 + 0.65 * Math.sin(t * 8) + 0.39 * Math.sin(t * 13.7)
      : 0;
    for (let { warm, hot, spark, x, i } of tongues) {
      let u = (t * 0.85 + i * 0.449) % 1;
      let h =
        Math.round(
          (0.57 -
            0.56 * Math.abs(x) +
            0.099 * Math.sin(6.52 * t + 2.5 * i) +
            0.121 * Math.sin(t * 10 + i)) *
            14,
        ) / 14;
      warm.scale.y = h;
      warm.position.y = 0.265 + h / 2;
      hot.scale.y = h * 0.656;
      hot.position.y = 0.236 + h * 0.328;
      spark.position.set(
        x + 0.04 * Math.sin(i + u * 5),
        0.39 + u * 0.635,
        0.644,
      );
      spark.visible = u < 0.87;
    }
    return nearest;
  }
  return { load, update };
}

// A few distant bursts, with gravity and fading trails. No flashes across the screen.
export function fireworks(parent) {
  const n = 36,
    trail = 6,
    positions = new Float32Array(n * trail * 3),
    colors = new Float32Array(positions.length);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
  const stars = new T.Points(
    geometry,
    new T.PointsMaterial({
      vertexColors: true,
      size: 1.75,
      sizeAttenuation: false,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  stars.frustumCulled = false;
  parent.add(stars);
  const palette = [0xffb961, 0xf9518a, 0x76ffdf, 0xffdf8d].map(
    (v) => new T.Color(v),
  );
  return function (t, camera, active) {
    const elapsed = t % 13,
      seq = Math.floor(t / 13);
    stars.visible = active && elapsed < 3.2;
    if (!stars.visible) return;
    const a = [-0.035, -0.875, -0.17, 0.23][seq % 4];
    stars.position.set(44 * Math.sin(a), 15.15, -44 * Math.cos(a));
    stars.rotation.y = -a;
    for (let i = 0; i < n; i++) {
      let angle = i * 2.399963,
        energy = (i % 3) * 1.24 + 2.53;
      const c = palette[(seq + Number(i % 4 === 0)) % 4];
      for (let k = 0; k < trail; k++) {
        let s = elapsed - 0.72 - k * 0.035,
          j = 3 * (i * trail + k),
          r = Math.max(0, 1 - Math.exp(-1.73 * s)) * energy;
        positions[j] = r * Math.sin(angle);
        positions[j + 1] = s < 0 ? 15 * s : r * Math.cos(angle) - 1.12 * s * s;
        positions[j + 2] = 0.44 * r * Math.sin(3 * angle);
        let v =
          s < 0
            ? i === 0
              ? 1
              : 0
            : Math.max(0, 1 - s * 0.47) *
              (0.9 + 0.28 * Math.sin(i * 17 + s * 19));
        v *= 1 - k / trail;
        colors[j] = c.r * v;
        colors[j + 1] = c.g * v;
        colors[j + 2] = c.b * v;
      }
    }
    geometry.attributes.position.needsUpdate =
      geometry.attributes.color.needsUpdate = true;
  };
}

// Short-lived prints pressed into the snow. One instanced draw call, no new meshes per step.
export function footprints(parent) {
  const paths = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshBasicMaterial({ color: 0x97a8d1 }),
    24,
  );
  const mark = new T.Object3D(),
    trail = [];
  paths.frustumCulled = false;
  paths.count = 0;
  parent.add(paths);
  return function (t, pos, visible) {
    if (!visible) {
      trail.length = 0;
      paths.count = 0;
      return;
    }
    while (trail.length && t - trail[0].t > 11) trail.shift();
    const last = trail.at(-1);
    if (
      pos.walk &&
      pos.y < 0.03 &&
      (!last || Math.hypot(last.px - pos.x, last.pz - pos.z) > 0.69)
    ) {
      const side = last ? -last.side : 1;
      trail.push({ px: pos.x, pz: pos.z, t, side, a: pos.a });
      if (trail.length > 24) trail.shift();
    }
    paths.count = trail.length;
    trail.forEach(({ px, pz, t: start, side, a }, i) => {
      const fade = Math.min(1, (11 - t + start) / 3);
      mark.position.set(
        px + 0.153 * side * Math.cos(a),
        0.018,
        pz - 0.153 * side * Math.sin(a),
      );
      mark.rotation.y = a + side * 0.078;
      mark.scale.set(0.205 * fade, 0.008, 0.359 * fade);
      mark.updateMatrix();
      paths.setMatrixAt(i, mark.matrix);
    });
    if (trail.length) paths.instanceMatrix.needsUpdate = true;
  };
}
