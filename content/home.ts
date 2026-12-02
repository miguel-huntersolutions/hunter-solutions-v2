import { positioning } from "./narrative"

/**
 * Textos de la home en sus dos idiomas.
 *
 * La home es una sola pantalla de chat: la frase de Hunter como bienvenida,
 * Rastro y el Agente de Diagnóstico. Sin menús ni enlaces de salida. El español lee su frase de positioning (la misma que
 * usan la metadata, la imagen OG, llms.txt y el corpus), así que no se duplica.
 * El inglés solo existe aquí.
 */
export type HomeLocale = "es" | "en"

export type HomeCopy = {
  htmlLang: string
  h1Lineas: readonly string[]
  apoyo: string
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
    aviso: string
    avisoLink: string
    rastro: { jugar: string; dejarJugar: string; buscando: string; encontrado: string; anotando: string; anotado: string }
    agenda: {
      boton: string
      si: string
      no: string
      politica: string
      placeholder: { reto: string; nombre: string; correo: string; whatsapp: string; consentimiento: string }
    }
  }
  metadata: { title: string; description: string }
}

export const homeCopy: Record<HomeLocale, HomeCopy> = {
  es: {
    htmlLang: "es-CO",
    h1Lineas: positioning.h1Lineas,
    apoyo: positioning.apoyo,
    idioma: {
      aria: "Idioma",
      actual: "ES",
      otro: { label: "EN", href: "/en", hrefLang: "en", nombre: "Read in English" },
    },
    saltar: "Ir al chat",
    inicioAria: "Hunter Solutions Tech: inicio",
    chat: {
      titulo: "Rastro, el Agente de Diagnóstico de Hunter",
      placeholder: "Ejemplo: nadie persigue las facturas vencidas…",
      intro: "Pruebe con una de estas o escriba la suya:",
      sugerencias: [
        "Se me pierden facturas por cobrar y nadie hace seguimiento.",
        "Recibimos cientos de hojas de vida y no alcanzamos a leerlas.",
        "Buscar una cláusula en nuestros contratos toma horas.",
        "Quiero agendar 30 minutos con el equipo.",
      ],
      enviar: "Enviar",
      pensando: "Rastro está pensando…",
      error: "Rastro no está disponible en este momento. Intente de nuevo en un minuto.",
      aviso: "Respuestas generadas con IA; pueden contener errores. No incluya datos personales.",
      avisoLink: "Cómo usamos la IA",
      rastro: {
        jugar: "Jugar con Rastro: persigue el puntero",
        dejarJugar: "Dejar de jugar con Rastro",
        buscando: "Buscando…",
        encontrado: "¡Lo encontré!",
        anotando: "Anotando…",
        anotado: "¡Listo!",
      },
      agenda: {
        boton: "Agendar con Rastro",
        si: "Sí, autorizo",
        no: "No",
        politica: "Política de privacidad",
        placeholder: {
          reto: "Lo que quiere revisar con el equipo…",
          nombre: "Su nombre…",
          correo: "nombre@empresa.com…",
          whatsapp: "+57 300 000 0000, o «no»…",
          consentimiento: "«sí» o «no»…",
        },
      },
    },
    metadata: {
      title: "Hunter Solutions Tech | Fuerza laboral IA que trabaja con su equipo",
      description: positioning.apoyo,
    },
  },
  en: {
    htmlLang: "en",
    h1Lineas: ["An AI workforce that", "works with your team."],
    apoyo:
      "That is how a digital workforce is built: agents that connect to your systems and, supervised by your people, do the work nobody in your company is doing today.",
    idioma: {
      aria: "Language",
      actual: "EN",
      otro: { label: "ES", href: "/", hrefLang: "es", nombre: "Leer en español" },
    },
    saltar: "Skip to the chat",
    inicioAria: "Hunter Solutions Tech: home",
    chat: {
      titulo: "Rastro, Hunter's Diagnostic Agent",
      placeholder: "For example: nobody chases overdue invoices…",
      intro: "Try one of these or write your own:",
      sugerencias: [
        "Unpaid invoices slip through and nobody follows up.",
        "We get hundreds of resumes and can't read them all.",
        "Finding a clause in our contracts takes hours.",
        "I'd like to book 30 minutes with the team.",
      ],
      enviar: "Send",
      pensando: "Rastro is thinking…",
      error: "Rastro is not available right now. Please try again in a minute.",
      aviso: "AI-generated answers; they may contain mistakes. Do not include personal data.",
      avisoLink: "How we use AI",
      rastro: {
        jugar: "Play with Rastro: it chases the pointer",
        dejarJugar: "Stop playing with Rastro",
        buscando: "Sniffing around…",
        encontrado: "Found it!",
        anotando: "Taking notes…",
        anotado: "All set!",
      },
      agenda: {
        boton: "Book with Rastro",
        si: "Yes, I authorise",
        no: "No",
        politica: "Privacy policy",
        placeholder: {
          reto: "What you'd like to go over with the team…",
          nombre: "Your name…",
          correo: "name@company.com…",
          whatsapp: "+1 555 000 0000, or \"no\"…",
          consentimiento: "\"yes\" or \"no\"…",
        },
      },
    },
    metadata: {
      title: "Hunter Solutions Tech | An AI workforce that works with your team",
      description:
        "That is how a digital workforce is built: agents that connect to your systems and do the work nobody in your company is doing today. AI-native consultancy in Colombia.",
    },
  },
}
