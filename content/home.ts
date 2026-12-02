import { positioning } from "./narrative"

/**
 * Textos de la home en sus dos idiomas.
 *
 * La home es una sola pantalla: la frase de Hunter, Rastro y el chat con el
 * Agente de Diagnóstico. El español lee su frase de positioning (la misma que
 * usan la metadata, la imagen OG, llms.txt y el corpus), así que no se duplica.
 * El inglés solo existe aquí: el resto del sitio sigue en español y la home en
 * inglés lo dice en su pie.
 */
export type HomeLocale = "es" | "en"

export type HomeCopy = {
  htmlLang: string
  h1Lineas: readonly string[]
  apoyo: string
  cta: { label: string; href: string }
  nav: readonly { href: string; label: string }[]
  idioma: { aria: string; actual: string; otro: { label: string; href: string; hrefLang: string; nombre: string } }
  saltar: string
  inicioAria: string
  chat: {
    titulo: string
    placeholder: string
    intro: string
    sugerencias: readonly string[]
    enviar: string
    pensando: string
    error: string
    errorLink: string
    aviso: string
    avisoLink: string
    rastro: { jugar: string; dejarJugar: string; buscando: string; encontrado: string }
  }
  legal: readonly { href: string; label: string }[]
  notaIdioma?: string
  metadata: { title: string; description: string }
}

export const homeCopy: Record<HomeLocale, HomeCopy> = {
  es: {
    htmlLang: "es-CO",
    h1Lineas: positioning.h1Lineas,
    apoyo: positioning.apoyo,
    cta: { label: "Agendar 30 minutos sin costo", href: "/contacto" },
    nav: [
      { href: "/servicios", label: "Servicios" },
      { href: "/casos", label: "Casos" },
      { href: "/contacto", label: "Contacto" },
    ],
    idioma: {
      aria: "Idioma",
      actual: "ES",
      otro: { label: "EN", href: "/en", hrefLang: "en", nombre: "Read in English" },
    },
    saltar: "Saltar al chat",
    inicioAria: "Hunter Solutions Tech: inicio",
    chat: {
      titulo: "Converse con Rastro, el Agente de Diagnóstico",
      placeholder: "Ejemplo: nadie persigue las facturas vencidas…",
      intro: "Pruebe con una de estas o escriba la suya:",
      sugerencias: [
        "Se me pierden facturas por cobrar y nadie hace seguimiento.",
        "Recibimos cientos de hojas de vida y no alcanzamos a leerlas.",
        "Buscar una cláusula en nuestros contratos toma horas.",
      ],
      enviar: "Enviar",
      pensando: "Rastro está pensando…",
      error: "Rastro no está disponible en este momento.",
      errorLink: "Agende 30 minutos y el equipo le responde en persona.",
      aviso: "Respuestas generadas con IA; pueden contener errores. No incluya datos personales.",
      avisoLink: "Cómo usamos la IA",
      rastro: {
        jugar: "Jugar con Rastro: persigue el puntero",
        dejarJugar: "Dejar de jugar con Rastro",
        buscando: "Buscando…",
        encontrado: "¡Lo encontré!",
      },
    },
    legal: [
      { href: "/privacidad", label: "Privacidad" },
      { href: "/terminos", label: "Términos" },
      { href: "/legal/uso-de-ia", label: "Uso de IA" },
    ],
    metadata: {
      title: "Hunter Solutions Tech | Personas IA que trabajan con su equipo",
      description: positioning.apoyo,
    },
  },
  en: {
    htmlLang: "en",
    h1Lineas: ["AI Personas that work", "alongside your team."],
    apoyo:
      "That is how a digital workforce is built: agents that connect to your systems and, supervised by your people, do the work nobody in your company is doing today.",
    cta: { label: "Book a free 30-minute call", href: "/contacto" },
    nav: [
      { href: "/servicios", label: "Services" },
      { href: "/casos", label: "Cases" },
      { href: "/contacto", label: "Contact" },
    ],
    idioma: {
      aria: "Language",
      actual: "EN",
      otro: { label: "ES", href: "/", hrefLang: "es", nombre: "Leer en español" },
    },
    saltar: "Skip to the chat",
    inicioAria: "Hunter Solutions Tech: home",
    chat: {
      titulo: "Talk to Rastro, the Diagnostic Agent",
      placeholder: "For example: nobody chases overdue invoices…",
      intro: "Try one of these or write your own:",
      sugerencias: [
        "Unpaid invoices slip through and nobody follows up.",
        "We get hundreds of resumes and can't read them all.",
        "Finding a clause in our contracts takes hours.",
      ],
      enviar: "Send",
      pensando: "Rastro is thinking…",
      error: "Rastro is not available right now.",
      errorLink: "Book 30 minutes and the team will answer in person.",
      aviso: "AI-generated answers; they may contain mistakes. Do not include personal data.",
      avisoLink: "How we use AI",
      rastro: {
        jugar: "Play with Rastro: it chases the pointer",
        dejarJugar: "Stop playing with Rastro",
        buscando: "Sniffing around…",
        encontrado: "Found it!",
      },
    },
    legal: [
      { href: "/privacidad", label: "Privacy" },
      { href: "/terminos", label: "Terms" },
      { href: "/legal/uso-de-ia", label: "Use of AI" },
    ],
    notaIdioma: "The rest of the site is in Spanish.",
    metadata: {
      title: "Hunter Solutions Tech | AI Personas that work alongside your team",
      description:
        "That is how a digital workforce is built: agents that connect to your systems and do the work nobody in your company is doing today. AI-native consultancy in Colombia.",
    },
  },
}
