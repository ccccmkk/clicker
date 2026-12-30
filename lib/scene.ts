// @ts-nocheck
// 쿠키 화면: 도트 하나하나를 정육면체로 세운 쿠키와 그 아래 마을
import { T, load, cut, tex, cells, sprite, shadow, glow, Cubes, Rings, engine } from './hd'
import { Fx, CALM, SND, clamp, rnd, pick } from './kit'
import { THINGS, COOKIE_SKINS, BG_THEMES } from './gameLogic'

function voxel(c, size, gold) { // 가장자리일수록 얇고 가운데일수록 두꺼운 입체
  const n = c.width, d = c.getContext('2d').getImageData(0, 0, n, n).data, on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && d[(y * n + x) * 4 + 3] > 99, P = []
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (!on(x, y)) continue; let r = 1; out: for (; r < 13; r++) for (let a = 0; a < 16; a++) if (!on(Math.round(x + Math.cos(a * .3927) * r), Math.round(y + Math.sin(a * .3927) * r))) break out; P.push([x, y, r]) }
  const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), P.length), o = new T.Object3D(), k = new T.Color(), u = size / n
  P.forEach(([x, y, r], i) => { const z = Math.sqrt(1 - (1 - Math.min(r, 13) / 13) ** 2) * size * .19 + u * 2; o.position.set((x - n / 2 + .5) * u, (n / 2 - y - .5) * u, 0); o.scale.set(u * 1.02, u * 1.02, z * 2); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const q = (y * n + x) * 4; k.setRGB(d[q] / 255, d[q + 1] / 255, d[q + 2] / 255, T.SRGBColorSpace); if (gold) { const l = (d[q] * .5 + d[q + 1] * .4 + d[q + 2] * .1) / 200; k.setRGB(Math.min(1, l * 1.3), Math.min(1, l * .95), l * l * .35, T.SRGBColorSpace) } m.setColorAt(i, k) })
  m.frustumCulled = false; return m
}
export async function makeScene(cv, ov, base, api) {
  const { scene, cam, r: gl } = engine(cv, 0), og = ov.getContext('2d'), fx = new Fx()
  const [ic, ib, it] = await Promise.all(['cookies', 'build', 'things'].map(n => load(`${base}/img/${n}.png`))), CK = cells(ic, 64), BD = cells(ib, 48), TH = {}; const th = cells(it, 32); THINGS.forEach((n, i) => TH[n] = th[i])
  scene.add(new T.HemisphereLight(0xffffff, 0xa07890, 2.1)); const sun = new T.DirectionalLight(0xfff0d8, 2.2); sun.position.set(-4, 6, 8); scene.add(sun); const rim = new T.PointLight(0xffd060, 0, 9, 1.2); rim.position.set(0, .4, 2.4); scene.add(rim)
  cam.fov = 34; cam.position.set(0, .7, 9); const back = new T.Group(), town = new T.Group(), ck = new T.Group(), cur = new T.Group(); scene.add(back, town, ck, cur); ck.position.y = .42
  const halo = glow(5.2, 0xffe0a0, .4); halo.position.set(0, .42, -1); scene.add(halo); const cubes = new Cubes(scene, 420), rings = new Rings(scene)
  let mesh = null, skin = null, gold = null, deco = [], hands = [], sig = '', sq = 0, sv = 0, spin = 0, px = 0, py = 0, tx = 0, ty = 0, last = 0, dead = false, K = 2, ground = null, hit = 0
  const free = g => { g.traverse(m => { m.material?.dispose?.(); if (m.isInstancedMesh) m.dispose() }); g.clear() }
  const setSkin = id => { skin = COOKIE_SKINS.find(s => s.id === id) || COOKIE_SKINS[0]; free(ck); mesh = voxel(CK[skin.icon], 2.75); ck.add(mesh); sq = .4; spin = CALM.matches ? 0 : 6.283 }
  const setBg = id => { const b = BG_THEMES.find(s => s.id === id) || BG_THEMES[0]; free(back); deco = b.deco.map(([n, x, y, z, s], i) => { const m = sprite(TH[n], s, 1); m.b = [x, y, z, i * 1.7, n]; m.u.tint.value.setScalar(.62 + .06 * (6 + z)); back.add(m); return m }); if (ground) { scene.remove(ground); ground.material.dispose() } ground = new T.Mesh(new T.CylinderGeometry(9, 9, 1, 40), new T.MeshLambertMaterial({ color: b.ground })); ground.position.set(0, -2.32, -5.2); scene.add(ground) }
  const sync = up => { // 산 만큼 마을에 건물이 선다
    const ids = ['grandma', 'farm', 'mine', 'factory', 'bank', 'temple'], n = Math.min(10, up.cursor || 0), k = n + '|' + ids.map(i => Math.min(3, up[i] || 0)).join(); if (k === sig) return; const first = !sig; sig = k
    free(cur); hands = Array.from({ length: n }, (_, i) => { const m = sprite(BD[0], .62, 1); m.i = i; cur.add(m); return m })
    const had = new Map(town.children.map(m => [m.k, m.p])); free(town); const L = []; ids.forEach((id, j) => { for (let i = 0; i < Math.min(3, up[id] || 0); i++) L.push([j + 1, i, id + i]) }); L.sort((a, b) => a[1] - b[1] || a[0] - b[0])
    const slots = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) slots.push([(c - 2.5) * .92 * (1 + r * .22) + (r % 2 ? .46 : 0), 1.4 - r * 1.5, r]); slots.sort((a, b) => a[2] - b[2] || Math.abs(a[0]) - Math.abs(b[0]))
    L.forEach(([b, , key], i) => { const s = slots[i]; if (!s) return; const m = sprite(BD[b], b === 1 ? .8 : .94, 1.02); m.position.set(s[0], -1.86, s[1]); m.k = key; m.p = had.get(key) ?? (first ? 1 : 0); if (!m.p) { cubes.spray(s[0], -1.6, s[1], 12, ['#fff', '#fff3a0'], 1.4, .07) } m.b = b; const h = shadow(.4); h.position.set(0, .02, 0); town.add(m) })
  }
  const scr = v => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * ov.width / K, (1 - q.y) / 2 * ov.height / K] }
  const local = (X, Y) => { const b = cv.getBoundingClientRect(); return [(X - b.left) / b.width * 2 - 1, 1 - (Y - b.top) / b.height * 2, X - b.left, Y - b.top] }
  const onMove = e => { const [x, y] = local(e.clientX, e.clientY); tx = clamp(x, -1, 1); ty = clamp(y, -1, 1) }
  const onDown = e => {
    const [x, y, X, Y] = local(e.clientX, e.clientY), d = devicePixelRatio || 1, mx = X * d / K, my = Y * d / K; tx = x; ty = y
    if (gold) { const [a, b] = scr(gold.position); if (Math.hypot(a - mx, b - my) < 34 * (d / K)) { const p = gold.position; cubes.spray(p.x, p.y, p.z, 60, ['#ffd93c', '#fff3a0', '#fff', '#c77a14'], 4, .1, { up: 2.5, l: 1.2, b: 0 }); fx.hit(.7); fx.flash('#ffd93c', .5); const g = gold; scene.remove(g); g.children[0].dispose(); gold = null; api.golden(); return } }
    const [cx, cy] = scr(ck.position), [ex] = scr(new T.Vector3(1.6, .42, 0)); if (Math.hypot(cx - mx, cy - my) > ex - cx) return
    const h = api.click(), v = new T.Vector3(x, y, .5).unproject(cam).sub(cam.position).normalize(), t = (1.1 - cam.position.z) / v.z, wx = cam.position.x + v.x * t, wy = cam.position.y + v.y * t; if (!h) return
    sv = -6 - h.heat * 4; hit = .12; const n = h.crit ? 34 : 5 + Math.round(h.heat * 9); cubes.spray(wx, wy, 1.1, n, skin.crumbs, h.crit ? 4 : 2, h.crit ? .12 : .085, { up: h.crit ? 2.5 : 1.4, dz: 1, b: 0, l: .8 })
    const c = h.crit ? '#ffec74' : h.mult > 1.05 ? '#ffc048' : '#ffffff'; fx.text(mx + rnd(-8, 8), my - 14, '+' + h.text, c, h.crit)
    if (h.crit) { spin += CALM.matches ? 0 : 6.283; fx.hit(.6); fx.flash('#fff', .3); for (let i = 0; i < 2; i++) rings.add(0, .42, 0, 2.4 + i, 0xffec74, .5) } else fx.hit(.05 + h.heat * .16, x * -.4, y * .3)
  }
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove)
  const golden = () => { if (gold) return; gold = new T.Group(); gold.add(voxel(cut(it, 0, 0, 1).width ? CK[0] : CK[0], .95, true)); const g = glow(2, 0xffe060, .6); g.position.z = -.4; gold.add(g); gold.s = Math.random() * 6; gold.t = 0; gold.side = Math.random() < .5 ? -1 : 1; scene.add(gold); SND.bell(); SND.magic() }
  const E = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)); let poke = 0
  function frame(now) {
    if (dead) return; requestAnimationFrame(frame); const raw = Math.min(.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return; const dt = fx.tick(raw), t = now / 1000, st = api.state(), half = Math.tan(cam.fov * Math.PI / 360)
    // 용수철로 눌렸다 튀어나오는 쿠키
    sv += (-sq * 420 - sv * 17) * dt; sq = clamp(sq + sv * dt, -.3, .3); hit = Math.max(0, hit - dt); spin = E(spin, 0, 5, dt); px = E(px, tx, 7, dt); py = E(py, ty, 7, dt); const f = st.frenzy > 0
    ck.scale.set(1 + sq * .75, 1 + sq * .75, 1 - sq); ck.rotation.set(-py * .22 + Math.sin(t * .9) * .05, px * .38 + Math.sin(t * .7) * .22 + spin, Math.sin(t * .5) * .06 + (f ? Math.sin(t * 24) * .03 : 0)); ck.position.y = .42 + Math.sin(t * 1.3) * .05; rim.intensity = st.heat * 14 + (f ? 14 : 0) + hit * 60; if (f) rim.color.setHSL(t * .5 % 1, .9, .6); else rim.color.set(0xffa040); halo.material.opacity = .28 + st.heat * .3 + (f ? .25 : 0); halo.scale.setScalar(5 + st.heat * 1.4 + Math.sin(t * 3) * .15); halo.material.color.copy(f ? rim.color : rim.color.clone().set(0xffe0a0))
    for (const m of deco) { const [x, y, z, p, n] = m.b, D = 9 - z, w = half * D * cam.aspect, h = half * D; m.position.set(x * w - px * z * .12, y * h + .5 + Math.sin(t * .8 + p) * .06 - m.size / 2, z); if (n === 'gear') { m.rotation.z = t * .4 * (p % 2 > 1 ? 1 : -1); m.geometry = m.geometry } if (n === 'butterfly') { m.pose(Math.abs(Math.cos(t * 7)) * .8 + .2, 1); m.position.x += Math.sin(t * .6) * .8 } if (n === 'spark' || n === 'stars') m.pose(.85 + Math.sin(t * 3 + p) * .2, .85 + Math.sin(t * 3 + p) * .2); if (n === 'cloud' || n === 'smoke' || n === 'ufo') m.position.x += Math.sin(t * .25 + p) * .7 }
    if ((poke += dt) > 1) poke -= 1; hands.forEach((m, i) => { const a = i / hands.length * 6.283 + t * .25, k = clamp(1 - Math.abs(poke - i / Math.max(1, hands.length)) * 7, 0, 1), R = 1.98 - k * .3; m.position.set(Math.cos(a) * R - Math.sin(a) * 0, ck.position.y + Math.sin(a) * R, .35); m.rotation.z = a + Math.PI / 2; m.position.x += Math.sin(m.rotation.z) * .31; m.position.y -= Math.cos(m.rotation.z) * .31 })
    for (const m of town.children) { m.p = Math.min(1, m.p + dt * 3); const q = m.p < 1 ? Math.sin(m.p * Math.PI / 2) * (1 + .35 * Math.sin(m.p * Math.PI)) : 1, b = m.b === 1 ? Math.sin(t * 5 + m.position.x * 9) * .04 : m.b === 4 ? Math.sin(t * 9 + m.position.x) * .015 : 0; m.pose(q * (1 - b), q * (1 + b)) }
    if (gold) { gold.t += dt; const w = half * 8 * cam.aspect * .72; gold.position.set(Math.sin(t * .8 + gold.s) * w, .5 + Math.sin(t * 1.7 + gold.s) * 1.3, 1.7); gold.children[0].rotation.y = t * 3; const s = gold.t < .3 ? gold.t / .3 : gold.t > 9 ? Math.max(.01, 10 - gold.t) : 1; gold.scale.setScalar(s); if (Math.random() < dt * 14) cubes.add(gold.position.x, gold.position.y, 1.6, rnd(-.4, .4), rnd(-.2, .6), 0, .06, pick(['#ffd93c', '#fff']), .7, 1.5, 0); if (gold.t > 10) { scene.remove(gold); gold.children[0].dispose(); gold = null } }
    if (f && Math.random() < dt * 26) cubes.add(rnd(-3, 3), 3.4, rnd(-2, 1), 0, -1.4, 0, .2, pick(skin.crumbs), 2.6, 1.4, 0)
    cubes.tick(dt); rings.tick(dt); rings.a.forEach(o => o.m.rotation.x = 0); const sh = fx.sh * .012, W = cam.aspect < 1 ? 1.16 : 1; cam.position.set(px * .25 + (Math.random() - .5) * sh, .7 + py * .12 + (Math.random() - .5) * sh, 9 * W * (1 - fx.zoom)); cam.lookAt(0, .02, 0); gl.render(scene, cam)
    const d = devicePixelRatio || 1, b = ov.getBoundingClientRect(), w = b.width * d | 0, h = b.height * d | 0; if (ov.width !== w || ov.height !== h) { ov.width = w; ov.height = h } K = Math.max(1, d * 1.5); og.clearRect(0, 0, w, h); fx.texts(og, x => x * K, y => y * K, K); if (fx.fl > 0) { og.globalAlpha = fx.fl; og.fillStyle = fx.fc; og.fillRect(0, 0, w, h); og.globalAlpha = 1 }
  }
  requestAnimationFrame(frame)
  return { setSkin, setBg, sync, golden, hasGold: () => !!gold, dispose() { dead = true; cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); gl.dispose() } }
}
