export type Upgrade = {
  id: string
  name: string
  description: string
  baseCost: number
  baseCps: number
  icon: number
}

export type ClickUpgrade = {
  id: string
  name: string
  description: string
  baseCost: number
  baseClickPower: number
  icon: number
}

// 자동 생산 건물 - 은행 첫 구매까지 약 2시간 / 신전까지 ~3.5시간
export const UPGRADES: Upgrade[] = [
  { id: 'cursor',  name: '커서',   description: '자동 클릭',         baseCost: 50,         baseCps: 0.1,   icon: 0 },
  { id: 'grandma', name: '할머니', description: '손수 굽는 쿠키',     baseCost: 600,        baseCps: 1.5,   icon: 1 },
  { id: 'farm',    name: '농장',   description: '쿠키 밀 재배',       baseCost: 8000,       baseCps: 12,    icon: 2 },
  { id: 'mine',    name: '광산',   description: '쿠키 광석 채굴',     baseCost: 120000,     baseCps: 80,    icon: 3 },
  { id: 'factory', name: '공장',   description: '대량 자동 생산',     baseCost: 2000000,    baseCps: 500,   icon: 4 },
  { id: 'bank',    name: '은행',   description: '쿠키 이자 수익',     baseCost: 40000000,   baseCps: 3500,  icon: 5 },
  { id: 'temple',  name: '신전',   description: '신의 쿠키 축복',     baseCost: 800000000,  baseCps: 25000, icon: 6 },
]

// 클릭 강화 업그레이드 - 클릭은 보조 수단, 자동 대비 1/10 수준 유지
export const CLICK_UPGRADES: ClickUpgrade[] = [
  { id: 'click1', name: '손가락 단련',   description: '클릭 파워 +1',      baseCost: 500,        baseClickPower: 1,    icon: 0 },
  { id: 'click2', name: '철권',          description: '클릭 파워 +4',      baseCost: 15000,      baseClickPower: 4,    icon: 1 },
  { id: 'click3', name: '황금 손가락',   description: '클릭 파워 +15',     baseCost: 300000,     baseClickPower: 15,   icon: 2 },
  { id: 'click4', name: '클릭 폭탄',     description: '클릭 파워 +60',     baseCost: 6000000,    baseClickPower: 60,   icon: 3 },
  { id: 'click5', name: '신의 손길',     description: '클릭 파워 +300',    baseCost: 120000000,  baseClickPower: 300,  icon: 4 },
  { id: 'click6', name: '빅뱅 클릭',     description: '클릭 파워 +2000',   baseCost: 3000000000, baseClickPower: 2000, icon: 5 },
]

export function getCost(upgrade: Upgrade | ClickUpgrade, owned: number): number {
  return Math.ceil(upgrade.baseCost * Math.pow(1.15, owned))
}

export function getTotalCps(upgrades: Record<string, number>): number {
  return UPGRADES.reduce((total, u) => total + u.baseCps * (upgrades[u.id] || 0), 0)
}

export function getClickPower(clickUpgrades: Record<string, number>): number {
  return 1 + CLICK_UPGRADES.reduce((total, u) => total + u.baseClickPower * (clickUpgrades[u.id] || 0), 0)
}

export function formatNumber(n: number): string {
  if (n >= 1e20) return (n / 1e20).toFixed(2) + '해'
  if (n >= 1e16) return (n / 1e16).toFixed(2) + '경'
  if (n >= 1e12) return (n / 1e12).toFixed(2) + '조'
  if (n >= 1e8)  return (n / 1e8).toFixed(2) + '억'
  if (n >= 1e4)  return (n / 1e4).toFixed(2) + '만'
  return Math.floor(n).toLocaleString()
}

export const THINGS = ['c1','c2','c3','c4','c5','c6','candle','coffee','books','teddy','bread','croissant','cupcake','baguette','slice','sun','wheat','butterfly','sunflower','cloud','gear','smoke','bolt','crane','crate','stars','crescent','saturn','ufo','spark','shieldk','lock','thief'] as const

// [그림 이름, 가로 -1~1, 세로 -1~1, 깊이, 크기]
export type Deco = [string, number, number, number, number]
export type CookieSkin = { id: string; name: string; icon: number; crumbs: string[]; unlockAt: number }
export type BgTheme = { id: string; name: string; icon: string; desc: string; sky: string; ground: string; deco: Deco[]; unlockAt: number }

export const COOKIE_SKINS: CookieSkin[] = [
  { id: 'cookie', name: '쿠키', icon: 0, crumbs: ['#e4a044', '#b86c30', '#5c2828', '#fccc6c'], unlockAt: 0 },
  { id: 'donut', name: '도넛', icon: 1, crumbs: ['#f880a8', '#ffb8c4', '#e4a044', '#40a8f0'], unlockAt: 10000 },
  { id: 'moon', name: '달빛 쿠키', icon: 2, crumbs: ['#f0d098', '#fff0c8', '#d09c70'], unlockAt: 500000 },
  { id: 'cake', name: '케이크', icon: 3, crumbs: ['#f880a8', '#fff0c8', '#ec4c4c'], unlockAt: 8000000 },
  { id: 'earth', name: '지구 쿠키', icon: 4, crumbs: ['#40a8f0', '#62c848', '#f8f8ff'], unlockAt: 100000000 },
  { id: 'gem', name: '보석 쿠키', icon: 5, crumbs: ['#c890f8', '#9458d8', '#f4d0ff'], unlockAt: 1000000000 },
]
export const BG_THEMES: BgTheme[] = [
  { id: 'home', name: '아늑한 집', icon: 'candle', desc: '따뜻한 집에서 쿠키를 굽는다', sky: '#5a2438,#a84c3c 60%,#e88c4c', ground: '#7a3c28', unlockAt: 0,
    deco: [['candle', -.82, .3, -2, .9], ['candle', .84, .42, -3, .9], ['books', .8, -.12, -2, 1], ['teddy', -.84, -.2, -1, 1.1], ['coffee', .62, .02, -4, .9], ['books', -.55, .5, -5, .9]] },
  { id: 'bakery', name: '동네 빵집', icon: 'croissant', desc: '빵 냄새가 솔솔 난다', sky: '#a83c4c,#f08050 55%,#ffd080', ground: '#b86c30', unlockAt: 30000,
    deco: [['bread', -.8, .42, -2, 1.1], ['croissant', .8, .5, -2, 1.1], ['cupcake', -.86, -.1, -1, 1], ['baguette', .86, .02, -2, 1.2], ['slice', -.5, .1, -5, 1], ['croissant', .45, .6, -6, 1], ['cupcake', .55, -.05, -5, .9]] },
  { id: 'field', name: '쿠키 밀밭', icon: 'wheat', desc: '넓은 밀밭에서 재료 직송', sky: '#2c7cd8,#70c0f8 55%,#d8f4ff', ground: '#4c9c3c', unlockAt: 1000000,
    deco: [['sun', .78, .62, -4, 1.7], ['cloud', -.7, .6, -5, 1.6], ['cloud', .2, .72, -7, 1.4], ['wheat', -.88, -.3, -1, 1.3], ['wheat', .9, -.25, -1, 1.3], ['wheat', -.62, -.2, -3, 1.2], ['sunflower', .66, -.12, -3, 1.2], ['butterfly', -.5, .2, -1, .7]] },
  { id: 'factory', name: '쿠키 공장', icon: 'gear', desc: '자동화 공장에서 무한 생산', sky: '#181c40,#3c4c88 60%,#8898c8', ground: '#48507c', unlockAt: 30000000,
    deco: [['gear', -.8, .45, -2, 1.6], ['gear', .82, .2, -2, 1.3], ['gear', -.58, .02, -4, 1.1], ['smoke', .5, .65, -5, 1.4], ['smoke', -.3, .7, -6, 1.3], ['crane', .84, .6, -4, 1.5], ['crate', -.86, -.2, -1, 1.1], ['bolt', .64, -.1, -3, .8]] },
  { id: 'space', name: '우주 빵집', icon: 'saturn', desc: '은하를 가득 채운 쿠키', sky: '#0a0628,#2c1868 55%,#7c3cb0', ground: '#3c2878', unlockAt: 500000000,
    deco: [['crescent', .8, .55, -3, 1.4], ['saturn', -.78, .4, -3, 1.8], ['ufo', .6, .05, -2, 1.1], ['stars', -.4, .68, -6, .8], ['spark', .3, .7, -5, .8], ['spark', -.85, -.05, -4, .7], ['stars', .9, -.1, -5, .7], ['spark', -.5, .12, -6, .6]] },
]
