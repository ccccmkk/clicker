// 게임 상태와 규칙. 화면은 이 값을 읽기만 한다
import { UPGRADES, CLICK_UPGRADES, getCost, getTotalCps, getClickPower, formatNumber, type Upgrade, type ClickUpgrade } from './gameLogic'
import { SND, achieve, toast, esc, buzz } from './kit'
import { UNI } from './uni'
import * as db from './supabase'

export const G = {
  key: '', pid: '', nick: '', cookies: 0, total: 0, clicks: 0, golden: 0, defense: 0, up: {} as Record<string, number>, ck: {} as Record<string, number>, revenge: {} as Record<string, number>,
  heat: 0, frenzy: 0, combo: 0, net: 'wait' as 'wait' | 'on' | 'off', ready: false, last: Date.now(), offline: 0,
}
export const cps = () => getTotalCps(G.up) * (G.frenzy > 0 ? 7 : 1)
export const power = () => getClickPower(G.ck) + getTotalCps(G.up) * 0.01
const snap = (): db.GameState => ({ user_id: G.key, nickname: G.nick || '익명의 제빵사', cookies: G.cookies, total_cookies: G.total, total_clicks: G.clicks, upgrades: G.up, click_upgrades: G.ck, defense_power: G.defense, golden: G.golden, cps_estimate: getTotalCps(G.up), click_power: power(), at: Date.now() })
const add = (n: number) => { G.cookies += n; G.total += n }

export async function init() {
  G.key = db.userKey(); const l = db.loadLocal(), take = (s: Partial<db.GameState>) => { G.cookies = +(s.cookies || 0); G.total = +(s.total_cookies || 0); G.clicks = +(s.total_clicks || 0); G.up = s.upgrades || {}; G.ck = s.click_upgrades || {}; G.defense = +(s.defense_power || 0); G.golden = +(s.golden || 0) }
  let at = l?.at || 0; if (l) take(l); try { G.nick = localStorage.getItem('cookie_nickname') || '' } catch {}
  const r = await db.loadRemote(G.key); G.net = r.ok ? 'on' : 'off'
  if (r.row) { G.pid = r.row.pid; G.revenge = r.row.revenge || {}; if (+r.row.total_cookies >= G.total) { take({ ...r.row, defense_power: r.row.defense, golden: r.row.extra?.golden }); at = Math.max(at, Date.parse(r.row.updated_at)) } if (!G.nick && r.row.nickname !== '익명의 제빵사') G.nick = r.row.nickname; if (r.row.regen > 0) setTimeout(() => toast(`<span>오늘의 방어막<b>+${formatNumber(r.row!.regen)}</b></span>`), 1500) }
  const away = at ? Math.min(28800, (Date.now() - at) / 1000) : 0, c = getTotalCps(G.up); if (away > 60 && c > 0) { G.offline = away; add(c * away * .5) }
  G.last = Date.now(); G.ready = true
}
export function setNick(n: string) { G.nick = n.trim().slice(0, 16) || '익명의 제빵사'; try { localStorage.setItem('cookie_nickname', G.nick) } catch {} save() }
let saving = false
export async function save() {
  if (!G.ready) return; db.saveLocal(snap()); if (saving || !G.nick) return; saving = true; const r = await db.saveRemote(G.key, snap()); saving = false; G.net = r ? 'on' : 'off'; if (!r) return
  G.pid = r.pid; if (r.lost > 0) { G.cookies = Math.max(0, G.cookies - r.lost); toast(`<i class="t i-thief"></i><span>도둑이 다녀갔다<b>-${formatNumber(r.lost)}</b></span>`); SND.down() } if (r.broken > 0) G.defense = Math.max(0, G.defense - r.broken)
}
export function tick() {
  const n = Date.now(), dt = Math.min(3600, (n - G.last) / 1000); G.last = n; if (!G.ready) return; add(cps() * dt); G.heat = Math.max(0, G.heat - dt * (.22 + G.heat * .25)); if (G.frenzy > 0) G.frenzy = Math.max(0, G.frenzy - dt); SND.heat = G.frenzy > 0 ? 2 : G.heat > .5 ? 1 : 0
  for (const [v, id, name, c] of [[1e4, 't4', '쿠키 1만 개', 5], [1e8, 't8', '쿠키 1억 개', 15], [1e12, 't12', '쿠키 1조 개', 40]] as const) if (G.total >= v && !UNI.has('clicker', id)) achieve('clicker', id, name, c)
}
export function click() {
  if (!G.ready) return null; G.heat = Math.min(1, G.heat + .055); G.clicks++; G.defense = Math.min(50000, G.defense + 1); const crit = Math.random() < .035, mult = 1 + G.heat, v = power() * mult * (crit ? 10 : 1) * (G.frenzy > 0 ? 7 : 1); add(v); G.combo = G.heat > .3 ? G.combo + 1 : 0
  if (crit) { SND.crit(); buzz(30); achieve('clicker', 'crit', '첫 대박 클릭', 5) } else { SND.tone((300 + G.heat * 420) * (.96 + Math.random() * .08), 0, .07, .22, 'triangle', 170); SND.hiss(0, .03, .22, 2600); buzz(7 + Math.round(G.heat * 8)) } if (G.clicks === 1000) achieve('clicker', 'c1k', '1,000번 클릭', 10); if (G.clicks === 10000) achieve('clicker', 'c10k', '1만 번 클릭', 40)
  return { crit, mult, heat: G.heat, text: formatNumber(v) }
}
export function golden() {
  G.golden++; achieve('clicker', 'gold1', '황금 쿠키 잡기', 10); if (G.golden >= 30) achieve('clicker', 'gold30', '황금 쿠키 30개', 40); SND.fanfare(); buzz([30, 30, 60])
  if (Math.random() < .4) { G.frenzy = 15; toast('<span>쿠키 광란!<b>15초 동안 7배</b></span>') } else { const b = Math.max(50, Math.floor(G.cookies * .07 + getTotalCps(G.up) * 60)); add(b); toast(`<span>황금 쿠키<b>+${formatNumber(b)}</b></span>`) }
}
export function price(u: Upgrade | ClickUpgrade, own: number, n: number): [number, number] { // n이 0이면 살 수 있는 만큼
  let sum = 0, k = 0; while (k < (n || 500)) { const c = getCost(u, own + k); if (!n && k && sum + c > G.cookies) break; sum += c; k++; if (!n && sum > G.cookies) break } return [sum, k]
}
export function buy(kind: 'auto' | 'click', id: string, n: number) {
  const L: (Upgrade | ClickUpgrade)[] = kind === 'auto' ? UPGRADES : CLICK_UPGRADES, bag = kind === 'auto' ? G.up : G.ck, u = L.find(x => x.id === id)!, [c, k] = price(u, bag[id] || 0, n); if (G.cookies < c) { SND.no(); return false }
  G.cookies -= c; const nx = { ...bag, [id]: (bag[id] || 0) + k }; if (kind === 'auto') G.up = nx; else G.ck = nx; SND.coin(L.indexOf(u)); buzz(15); if (id === 'temple') achieve('clicker', 'temple', '신전 세우기', 30); if (id === 'factory') achieve('clicker', 'factory', '공장 세우기', 15); return true
}
export async function attack(e: db.RankEntry): Promise<{ defense?: number; stole?: number; msg: string }> {
  if (e.defense > 0) { const r = await db.breakShield(G.key, e.pid); if (!r.ok) { SND.no(); return { msg: '공격이 닿지 않았다' } } SND.hit(.8); return { defense: r.defense, msg: `방어막 ${formatNumber(r.defense || 0)} 남음` } }
  const r = await db.stealCookies(G.key, e.pid); if (r.ok && r.amount) { add(0); G.cookies += +r.amount; SND.fanfare(); achieve('clicker', 'steal', '첫 쿠키 도둑질', 10); return { stole: +r.amount, msg: `${esc(e.nickname)}의 쿠키 ${formatNumber(+r.amount)}개를 훔쳤다` } }
  SND.no(); return { msg: ({ daily_limit: '오늘은 더 훔칠 수 없다', empty: '훔칠 쿠키가 없다', shields_up: '아직 방어막이 있다' } as Record<string, string>)[r.reason || ''] || '훔치지 못했다' }
}
