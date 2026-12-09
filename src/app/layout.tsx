import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { assetPath, FONTS } from '@/data/assets'
import { SiteHeader } from '@/components/ui/SiteHeader'
import { SiteFooter } from '@/components/ui/SiteFooter'
import './globals.css'

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://mycap.vercel.app')

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'MyCap — Первый капитал · БГЭУ',
    template: '%s · MyCap — Первый капитал',
  },
  description:
    'MyCap «Первый капитал» — учебный проект финансовой услуги для учащихся (БГЭУ): расчёт доступного взноса с учётом обязательных расходов и резерва, совместная цель на личных счетах. Понемногу на своё.',
  applicationName: 'MyCap — Первый капитал',
  openGraph: {
    title: 'MyCap — Первый капитал · БГЭУ',
    description: 'Понемногу на своё: расчёт взноса с резервом и совместная цель на личных счетах.',
    locale: 'ru_RU',
    type: 'website',
    images: [
      {
        url: assetPath('/app-screens/chat-preview.jpg'),
        width: 1200,
        height: 675,
        alt: 'MyCap «Первый капитал» — превью мобильного приложения и карты MyCap Card',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MyCap — Первый капитал · БГЭУ',
    description: 'Понемногу на своё: расчёт взноса с резервом и совместная цель на личных счетах.',
    images: [assetPath('/app-screens/chat-preview.jpg')],
  },
}

export const viewport: Viewport = {
  themeColor: '#F4F6F8',
  width: 'device-width',
  initialScale: 1,
}

/*
 * Локальный Manrope (вариативный, 200–800). @font-face генерируется здесь,
 * а не в globals.css: assetPath() добавляет NEXT_PUBLIC_BASE_PATH,
 * поэтому шрифт грузится и локально (/fonts/...), и на GitHub Pages (/repo/fonts/...).
 */
const CYRILLIC_RANGE = 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116'
const LATIN_RANGE =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2190-2193, U+2212, U+2215, U+FEFF, U+FFFD'

const fontFaceCss = `
@font-face {
  font-family: 'Manrope';
  font-style: normal;
  font-weight: 200 800;
  font-display: swap;
  src: url('${assetPath(FONTS.manropeCyrillic)}') format('woff2');
  unicode-range: ${CYRILLIC_RANGE};
}
@font-face {
  font-family: 'Manrope';
  font-style: normal;
  font-weight: 200 800;
  font-display: swap;
  src: url('${assetPath(FONTS.manropeLatin)}') format('woff2');
  unicode-range: ${LATIN_RANGE};
}
`

// Помечаем, что JS активен: только тогда Reveal скрывает блоки до появления.
const jsFlag = "document.documentElement.classList.add('js')"

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <link rel="icon" href={assetPath('/icon.svg')} type="image/svg+xml" />
        <link
          rel="preload"
          href={assetPath(FONTS.manropeCyrillic)}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <style id="mycap-fonts" dangerouslySetInnerHTML={{ __html: fontFaceCss }} />
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-paper text-ink antialiased">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
