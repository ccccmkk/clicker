// 저장과 랭킹. 표를 직접 만지지 않고 서버 함수(ck_*)만 부른다. 내 열쇠(cookie_user_id)는 랭킹에 나가지 않는다
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_GAMES_URL || 'https://jolaonlxlmnrqdusxjla.supabase.co'
const KEY = process.env.NEXT_PUBLIC_SUPABASE_GAMES_KEY || 'sb_publishable_PpfXfhApmleTWvJ20Fwd0A_5c2Uz2Ky'
const LOCAL_KEY = 'cookie_game_state'

export type GameState = {
  user_id: string; nickname: string; cookies: number; total_clicks: number; total_cookies: number
  upgrades: Record<string, number>; click_upgrades: Record<string, number>
  cps_estimate?: number; click_power?: number; defense_power: number; golden?: number; at?: number
}
export type RankEntry = { pid: string; nickname: string; cookies: number; total_cookies: number; cps: number; click_power: number; defense: number }
export type LogEntry = { id: number; mine: boolean; amount: number; nickname: string; created_at: string }

async function rpc<T>(fn: string, body: object): Promise<T> {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 6000)
  try {
    const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal })
    if (!r.ok) throw new Error(String(r.status))
    return (await r.json()) as T
  } finally { clearTimeout(t) }
}
export function userKey(): string {
  try {
    let id = localStorage.getItem('cookie_user_id')
    if (!id || id.length < 20) { id = crypto.randomUUID(); localStorage.setItem('cookie_user_id', id) }
    return id
  } catch { return crypto.randomUUID() }
}
export function loadLocal(): GameState | null { try { const r = localStorage.getItem(LOCAL_KEY); return r ? JSON.parse(r) : null } catch { return null } }
export function saveLocal(s: GameState) { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(s)) } catch {} }

type Row = { pid: string; nickname: string; cookies: number; total_cookies: number; total_clicks: number; upgrades: Record<string, number>; click_upgrades: Record<string, number>; extra: { golden?: number }; defense: number; revenge: Record<string, number>; updated_at: string; regen: number }
export async function loadRemote(key: string): Promise<{ ok: boolean; row: Row | null }> { try { return { ok: true, row: await rpc<Row | null>('ck_load', { p_key: key }) } } catch { return { ok: false, row: null } } }
export async function saveRemote(key: string, s: GameState): Promise<{ pid: string; lost: number; broken: number } | null> {
  try {
    return await rpc('ck_save', { p_key: key, p: { nickname: s.nickname, cookies: Math.floor(s.cookies), total_cookies: Math.floor(s.total_cookies), total_clicks: s.total_clicks, upgrades: s.upgrades, click_upgrades: s.click_upgrades, extra: { golden: s.golden || 0 }, cps: Math.floor(s.cps_estimate || 0), click_power: Math.floor(s.click_power || 1), defense: Math.floor(s.defense_power) } })
  } catch { return null }
}
export async function fetchRanking(): Promise<RankEntry[] | null> { try { return await rpc('ck_rank', {}) } catch { return null } }
export async function fetchLog(key: string): Promise<LogEntry[]> { try { return await rpc('ck_log', { p_key: key }) } catch { return [] } }
export async function breakShield(key: string, target: string): Promise<{ ok: boolean; defense?: number }> { try { return await rpc('ck_break', { p_key: key, p_target: target }) } catch { return { ok: false } } }
export async function stealCookies(key: string, target: string): Promise<{ ok: boolean; amount?: number; reason?: string }> { try { return await rpc('ck_steal', { p_key: key, p_target: target }) } catch { return { ok: false, reason: 'error' } } }
