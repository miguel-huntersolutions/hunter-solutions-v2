import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Open_Sans } from 'next/font/google'
import { SITE_URL } from '@/lib/seo'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'
import { CookieNotice } from '@/components/layout/cookie-notice'
import { OrgJsonLd } from '@/components/seo/org-jsonld'
import './globals.css'

const openSans = Open_Sans({
  subsets: ['latin'],
  variable: '--font-open-sans',
  display: 'swap',
})

/**
 * Segunda familia, deliberada. El criterio del P8 decía "Open Sans es la única
 * fuente cargada"; esta temperatura lo cambia a propósito y el P8 queda
 * actualizado. Solo pesa en titulares, etiquetas y cifras, nunca en texto
 * corrido, y con el subconjunto latino.
 */
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-jetbrains',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Hunter Solutions Tech | El trabajo que hoy nadie hace en su empresa, hecho',
    template: '%s | Hunter Solutions Tech',
  },
  description:
    'Capacidades digitales que se conectan a sus sistemas y ejecutan el trabajo que hoy nadie hace. Consultora AI-native en Colombia.',
  generator: 'v0.app',
  alternates: { canonical: '/', types: { 'text/markdown': '/llm' } },
  icons: {
    icon: [{ url: '/brand/favicon.svg', type: 'image/svg+xml' }],
  },
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    siteName: 'Hunter Solutions Tech',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#182543',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es-CO" className={`${openSans.variable} ${jetbrainsMono.variable} bg-bg`}>
      <body className="antialiased font-sans">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-navy focus:px-2 focus:py-1 focus:text-white"
        >
          Saltar al contenido
        </a>
        <SiteHeader />
        <main id="contenido">{children}</main>
        <SiteFooter />
        <CookieNotice />
        <OrgJsonLd />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
