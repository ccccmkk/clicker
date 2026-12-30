'use client'
import dynamic from 'next/dynamic'
// WebGL과 소리를 쓰기 때문에 브라우저에서만 그린다
const ClickerGame = dynamic(() => import('@/components/ClickerGame'), { ssr: false, loading: () => <p style={{ textAlign: 'center', paddingTop: '40vh' }}>오븐 데우는 중</p> })
export default function Home() { return <ClickerGame /> }
