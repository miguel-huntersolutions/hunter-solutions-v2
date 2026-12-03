import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { SITE_URL } from '@/lib/seo'
import { CookieNotice } from '@/components/layout/cookie-notice'
import { OrgJsonLd } from '@/components/seo/org-jsonld'
import './globals.css'

// Las fuentes se sirven desde el proyecto (paquetes de Fontsource, licencia OFL)
// y no desde Google Fonts: el build de producción falló varias veces al bajarlas
// con la caché restaurada ("next/font/google queries have exactly one entry").
// Son los mismos archivos que entregaba Google, sin depender de la red al compilar.
const openSans = localFont({
  src: '../node_modules/@fontsource-variable/open-sans/files/open-sans-latin-wght-normal.woff2',
  weight: '300 800',
  style: 'normal',
  variable: '--font-open-sans',
  display: 'swap',
})

/**
 * Segunda familia, deliberada. El criterio del P8 decía "Open Sans es la única
 * fuente cargada"; esta temperatura lo cambia a propósito y el P8 queda
 * actualizado. Solo pesa en titulares, etiquetas y cifras, nunca en texto
 * corrido, y con el subconjunto latino.
 */
const jetbrainsMono = localFont({
  src: [
    { path: '../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: '../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-800-normal.woff2', weight: '800', style: 'normal' },
  ],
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
        {children}
        <CookieNotice />
        <OrgJsonLd />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
