'use client'

import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { UPGRADES, CLICK_UPGRADES, COOKIE_SKINS, BG_THEMES, getTotalCps, formatNumber } from '@/lib/gameLogic'
import { G, init, tick, click, golden, buy, price, power, cps, save, setNick, attack } from '@/lib/store'
import { fetchRanking, fetchLog, type RankEntry, type LogEntry } from '@/lib/supabase'
import { SND, toast, setHTML } from '@/lib/kit'
import { UNI } from '@/lib/uni'

const BASE = process.env.NEXT_PUBLIC_BASE ?? '/clicker'
const SONG = { bpm: 118, bass: [130.8, 110, 87.3, 98], arp: [0, 4, 7, 11, 7, 4, 12, 7] }
const T = ({ n, s }: { n: string; s?: boolean }) => <i className={`t i-${n}${s ? ' s' : ''}`} />
const Cookie = ({ i, s }: { i: number; s?: boolean }) => <i className={`c${s ? ' s' : ''}`} style={{ backgroundPosition: `${i * 20}% 0` }} />
type Tab = 'auto' | 'click' | 'rank' | 'skin' | 'stat'
const TABS: [Tab, string][] = [['auto', '건물'], ['click', '클릭'], ['rank', '랭킹'], ['skin', '꾸미기'], ['stat', '기록']]

export default function ClickerGame() {
  const [, draw] = useReducer((x: number) => x + 1, 0)
  const cv = useRef<HTMLCanvasElement>(null), ov = useRef<HTMLCanvasElement>(null), scene = useRef<any>(null)
  const [tab, setTab] = useState<Tab>('auto'), [n, setN] = useState(1), [ready, setReady] = useState(false), [open, setOpen] = useState(false), [nick, setNickInput] = useState(''), [cfg, setCfg] = useState(false), [nogl, setNogl] = useState(false), [edit, setEdit] = useState(false)
  const [rank, setRank] = useState<RankEntry[] | null>(null), [log, setLog] = useState<LogEntry[]>([]), [skin, setSkin] = useState('cookie'), [bg, setBg] = useState('home')

  const loadRank = useCallback(async () => { setRank((await fetchRanking()) ?? null); setLog(await fetchLog(G.key)) }, [])
  useEffect(() => {
    let dead = false; const sk = localStorage.getItem('cookie_skin') || 'cookie', b = localStorage.getItem('cookie_bg') || 'home'; setSkin(sk); setBg(b)
    init().then(async () => {
      if (dead) return; setNickInput(G.nick); setReady(true)
      try { const { makeScene } = await import('@/lib/scene'); const s = await makeScene(cv.current, ov.current, BASE, { click, golden, state: () => G }); if (dead) return s.dispose(); s.setSkin(sk); s.setBg(b); s.sync(G.up); scene.current = s; (window as any).DBG = { G, s } } catch (e) { console.error(e); setNogl(true) }
    })
    const a = setInterval(() => { tick(); draw() }, 100), c = setInterval(save, 6000), hide = () => { if (document.hidden) save() }
    let g: ReturnType<typeof setTimeout>; const plan = () => { g = setTimeout(() => { if (!document.hidden) scene.current?.golden(); plan() }, 40000 + Math.random() * 50000) }; plan()
    document.addEventListener('visibilitychange', hide); window.addEventListener('pagehide', save)
    return () => { dead = true; clearInterval(a); clearInterval(c); clearTimeout(g); document.removeEventListener('visibilitychange', hide); window.removeEventListener('pagehide', save); scene.current?.dispose() }
  }, [])
  useEffect(() => { if (tab !== 'rank' || !open) return; save().then(loadRank); const p = setInterval(loadRank, 15000); return () => clearInterval(p) }, [tab, open, loadRank])

  const start = () => { setNick(nick); setOpen(true); SND.up(); SND.play(SONG); if (G.offline) { const c = getTotalCps(G.up) * G.offline * .5; setTimeout(() => toast(`<span>자리를 비운 동안<b>+${formatNumber(c)}</b></span>`), 700); G.offline = 0 } }
  const purchase = (k: 'auto' | 'click', id: string) => { if (buy(k, id, n)) { scene.current?.sync(G.up); draw() } }
  const pickSkin = (id: string) => { setSkin(id); localStorage.setItem('cookie_skin', id); scene.current?.setSkin(id); SND.magic() }
  const pickBg = (id: string) => { setBg(id); localStorage.setItem('cookie_bg', id); scene.current?.setBg(id); SND.magic() }
  const hit = async (e: RankEntry) => { const r = await attack(e); toast(`<span>${r.msg}</span>`); setRank(p => p?.map(x => x.pid === e.pid ? { ...x, defense: r.defense ?? x.defense, cookies: x.cookies - (r.stole || 0) } : x) ?? p); if (r.stole) fetchLog(G.key).then(setLog) }
  const call = () => { if (scene.current?.hasGold()) return; if (UNI.spend('clicker', 15)) { scene.current?.golden(); draw() } else SND.no() }

  const theme = BG_THEMES.find(x => x.id === bg) ?? BG_THEMES[0], sk = COOKIE_SKINS.find(x => x.id === skin) ?? COOKIE_SKINS[0], mult = (1 + G.heat) * (G.frenzy > 0 ? 7 : 1)
  const shop = (k: 'auto' | 'click') => (k === 'auto' ? UPGRADES : CLICK_UPGRADES).map((u, i, L) => {
    const bag = k === 'auto' ? G.up : G.ck, own = bag[u.id] || 0, [c, m] = price(u, own, n), ok = G.cookies >= c, hidden = own === 0 && i > 0 && !(bag[L[i - 1].id] || 0) && G.total < u.baseCost * .4
    const gain = 'baseCps' in u ? `초당 +${u.baseCps * m < 100 ? +(u.baseCps * m).toFixed(1) : formatNumber(u.baseCps * m)}` : `클릭 +${formatNumber(u.baseClickPower * m)}`
    return <button key={u.id} className={`card px${ok ? '' : ' no'}`} disabled={hidden} onClick={() => purchase(k, u.id)} style={{ '--v': Math.min(1, G.cookies / c) } as React.CSSProperties}>
      {k === 'auto' ? <i className={`b${hidden ? ' dark' : ''}`} style={{ backgroundPosition: `${i / 6 * 100}% 0` }} /> : <i className={`t i-c${i + 1}${hidden ? ' dark' : ''}`} />}
      <span><b>{hidden ? '???' : u.name}{own > 0 && <em>{own}</em>}</b><small>{hidden ? '쿠키를 더 모으면 보인다' : gain}</small></span>
      <strong><Cookie i={sk.icon} s />{formatNumber(c)}{n !== 1 && !hidden && <small>{m}개</small>}</strong>
    </button>
  })

  return (
    <main>
      <section id="top" style={{ background: `linear-gradient(${theme.sky})` }}>
        <canvas ref={cv} id="cv" aria-label="쿠키. 눌러서 굽는다" /><canvas ref={ov} id="ov" aria-hidden />
        {G.frenzy > 0 && <div id="frenzy" />}
        <div id="count"><b>{formatNumber(G.cookies)}</b><span>초당 {cps() < 10 ? cps().toFixed(1) : formatNumber(cps())}</span></div>
        <div id="who"><button onClick={() => { setNickInput(G.nick); setEdit(true) }}>{G.nick || '이름 없음'}</button><button className="ib" onClick={() => { setCfg(true); SND.open() }}>설정</button></div>
        <div id="heat" className={G.heat > .9 ? 'max' : ''}><i style={{ width: `${G.heat * 100}%` }} /><b>{G.frenzy > 0 ? `광란 ${Math.ceil(G.frenzy)}초` : '열기'} ×{mult.toFixed(1)}</b></div>
        {nogl && <button id="flat" onClick={() => click()}><Cookie i={sk.icon} /><span>3D 화면을 쓸 수 없어서 간단한 쿠키로 바꿨어</span></button>}
      </section>
      <section id="low">
        <nav role="tablist">{TABS.map(([id, name]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => { setTab(id); SND.tap() }}>{name}</button>)}</nav>
        <div id="list" key={tab}>
          {(tab === 'auto' || tab === 'click') && <><div className="amt">{[1, 10, 0].map(k => <button key={k} aria-pressed={n === k} onClick={() => { setN(k); SND.tap() }}>{k ? `${k}개씩` : '살 수 있는 만큼'}</button>)}</div>{shop(tab)}
            {tab === 'click' && <button className="card px uc" onClick={call} disabled={UNI.balance < 15}><i className="uni" /><span><b>황금 쿠키 부르기</b><small>유니코인 {UNI.balance.toLocaleString()}개 보유</small></span><strong><i className="uni s" />15</strong></button>}</>}
          {tab === 'rank' && <><div className="px me"><T n="shieldk" /><span><b>내 방어막 {formatNumber(G.defense)}</b><small>쿠키를 누를 때마다 하나씩 쌓인다</small></span></div>
            {!rank ? <p className="msg">{G.net === 'off' ? '랭킹 서버에 연결하지 못했어. 기록은 이 기기에 저장되고 있어' : '불러오는 중'}</p> : rank.length === 0 ? <p className="msg">아직 아무도 없어</p> : rank.map((e, i) => { const me = e.pid === G.pid, rv = G.revenge[e.pid]; return <div key={e.pid} className={`px row${me ? ' me' : ''}`}><b className={`no no${i + 1}`}>{i + 1}</b><span><b>{e.nickname}{rv ? <em>복수 ×{rv}</em> : null}</b><small>{formatNumber(+e.total_cookies)}개 · 초당 {formatNumber(+e.cps)}</small></span>{me ? <small>나</small> : <button className={`btn ${e.defense > 0 ? 'dark' : 'red'}`} onClick={() => hit(e)}>{e.defense > 0 ? <><T n="shieldk" s />{formatNumber(e.defense)}</> : <><T n="thief" s />훔치기</>}</button>}</div> })}
            {log.length > 0 && <><h3>지난 일</h3>{log.slice(0, 10).map(l => <p key={l.id} className={`log${l.mine ? ' win' : ''}`}>{l.mine ? `${l.nickname}에게서 ${formatNumber(+l.amount)}개를 훔쳤다` : `${l.nickname}이(가) ${formatNumber(+l.amount)}개를 훔쳐 갔다`}</p>)}</>}</>}
          {tab === 'skin' && <><h3>쿠키</h3><div className="grid">{COOKIE_SKINS.map(s => { const ok = G.total >= s.unlockAt; return <button key={s.id} className={`px tile${skin === s.id ? ' on' : ''}`} disabled={!ok} onClick={() => pickSkin(s.id)}><Cookie i={s.icon} /><b>{ok ? s.name : <><T n="lock" s />{formatNumber(s.unlockAt)}</>}</b></button> })}</div>
            <h3>배경</h3><div className="grid">{BG_THEMES.map(s => { const ok = G.total >= s.unlockAt; return <button key={s.id} className={`px tile${bg === s.id ? ' on' : ''}`} style={{ background: `linear-gradient(${s.sky})` }} disabled={!ok} onClick={() => pickBg(s.id)}><T n={s.icon} /><b>{ok ? s.name : <><T n="lock" s />{formatNumber(s.unlockAt)}</>}</b></button> })}</div></>}
          {tab === 'stat' && <dl>{[['지금까지 구운 쿠키', formatNumber(G.total)], ['한 번 누르면', formatNumber(power())], ['누른 횟수', G.clicks.toLocaleString()], ['잡은 황금 쿠키', G.golden.toLocaleString()], ['유니코인', UNI.balance.toLocaleString()], ['저장', G.net === 'on' ? '서버에 저장됨' : '이 기기에 저장됨']].map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
        </div>
      </section>
      {cfg && <div id="cfg" onClick={e => e.target === e.currentTarget && setCfg(false)}><div className="px" role="dialog" aria-modal="true"><h2>설정</h2><div dangerouslySetInnerHTML={{ __html: setHTML() }} /><button className="btn gold" onClick={() => { setCfg(false); SND.shut() }}>돌아가기</button></div></div>}
      {(!open || edit) && <div id="title" className={edit ? 'ed' : ''}>
        {!edit && <><div className="hero"><Cookie i={0} /></div><h1>쿠키 클리커</h1></>}
        <form onSubmit={e => { e.preventDefault(); if (!ready) return; if (edit) { setNick(nick); setEdit(false) } else start() }}>
          <input value={nick} onChange={e => setNickInput(e.target.value)} maxLength={16} placeholder="제빵사 이름" aria-label="닉네임" autoComplete="off" />
          <button className="btn gold" disabled={!ready}>{!ready ? '오븐 데우는 중' : edit ? '바꾸기' : G.total > 0 ? '이어서 굽기' : '굽기 시작'}</button>
          {edit && <button type="button" className="btn dark" onClick={() => setEdit(false)}>그대로 두기</button>}
        </form>
        {!edit && <a href="https://ccccmkk.github.io/kcmuniverse/">KCM UNIVERSE</a>}
      </div>}
    </main>
  )
}
