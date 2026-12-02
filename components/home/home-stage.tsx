import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { FondoPixel } from "@/components/home/fondo-pixel"
import { RastroChat } from "@/components/home/rastro-chat"
import { homeCopy, type HomeLocale } from "@/content/home"

/**
 * La home: una pantalla de chat a todo lo alto, como una terminal.
 *
 * La barra de arriba solo lleva el logo y el cambio de idioma. No hay menús, ni
 * botones, ni pie con enlaces: el visitante no sale de aquí, todo pasa
 * conversando con Rastro. La pantalla mide exactamente el alto de la ventana y
 * lo que se desplaza es el hilo, no la página.
 */
export function HomeStage({ locale }: { locale: HomeLocale }) {
  const t = homeCopy[locale]

  return (
    <div lang={t.htmlLang} className="flex h-svh flex-col overflow-hidden bg-noche text-white">
      <FondoPixel />
      <a
        href={`#rastro-${locale}`}
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-teal focus:px-2 focus:py-1 focus:text-white"
      >
        {t.saltar}
      </a>

      <header className="entra relative z-10 flex w-full shrink-0 items-center justify-between px-2 py-2 md:px-4">
        <span translate="no">
          <Logo variant="negativo" height={32} />
        </span>
        <div role="group" aria-label={t.idioma.aria} className="flex items-center text-body font-semibold">
          <span aria-current="true" className="px-1 py-0.5 text-white">
            {t.idioma.actual}
          </span>
          <span aria-hidden className="text-line/40">
            /
          </span>
          <Link
            href={t.idioma.otro.href}
            hrefLang={t.idioma.otro.hrefLang}
            lang={t.idioma.otro.hrefLang}
            aria-label={t.idioma.otro.nombre}
            className="px-1 py-0.5 text-line/60 transition-colors hover:text-teal-claro focus-visible:text-teal-claro"
          >
            {t.idioma.otro.label}
          </Link>
        </div>
      </header>

      <main id="contenido" className="relative z-10 flex min-h-0 flex-1 flex-col">
        <RastroChat t={t} locale={locale} />
      </main>
    </div>
  )
}
