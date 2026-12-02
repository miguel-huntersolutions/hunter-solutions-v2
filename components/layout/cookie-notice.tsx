"use client"

import { useSyncExternalStore } from "react"
import { usePathname } from "next/navigation"

const STORAGE_KEY = "hst-cookie-notice-v1"

// localStorage es un store externo: se lee con useSyncExternalStore en vez de
// sincronizarlo a estado desde un efecto (que provoca renders en cascada).
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Si localStorage no está disponible tratamos el aviso como ya visto, para no
 * mostrarlo en bucle a quien tenga el almacenamiento bloqueado. */
function isAcknowledged(): boolean {
  try {
    return Boolean(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return true
  }
}

/** En el servidor no hay localStorage: el aviso no se pinta en el HTML y aparece
 * tras la hidratación, sin desajuste. */
function isAcknowledgedOnServer(): boolean {
  return true
}

// /en es la única página en inglés; el aviso la acompaña en su idioma.
const TEXTOS = {
  es: {
    region: "Aviso de privacidad",
    antes:
      "Este sitio usa analítica anónima de Vercel (sin cookies de seguimiento) para entender el uso de la página. Los datos que envíes en formularios o a los agentes se tratan según la",
    enlace: "política de privacidad",
    despues: "(Ley 1581 de 2012).",
    boton: "Entendido",
  },
  en: {
    region: "Privacy notice",
    antes:
      "This site uses anonymous Vercel analytics (no tracking cookies) to understand how the page is used. Anything you send through forms or to the agents is handled under our",
    enlace: "privacy policy",
    despues: "(Colombian Law 1581 of 2012, in Spanish).",
    boton: "Got it",
  },
} as const

export function CookieNotice() {
  const ruta = usePathname()
  const t = TEXTOS[ruta === "/en" ? "en" : "es"]
  // En la home el prompt vive abajo: el aviso sube para no taparlo.
  const enHome = ruta === "/" || ruta === "/en"
  const acknowledged = useSyncExternalStore(subscribe, isAcknowledged, isAcknowledgedOnServer)

  function acknowledge() {
    try {
      window.localStorage.setItem(STORAGE_KEY, new Date().toISOString())
    } catch {
      // noop
    }
    for (const listener of listeners) listener()
  }

  if (acknowledged) return null

  return (
    <div
      role="region"
      aria-label={t.region}
      className={`fixed inset-x-0 z-50 border-line bg-navy px-4 py-3 text-white ${enHome ? "top-0 border-b" : "bottom-0 border-t"}`}
    >
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-3 md:flex-row md:items-center">
        <p className="text-caption leading-relaxed">
          {t.antes}{" "}
          <a href="/privacidad" className="underline">
            {t.enlace}
          </a>{" "}
          {t.despues}
        </p>
        <button
          type="button"
          onClick={acknowledge}
          className="shrink-0 border border-white px-4 py-1.5 text-caption font-semibold uppercase tracking-wide text-white hover:bg-white hover:text-navy"
        >
          {t.boton}
        </button>
      </div>
    </div>
  )
}
