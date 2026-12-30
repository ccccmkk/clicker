import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '쿠키 클리커',
  description: '쿠키를 굽고, 남의 쿠키도 훔친다',
  icons: {
    icon: '/clicker/icon.png',
    apple: '/clicker/icon.png',
  },
  openGraph: {
    title: '쿠키 클리커',
    description: '쿠키를 굽고, 남의 쿠키도 훔친다',
    images: [{ url: 'https://ccccmkk.github.io/clicker/icon-512.png', width: 512, height: 512 }],
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#3a1a10',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}<script async src="https://ccccmkk.github.io/kcmuniverse/js/live.js" data-game="clicker" /></body>
    </html>
  )
}
