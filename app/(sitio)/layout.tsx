import { SiteHeader } from "@/components/layout/site-header"
import { SiteFooter } from "@/components/layout/site-footer"

/**
 * Marco de todas las páginas internas: cabecera, pie y salto al contenido.
 *
 * La home (/ y /en) vive fuera de este grupo a propósito: es una sola pantalla
 * con su propia barra mínima y no lleva este marco. El grupo no cambia ninguna
 * URL; solo decide qué páginas comparten cabecera y pie.
 */
export default function SitioLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-navy focus:px-2 focus:py-1 focus:text-white"
      >
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="contenido">{children}</main>
      <SiteFooter />
    </>
  )
}
