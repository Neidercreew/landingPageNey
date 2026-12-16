/* Filo & Brocha · Vitrina 3D
   Escena WebGL hecha a mano (sin librerías): poste de barbería con
   franjas animadas en el shader, partículas, etiquetas de servicios
   ancladas en 3D, arrastre con inercia y cámara ligada al scroll.
   Se carga solo cuando el usuario se acerca a la sección. */
(() => {
const FB = window.FB;
const $ = id => document.getElementById(id);
const stage = $('v3dStage'), cv = $('v3d'), tagsEl = $('v3dTags'), hint = $('v3dHint'), fpsEl = $('v3dFps');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const fallback = () => {
  cv.hidden = true; tagsEl.hidden = true; hint.hidden = true; fpsEl.textContent = ''; $('v3dThemes').hidden = true;
  $('v3dFallback').hidden = false;
  window.FB3D = { relabel() {} };
};

let gl = null;
try { gl = cv.getContext('webgl', {antialias:true, alpha:true, premultipliedAlpha:true, powerPreference:'low-power'}) || cv.getContext('experimental-webgl'); } catch (e) { gl = null; }
if (!gl) { fallback(); return; }

/* ---------- matemáticas (matrices en orden de columnas) ---------- */
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [t / asp,0,0,0, 0,t,0,0, 0,0,(f + n) * nf,-1, 0,0,2 * f * n * nf,0]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lookAt = (e, t, u) => { const z = norm(sub(e, t)), x = norm(cross(u, z)), y = cross(z, x); return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -dot(x, e),-dot(y, e),-dot(z, e),1]; };
const rotY = (a, s = 1) => { const c = Math.cos(a) * s, n = Math.sin(a) * s; return [c,0,-n,0, 0,s,0,0, n,0,c,0, 0,0,0,1]; };
const xform = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

/* ---------- geometría: torno (revolución de un perfil) ---------- */
const mesh = {p: [], n: [], u: [], i: []};
const lathe = (prof, seg, mat, smoothDeg = 50) => {
  const sn = [];
  for (let i = 0; i < prof.length - 1; i++) { const dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], l = Math.hypot(dr, dy) || 1; sn.push([dy / l, -dr / l]); }
  const lim = Math.cos(smoothDeg * Math.PI / 180);
  const avg = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const near = (a, b) => a[0] * b[0] + a[1] * b[1] > lim;
  for (let s = 0; s < sn.length; s++) {
    const base = mesh.p.length / 3;
    const ends = [
      [s, s > 0 && near(sn[s - 1], sn[s]) ? avg(sn[s - 1], sn[s]) : sn[s]],
      [s + 1, s + 1 < sn.length && near(sn[s], sn[s + 1]) ? avg(sn[s], sn[s + 1]) : sn[s]]
    ];
    for (const [pi, nn] of ends) {
      const [r, y] = prof[pi];
      for (let j = 0; j <= seg; j++) {
        const a = j / seg * Math.PI * 2, c = Math.cos(a), si = Math.sin(a);
        mesh.p.push(r * c, y, r * si); mesh.n.push(nn[0] * c, nn[1], nn[0] * si); mesh.u.push(j / seg, y, mat);
      }
    }
    for (let j = 0; j < seg; j++) { const a = base + j, b = a + 1, c = base + seg + 1 + j, d = c + 1; mesh.i.push(a, c, b, b, c, d); }
  }
};
const sphere = (r, cy, mat, seg = 40) => { const prof = []; for (let i = 0; i <= 18; i++) { const a = -Math.PI / 2 + i / 18 * Math.PI; prof.push([Math.max(0, r * Math.cos(a)), cy + r * Math.sin(a)]); } lathe(prof, seg, mat, 80); };

// 0 = vidrio con franjas, 1 = bronce, 2 = anillo oscuro
sphere(.11, -1.66, 1);
lathe([[0, -1.56], [.09, -1.56], [.34, -1.33], [0, -1.33]], 48, 1, 20);
lathe([[0, -1.33], [.56, -1.33], [.63, -1.29], [.65, -1.22], [.63, -1.14], [.56, -1.1], [0, -1.1]], 72, 1, 55);
lathe([[0, -1.1], [.535, -1.1], [.535, -1.065], [0, -1.065]], 72, 2, 20);
lathe([[.5, -1.065], [.5, 1.065]], 96, 0);
lathe([[0, 1.065], [.535, 1.065], [.535, 1.1], [0, 1.1]], 72, 2, 20);
lathe([[0, 1.1], [.56, 1.1], [.63, 1.14], [.65, 1.22], [.63, 1.29], [.56, 1.33], [0, 1.33]], 72, 1, 55);
lathe([[0, 1.33], [.13, 1.33], [.11, 1.42], [0, 1.42]], 32, 1, 20);
sphere(.21, 1.6, 1);

/* ---------- shaders ---------- */
const VS = `attribute vec3 aP, aN, aU;
uniform mat4 uM, uVP;
varying vec3 vN, vW, vU;
void main(){ vec4 w = uM * vec4(aP, 1.); vW = w.xyz; vN = mat3(uM) * aN; vU = aU; gl_Position = uVP * w; }`;
const FS = `precision mediump float;
varying vec3 vN, vW, vU;
uniform vec3 uEye, uC0, uC1, uC2, uC3;
uniform float uT;
vec3 band(float i){ return i < .5 ? uC0 : i < 1.5 ? uC1 : i < 2.5 ? uC2 : uC3; }
void main(){
  vec3 n = normalize(vN), v = normalize(uEye - vW);
  vec3 l1 = normalize(vec3(.55, .75, .9)), l2 = normalize(vec3(-.9, .15, -.3));
  float d1 = max(dot(n, l1), 0.), d2 = max(dot(n, l2), 0.);
  float s1 = pow(max(dot(n, normalize(l1 + v)), 0.), 60.), s2 = pow(max(dot(n, normalize(l2 + v)), 0.), 30.);
  float fr = pow(1. - max(dot(n, v), 0.), 3.);
  vec3 col;
  if (vU.z < .5) {
    float q = fract(vU.x * 2. + vU.y * 1.3 - uT) * 4.;
    float i = floor(q), f = fract(q);
    vec3 base = mix(band(i), band(mod(i + 1., 4.)), smoothstep(.93, 1., f));
    col = base * (.32 + .78 * d1 + .25 * d2);
    float streak = smoothstep(.62, .8, dot(n, normalize(vec3(.9, 0., .45)))) * .45;
    col += vec3(1.) * (s1 * .9 + s2 * .35 + streak) + vec3(.9, .95, 1.) * fr * .55;
  } else if (vU.z < 1.5) {
    vec3 brass = vec3(.74, .55, .27);
    vec3 r = reflect(-v, n);
    float env = .5 + .5 * r.y;
    col = brass * (.18 + .55 * d1 + .2 * d2) + brass * env * .45 + mix(brass, vec3(1.), .5) * (s1 * 1.3 + s2 * .5) + brass * fr * .4;
  } else {
    col = vec3(.12, .06, .04) * (.4 + .8 * d1) + vec3(.6) * s1 * .5;
  }
  gl_FragColor = vec4(col, 1.);
}`;
const SVS = `attribute vec2 aQ; uniform mat4 uVP; uniform float uY; varying vec2 vQ;
void main(){ vQ = aQ; gl_Position = uVP * vec4(aQ.x * 1.25, uY, aQ.y * 1.25, 1.); }`;
const SFS = `precision mediump float; varying vec2 vQ; uniform float uA;
void main(){ float d = length(vQ); gl_FragColor = vec4(0., 0., 0., (1. - smoothstep(.15, 1., d)) * uA); }`;
const PVS = `attribute vec4 aD; uniform mat4 uVP; uniform float uT, uPx; varying float vA;
void main(){
  float y = mod(aD.z + uT * (.12 + aD.w * .1), 4.2) - 2.1;
  float a = aD.x + uT * .06;
  vec4 p = uVP * vec4(cos(a) * aD.y, y, sin(a) * aD.y, 1.);
  gl_Position = p;
  gl_PointSize = (.018 + aD.w * .045) * uPx / p.w;
  vA = smoothstep(2.1, 1.3, abs(y)) * (.35 + aD.w * .5);
}`;
const PFS = `precision mediump float; varying float vA;
void main(){ vec2 c = gl_PointCoord - .5; float d = length(c); gl_FragColor = vec4(1., .82, .55, (1. - smoothstep(.15, .5, d)) * vA); }`;

const prog = (vs, fs) => {
  const mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const loc = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i).name; loc[u] = gl.getUniformLocation(p, u); }
  const na = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); for (let i = 0; i < na; i++) { const a = gl.getActiveAttrib(p, i).name; loc[a] = gl.getAttribLocation(p, a); }
  return {p, loc};
};
const buf = (data, target = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };

let P, S, PT, bP, bN, bU, bI, bQ, bD;
const N_PART = innerWidth < 700 ? 70 : 140;
try {
  P = prog(VS, FS); S = prog(SVS, SFS); PT = prog(PVS, PFS);
  bP = buf(new Float32Array(mesh.p)); bN = buf(new Float32Array(mesh.n)); bU = buf(new Float32Array(mesh.u));
  bI = buf(new Uint16Array(mesh.i), gl.ELEMENT_ARRAY_BUFFER);
  bQ = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const d = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N_PART; i++) d.push(rnd() * 6.283, .85 + rnd() * 1.4, rnd() * 4.2, rnd());
  bD = buf(new Float32Array(d));
} catch (e) { fallback(); return; }
const attr = (loc, b, size) => { if (loc < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); };

/* ---------- temas de color de la marca ---------- */
const THEMES = [
  ['#d1182b', '#f4ede3', '#2f54ff', '#f4ede3'],
  ['#d9ad52', '#f4ede3', '#1b0b0d', '#f4ede3'],
  ['#f5c518', '#1f3fbf', '#d1182b', '#f4ede3']
].map(t => t.map(hex));
let cur = THEMES[0].map(c => c.slice()), goal = THEMES[0];
document.getElementById('v3dThemes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  goal = THEMES[+b.dataset.t];
  document.querySelectorAll('#v3dThemes button').forEach(x => x.setAttribute('aria-pressed', x === b));
  spinKick += 2.2; dirty = true;
});

/* ---------- etiquetas de servicios ancladas en 3D ---------- */
const TAGS = [
  {id:'corte', a: .35, y: .78},
  {id:'fade', a: 1.95, y: .22},
  {id:'combo', a: 3.5, y: -.35},
  {id:'diseno', a: 5.05, y: -.88}
];
TAGS.forEach(t => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'v3d-tag'; b.dataset.s = t.id;
  b.addEventListener('click', e => { e.stopPropagation(); FB.add(t.id); });
  tagsEl.appendChild(b); t.el = b;
});
const relabel = () => TAGS.forEach(t => {
  const i = FB.info(t.id), on = FB.has(t.id);
  t.el.classList.toggle('on', on);
  t.el.innerHTML = `<span class="pl" aria-hidden="true">${on ? '✓' : '+'}</span><span>${i.name}</span><b>${i.price}</b>`;
  t.el.setAttribute('aria-pressed', on);
});
relabel();
window.FB3D = { relabel };
fpsEl.textContent = 'WebGL';

/* ---------- interacción: arrastre con inercia, flechas, scroll ---------- */
let rot = -.5, vel = 0, drag = null, spinKick = 0, dirty = true, scrollP = .5, moved = false;
stage.addEventListener('pointerdown', e => {
  if (e.target.closest('.v3d-tag')) return;
  drag = {x: e.clientX, t: performance.now()}; vel = 0; stage.classList.add('drag');
  stage.setPointerCapture?.(e.pointerId);
});
stage.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, now = performance.now();
  rot += dx * .011; vel = dx * .011 / Math.max(8, now - drag.t) * 16;
  drag.x = e.clientX; drag.t = now; dirty = true;
  if (!moved && Math.abs(dx) > 1) { moved = true; hint.classList.add('gone'); }
});
const end = () => { drag = null; stage.classList.remove('drag'); };
stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
cv.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); vel += (e.key === 'ArrowLeft' ? -1 : 1) * .06; dirty = true; hint.classList.add('gone'); }
});
const onScroll = () => {
  const r = stage.getBoundingClientRect();
  scrollP = clamp(1 - (r.top + r.height / 2) / (innerHeight + r.height / 2), 0, 1);
  dirty = true;
};
addEventListener('scroll', onScroll, {passive:true}); onScroll();

/* ---------- tamaño y visibilidad ---------- */
let W = 1, H = 1, visible = true;
const resize = () => {
  const dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.75 : 2);
  W = stage.clientWidth; H = stage.clientHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); dirty = true;
};
resize();
if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage); else addEventListener('resize', resize);
if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { dirty = true; loop(); } }).observe(stage);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { dirty = true; loop(); } });
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fallback(); running = false; });

/* ---------- render ---------- */
const t0 = performance.now();
let last = t0, tStripe = 0, tPart = 0, running = false;
const easeBack = x => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

const draw = (now) => {
  const intro = RM ? 1 : clamp((now - t0) / 1400, 0, 1);
  const sc = .82 + .18 * easeBack(intro);
  const asp = W / H;
  const dist = asp < .9 ? 7.1 + (.9 - asp) * 5 : 7.2;
  const tilt = RM ? .35 : (1 - scrollP) * 1.5 - .45;
  const eye = [0, tilt * 1.6 + .2, dist], tgt = [0, -.05, 0];
  const VP = mul(persp(.62, asp, .1, 50), lookAt(eye, tgt, [0, 1, 0]));
  const introSpin = RM ? 0 : (1 - easeBack(intro)) * -1.4;
  const M = rotY(rot + introSpin, sc);

  gl.viewport(0, 0, cv.width, cv.height);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  // sombra en el piso
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(S.p); attr(S.loc.aQ, bQ, 2);
  gl.uniformMatrix4fv(S.loc.uVP, false, VP); gl.uniform1f(S.loc.uY, -1.78 * sc); gl.uniform1f(S.loc.uA, .55);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.disableVertexAttribArray(S.loc.aQ);

  // poste
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  gl.useProgram(P.p);
  attr(P.loc.aP, bP, 3); attr(P.loc.aN, bN, 3); attr(P.loc.aU, bU, 3);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
  gl.uniformMatrix4fv(P.loc.uM, false, M); gl.uniformMatrix4fv(P.loc.uVP, false, VP);
  gl.uniform3fv(P.loc.uEye, eye); gl.uniform1f(P.loc.uT, tStripe);
  gl.uniform3fv(P.loc.uC0, cur[0]); gl.uniform3fv(P.loc.uC1, cur[1]); gl.uniform3fv(P.loc.uC2, cur[2]); gl.uniform3fv(P.loc.uC3, cur[3]);
  gl.drawElements(gl.TRIANGLES, mesh.i.length, gl.UNSIGNED_SHORT, 0);
  [P.loc.aP, P.loc.aN, P.loc.aU].forEach(l => gl.disableVertexAttribArray(l));

  // partículas
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false);
  gl.useProgram(PT.p); attr(PT.loc.aD, bD, 4);
  gl.uniformMatrix4fv(PT.loc.uVP, false, VP); gl.uniform1f(PT.loc.uT, tPart); gl.uniform1f(PT.loc.uPx, cv.height / (2 * Math.tan(.31)));
  gl.drawArrays(gl.POINTS, 0, N_PART);
  gl.disableVertexAttribArray(PT.loc.aD); gl.depthMask(true);

  // etiquetas: proyectar su punto 3D a la pantalla
  TAGS.forEach((t, i) => {
    const a = t.a + rot + introSpin, r = 1.18 * sc;
    const wx = Math.cos(a) * r, wz = -Math.sin(a) * r, wy = t.y * sc;
    const c = xform(VP, [wx, wy, wz]);
    const x = (c[0] / c[3] * .5 + .5) * W, y = (.5 - c[1] / c[3] * .5) * H;
    const front = wz / r; // 1 = de frente a la cámara, -1 = detrás del poste
    const hw = t.el.offsetWidth / 2 + 6;
    const k = clamp((front + .35) / .9, 0, 1);
    const appear = RM ? 1 : clamp((now - t0 - 500 - i * 140) / 500, 0, 1);
    t.el.style.transform = `translate(${clamp(x, hw, W - hw)}px, ${y}px) translate(-50%, -50%) scale(${(.78 + .22 * k).toFixed(3)})`;
    t.el.style.opacity = ((.18 + .82 * k) * appear).toFixed(3);
    t.el.style.zIndex = k > .5 ? 2 : 0;
    t.el.style.pointerEvents = k > .45 && appear > .9 ? 'auto' : 'none';
    t.el.tabIndex = k > .45 ? 0 : -1;
  });
};

const loop = () => {
  if (running) return; running = true;
  const tick = now => {
    if (!visible || document.hidden || !running) { running = false; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    // inercia y giro automático lento
    if (!drag) {
      const auto = RM ? 0 : .16;
      vel += (auto * dt - vel) * Math.min(1, dt * 1.6);
      rot += vel + spinKick * dt * (RM ? 0 : 1);
      spinKick *= Math.pow(.02, dt);
    }
    if (!RM) { tStripe += dt * .32; tPart += dt; }
    // transición suave de colores
    let moving = false;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const d = goal[i][j] - cur[i][j]; if (Math.abs(d) > .002) { cur[i][j] += d * Math.min(1, dt * 6); moving = true; } else cur[i][j] = goal[i][j]; }
    const animating = !RM || drag || Math.abs(vel) > .0005 || moving || now - t0 < 1600;
    if (animating || dirty) { draw(now); dirty = false; }
    requestAnimationFrame(tick);
  };
  last = performance.now();
  requestAnimationFrame(tick);
};
loop();
})();
