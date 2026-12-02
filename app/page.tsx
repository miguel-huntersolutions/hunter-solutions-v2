import type { Metadata, Viewport } from "next"
import { homeCopy } from "@/content/home"
import { HomeStage } from "@/components/home/home-stage"
import { FaqJsonLd } from "@/components/seo/faq-jsonld"

const t = homeCopy.es

// og:title es la misma frase del H1, leída del content model. No se duplica.
// La home es lienzo noche: barra del navegador y controles nativos en oscuro.
export const viewport: Viewport = { themeColor: "#0b0e14", colorScheme: "dark" }

export const metadata: Metadata = {
  title: { absolute: t.metadata.title },
  description: t.metadata.description,
  alternates: {
    canonical: "/",
    languages: { "es-CO": "/", en: "/en", "x-default": "/" },
    types: { "text/markdown": "/llm" },
  },
  openGraph: { title: t.h1Lineas.join(" "), description: t.metadata.description },
}

/**
 * Home: una sola pantalla con la frase de Hunter, Rastro y el chat.
 *
 * El formulario y las pruebas que vivían aquí están en /contacto. FaqJsonLd se
 * conserva a propósito: alimenta a los buscadores aunque las preguntas no se vean.
 */
export default function HomePage() {
  return (
    <>
      <HomeStage locale="es" />
      <FaqJsonLd />
    </>
  )
}
