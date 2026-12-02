import Link from "next/link"
import { Logo } from "@/components/brand/logo"
import { RastroChat } from "@/components/home/rastro-chat"
import { PATIO_ID } from "@/components/home/rastro-libre"
import { homeCopy, type HomeLocale } from "@/content/home"

const retraso = (s: number) => ({ "--retraso": `${s}s` }) as React.CSSProperties

/**
 * La home entera, en una pantalla: la frase de Hunter a la izquierda, Rastro y
 * su chat a la derecha. Sin cabecera ni pie del sitio; su propia barra lleva el
 * logo, tres enlaces y el cambio de idioma.
 *
 * Es superficie cálida (lienzo noche, JetBrains Mono en la frase). El texto que
 * hay que leer va en Open Sans; el píxel es solo Rastro.
 */
export function HomeStage({ locale }: { locale: HomeLocale }) {
  const t = homeCopy[locale]
  const inicio = locale === "en" ? "/en" : "/"

  return (
    <div lang={t.htmlLang} className="flex min-h-svh flex-col bg-noche text-white">
      <a
        href="#chat"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-teal focus:px-2 focus:py-1 focus:text-white"
      >
        {t.saltar}
      </a>

      <header className="entra mx-auto flex w-full max-w-[1280px] items-center justify-between gap-2 px-2 py-2 md:px-4 md:py-3">
        <Link href={inicio} aria-label={t.inicioAria} className="shrink-0">
          <Logo variant="negativo" height={32} />
        </Link>
        <nav aria-label={locale === "en" ? "Main" : "Principal"} className="flex items-center gap-2 md:gap-4">
          <ul className="hidden items-center gap-4 md:flex">
            {t.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  hrefLang={locale === "en" ? "es" : undefined}
                  className="text-body text-line transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div role="group" aria-label={t.idioma.aria} className="flex items-center text-body font-semibold">
            <span aria-current="true" className="px-1 py-0.5 text-white">
              {t.idioma.actual}
            </span>
            <span aria-hidden className="text-slate">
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
        </nav>
      </header>

      <main
        id="contenido"
        className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center gap-5 px-2 py-4 md:gap-6 md:px-4"
      >
        {/* La frase manda: a todo el ancho y a tamaño de cartel. En mono cada
            carácter mide 0,57em, así que 5,6vw deja 23 caracteres por línea en
            el ancho del contenedor; las dos líneas nunca se parten. */}
        <h1 className="font-mono font-extrabold tracking-[-0.03em] text-white text-[clamp(1.55rem,5.6vw,5.25rem)] leading-[1.02]">
          {t.h1Lineas.map((linea, i) => (
            <span key={linea} className="hero-line block whitespace-nowrap" style={{ animationDelay: `${0.1 + i * 0.28}s` }}>
              {linea}
              {i === t.h1Lineas.length - 1 && (
                <span
                  aria-hidden
                  className="cursor-bloque ml-[0.12em] inline-block h-[0.78em] w-[0.5em] translate-y-[0.06em] bg-teal-claro"
                />
              )}
            </span>
          ))}
        </h1>

        <div className="grid gap-5 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-4">
          <p
            className="entra max-w-[44ch] text-lead leading-relaxed text-line lg:col-span-5 lg:row-start-1"
            style={retraso(0.75)}
          >
            {t.apoyo}
          </p>

          {/* En el teléfono el chat va antes del botón: es lo que se viene a probar. */}
          <section
            id="chat"
            aria-label={t.chat.titulo}
            className="scroll-mt-2 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1"
          >
            <RastroChat copy={t.chat} locale={locale} />
          </section>

          <div className="flex flex-col gap-4 lg:col-span-5 lg:row-start-2">
            <Link
              href={t.cta.href}
              hrefLang={locale === "en" ? "es" : undefined}
              className="entra inline-flex min-h-[48px] items-center bg-teal-claro px-3 py-1 text-body font-semibold text-noche transition-[background-color,transform] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-px"
              style={retraso(0.9)}
            >
              {t.cta.label}
            </Link>
            {/* El patio: el hueco donde pasea Rastro en escritorio. Vacío a propósito. */}
            <div id={PATIO_ID} aria-hidden className="hidden min-h-[120px] flex-1 lg:block" />
          </div>
        </div>
      </main>

      <footer className="entra mx-auto flex w-full max-w-[1280px] flex-wrap items-center gap-x-3 gap-y-1 px-2 py-2 text-caption text-line/60 md:px-4" style={retraso(1)}>
        <span>© {new Date().getFullYear()} Hunter Solutions Tech</span>
        {t.legal.map((l) => (
          <Link key={l.href} href={l.href} className="transition-colors hover:text-line">
            {l.label}
          </Link>
        ))}
        <Link href="/contacto" className="transition-colors hover:text-line md:hidden">
          {t.nav[t.nav.length - 1].label}
        </Link>
        {t.notaIdioma && <span>{t.notaIdioma}</span>}
      </footer>
    </div>
  )
}
