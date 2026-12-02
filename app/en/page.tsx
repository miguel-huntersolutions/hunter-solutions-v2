import type { Metadata, Viewport } from "next"
import { homeCopy } from "@/content/home"
import { HomeStage } from "@/components/home/home-stage"

const t = homeCopy.en

// La home es lienzo noche: barra del navegador y controles nativos en oscuro.
export const viewport: Viewport = { themeColor: "#0b0e14", colorScheme: "dark" }

export const metadata: Metadata = {
  title: { absolute: t.metadata.title },
  description: t.metadata.description,
  alternates: {
    canonical: "/en",
    languages: { "es-CO": "/", en: "/en", "x-default": "/" },
  },
  openGraph: {
    title: t.h1Lineas.join(" "),
    description: t.metadata.description,
    locale: "en_US",
    url: "/en",
  },
}

/**
 * La home en inglés. Es la única página traducida: el chat responde en inglés y
 * el pie avisa que el resto del sitio está en español.
 *
 * El <html> sigue en es-CO porque el sitio tiene un solo layout raíz; el
 * contenedor de HomeStage declara lang="en", que es lo que leen los lectores de
 * pantalla, y los alternates hreflang le dicen a los buscadores qué es cada URL.
 */
export default function HomePageEn() {
  return <HomeStage locale="en" />
}
