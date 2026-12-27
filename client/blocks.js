import * as T from "three";

export const pi = Math.PI,
  snow = 0xf5f4ff,
  wood = 0x794439,
  cream = 0xffdbac,
  amber = 0xffce73,
  red = 0xe13945,
  green = 0x206155;
const cube = new T.BoxGeometry(),
  plane = new T.PlaneGeometry();
const cache = new Map();
export const mood = { value: 0 };
export const clock = { value: 0 };
function pixelSurface(shader, lit) {
  shader.uniforms.uTime = clock;
  shader.uniforms.uMood = mood;
  shader.vertexShader =
    "varying vec3 vPlace; varying vec3 vCenter;\n" +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      `
  #include <project_vertex>
  mat4 objectWorld=modelMatrix;
  #ifdef USE_INSTANCING
    objectWorld=modelMatrix*instanceMatrix;
  #endif
  vPlace=(objectWorld*vec4(transformed,1.)).xyz;
  vCenter=objectWorld[3].xyz;`,
    );
  shader.fragmentShader =
    `varying vec3 vPlace; varying vec3 vCenter; uniform float uTime;uniform float uMood;
    float grain(vec3 p){
      vec3 a=fract(p*vec3(.1031,.11369,.13787));
      a+=dot(a,a.yzx+19.19);
      return fract((a.x+a.y)*a.z);
    }
    ` +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      "#include <color_fragment>\n" +
        (lit
          ? `
    float seed=grain(floor(vCenter*17.));
    float glint=sin(uTime*(1.9+seed)+seed*31.);
    // Change the overhead lights and the high bulbs on the tree, not the fire.
    vec3 rgb=diffuseColor.rgb;
    if(uMood>.5&&vCenter.y>1.17&&max(max(rgb.r,rgb.b),rgb.g)>.79){
      if(uMood<1.5){
        diffuseColor.rgb=mix(vec3(.08,.99,.69),vec3(.39,.21,1.),seed);
        if(seed>.81)diffuseColor.rgb=vec3(.76,.98,1.);
      }else{
        diffuseColor.rgb=seed>.6?vec3(1.,.51,.07):vec3(1.,.025,.22);
      }
    }
    diffuseColor.rgb*=1.08+glint*.25;
    `
          : `
    vec3 base=diffuseColor.rgb;
    vec3 q=floor(vPlace*14.);
    float speck=grain(q);
    float field=grain(floor(q/vec3(3.,3.,3.)));
    float tint=0.93+0.12*field+0.05*speck;
    if(base.b>0.64&&base.g>0.57){
      tint+=step(.93,speck)*.24;
      tint-=step(.83,field)*.075;
    }else if(base.r>base.b*1.3&&base.g<base.r*.65){
      float g=grain(floor(q/vec3(7.,1.,4.)));
      tint+=g*.24-.14;
    }else tint+=.13*speck-.085;
    diffuseColor.rgb*=tint;
    `),
    );
}
function material(c, lit) {
  const key = c + "-" + lit;
  if (!cache.has(key)) {
    const mat = lit
      ? new T.MeshBasicMaterial({ color: c })
      : new T.MeshLambertMaterial({ color: c });
    mat.onBeforeCompile = (shader) => pixelSurface(shader, lit);
    cache.set(key, mat);
  }
  return cache.get(key);
}
export function group(g, x = 0, y = 0, z = 0) {
  let m = new T.Group();
  g.add(m);
  m.position.set(x, y, z);
  return m;
}
function mesh(g, geo, c, x, y, z, w, h, d, lit = false) {
  let m = new T.Mesh(geo, material(c, lit));
  g.add(m);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export const box = (g, c, x, y, z, w, h, d, l) =>
  mesh(g, cube, c, x, y, z, w, h, d, l);
export const soft = box;
export const orb = (g, c, x, y, z, w, h = w, d = w, l) =>
  box(g, c, x, y, z, w, h, d, l);
export const cyl = (g, c, x, y, z, w, h, d = w, l) =>
  box(g, c, x, y, z, w, h, d, l);
function radial() {
  let el = document.createElement("canvas");
  el.width = el.height = 128;
  let ctx = el.getContext("2d"),
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let [n, a] of [
    [0, 1],
    [0.18, 0.74],
    [0.45, 0.31],
    [0.73, 0.09],
    [1, 0],
  ])
    grad.addColorStop(n, "rgba(255,255,255," + a + ")");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(el);
}
export const halo = radial();
const mats = {};
function haze(g, x, y, z, w, h, color, alpha, flat, add) {
  let key = [color, alpha, add].join();
  let mat = (mats[key] ??= new T.MeshBasicMaterial({
    map: halo,
    color,
    opacity: alpha,
    transparent: true,
    blending: add ? T.AdditiveBlending : T.NormalBlending,
    depthWrite: false,
  }));
  let p = new T.Mesh(plane, mat);
  g.add(p);
  p.scale.set(w, h, 1);
  p.position.set(x, y, z);
  if (flat) p.rotation.x = -pi / 2;
  return p;
}
export const glow = (g, x, y, z, w, h = w) =>
  haze(g, x, y, z, w, h, 0xff8a30, 0.47, false, true);
export const pool = (g, x, z, w, y = 0.035) =>
  haze(g, x, y, z, w, w, 0xff9238, 0.49, true, true);
export const shadow = (g, x, z, w, d, y = 0.026) =>
  haze(g, x, y, z, w, d, 0x151433, 0.66, true, false);

export function districts(root) {
  const bins = new Map();
  root.updateMatrixWorld(true);
  root.traverse((m) => {
    if (!m.isMesh) return;
    const { x, z } = new T.Vector3().setFromMatrixPosition(m.matrixWorld);
    const key = Math.round(x / 26) + "," + Math.round(z / 26);
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(m);
  });
  root.clear();
  for (const [key, meshes] of bins) {
    const [x, z] = key.split(",").map((n) => n * 26);
    const lod = new T.LOD(),
      near = new T.Group(),
      far = new T.Group();
    root.add(lod);
    lod.position.set(x, 0, z);
    // Keep the original world matrices. No per-block clones or object hierarchies at either LOD.
    const distant = meshes.filter((m) => {
      const size = m.matrixWorld.getMaxScaleOnAxis();
      return m.material.transparent
        ? size >= 2
        : size >= 0.69 || (m.material.isMeshBasicMaterial && size >= 0.1);
    });
    lod.add(near, far);
    instances(near, meshes);
    instances(far, distant);
    lod.addLevel(near, 0);
    lod.addLevel(far, Math.abs(x) <= 26 && z === 0 ? 30 : 22);
  }
}
export function batch(root) {
  root.updateWorldMatrix(true, true);
  const meshes = [];
  root.traverse((m) => {
    if (m.isMesh) meshes.push(m);
  });
  root.clear();
  instances(root, meshes);
}
function instances(root, meshes) {
  root.updateWorldMatrix(true, false);
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map(),
    transform = new T.Matrix4();
  for (const m of meshes) {
    const k =
      m.geometry.id +
      ":" +
      (m.material.transparent ? m.material.uuid : m.material.type);
    if (!sets.has(k)) sets.set(k, []);
    sets.get(k).push(m);
  }
  for (let arr of sets.values()) {
    let { geometry, material: mat } = arr[0],
      transparent = mat.transparent;
    let b = new T.InstancedMesh(
      geometry,
      transparent ? mat : material(0xffffff, mat.isMeshBasicMaterial === true),
      arr.length,
    );
    arr.forEach((m, i) => {
      b.setMatrixAt(i, transform.multiplyMatrices(inv, m.matrixWorld));
      if (!transparent) b.setColorAt(i, m.material.color);
    });
    root.add(b);
  }
}
export function clear(g) {
  g.traverse((m) => {
    if (m.isInstancedMesh) m.dispose();
  });
  g.clear();
}
