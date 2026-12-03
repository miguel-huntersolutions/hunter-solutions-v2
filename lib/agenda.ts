/**
 * Agendar con Rastro: la conversación que toma los datos del visitante dentro
 * del chat de la home y arma la solicitud para /api/leads.
 *
 * Es lógica pura y determinista, sin modelo de lenguaje: el correo, el
 * consentimiento (Ley 1581 de 2012) y lo que se envía no pueden depender de que
 * un LLM los interprete bien. El chat solo muestra lo que esto dice.
 */

export type Idioma = "es" | "en"

export type Paso = "reto" | "nombre" | "correo" | "whatsapp" | "consentimiento" | "enviando" | "cancelado"

export type EstadoAgenda = {
  idioma: Idioma
  paso: Paso
  reto?: string
  nombre?: string
  email?: string
  whatsapp?: string
}

/** Lo que espera /api/leads. */
export type SolicitudLead = {
  nombre: string
  email: string
  reto?: string
  mensaje: string
  origen: "chat-home"
  idioma: Idioma
  consentimiento: true
}

export type Resultado = { estado: EstadoAgenda; dice: string[]; solicitud?: SolicitudLead }

// Pedidos cortos y directos: "agendar", "book a call", "que me contacten".
// Un reto largo que solo menciona "contact center" no es un pedido de cita.
const INTENCION =
  /\b(agend\w*|cita|reuni[oó]n|ll[aá]m\w*|contact[ae]\w*|book\w*|schedule\w*|appointment|meeting|call me|reach me|contact me)\b/i
const LARGO_MAXIMO = 60

export function quiereAgendar(texto: string): boolean {
  const t = texto.trim()
  return t.length <= LARGO_MAXIMO && INTENCION.test(t)
}

const CANCELAR = /^(cancelar|cancel|salir|exit|olv[ií]dalo|never ?mind)\.?$/i
const SALTAR = /^(no|saltar|omitir|skip|no gracias|no thanks|ninguno|none|-)\.?$/i
// Sin \b: en JavaScript la "í" no cuenta como letra y "sí," no casaría.
const FIN = String.raw`(?=$|[\s,.!;:])`
const SI = new RegExp(String.raw`^(s[ií]|yes|y|acepto|autorizo|ok|okay|de acuerdo|i agree|agree)${FIN}`, "i")
const NO = new RegExp(String.raw`^(no|nop|nope)${FIN}`, "i")
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const TEXTOS = {
  es: {
    reto: "Con gusto le ayudo a agendar. Primero, ¿qué le gustaría revisar con el equipo?",
    nombre: "Con gusto. Para que el equipo lo contacte, ¿cuál es su nombre?",
    nombreCorto: "¿Me escribe su nombre, por favor?",
    correo: (n: string) => `Gracias, ${n}. ¿A qué correo le escribimos?`,
    correoMal: "Ese correo no parece completo. ¿Me lo escribe de nuevo?",
    whatsapp: "¿Quiere dejar también un WhatsApp? Si no, escriba «no».",
    whatsappMal: "No reconocí ese número. Escríbalo con su indicativo, o «no» para seguir sin él.",
    consentimiento: (d: EstadoAgenda) =>
      `Anoté: ${d.nombre}, ${d.email}${d.whatsapp ? `, WhatsApp ${d.whatsapp}` : ""}. ¿Autoriza a Hunter Solutions Tech a tratar estos datos para responder su solicitud, según la Ley 1581 de 2012 y la política de privacidad? Responda «sí» o «no».`,
    consentimientoDuda: "Necesito un «sí» o un «no» para seguir.",
    enviando: "Perfecto, se lo paso al equipo…",
    cancelado: "Listo, no guardé nada. Si cambia de opinión, escriba «agendar».",
    noAutoriza: "Entendido, no envío nada. Si cambia de opinión, escriba «agendar».",
  },
  en: {
    reto: "Happy to help you book a call. First, what would you like to go over with the team?",
    nombre: "Sure. So the team can reach you, what's your name?",
    nombreCorto: "Could you type your name, please?",
    correo: (n: string) => `Thanks, ${n}. Which email should we write to?`,
    correoMal: "That email doesn't look complete. Could you type it again?",
    whatsapp: "Would you like to leave a WhatsApp number too? If not, type \"no\".",
    whatsappMal: "I didn't recognise that number. Include the country code, or type \"no\" to continue without it.",
    consentimiento: (d: EstadoAgenda) =>
      `Got it: ${d.nombre}, ${d.email}${d.whatsapp ? `, WhatsApp ${d.whatsapp}` : ""}. Do you authorise Hunter Solutions Tech to process this data to answer your request, under Colombian Law 1581 of 2012 and our privacy policy? Reply "yes" or "no".`,
    consentimientoDuda: "I need a \"yes\" or a \"no\" to continue.",
    enviando: "Great, passing it to the team…",
    cancelado: "Done, I didn't keep anything. If you change your mind, type \"book\".",
    noAutoriza: "Understood, I won't send anything. If you change your mind, type \"book\".",
  },
} as const

/** Empieza a agendar. Si ya hubo una pregunta en el chat, esa es el reto. */
export function iniciarAgenda(idioma: Idioma, retoPrevio?: string): Resultado {
  const t = TEXTOS[idioma]
  const reto = retoPrevio?.trim()
  if (reto) return { estado: { idioma, paso: "nombre", reto }, dice: [t.nombre] }
  return { estado: { idioma, paso: "reto" }, dice: [t.reto] }
}

/** Mensajes que Rastro dice al terminar el envío. */
export function despedida(idioma: Idioma, nombre: string, ok: boolean, correoMarca: string): string {
  if (idioma === "en") {
    return ok
      ? `Done, ${nombre}. The team will write to you within one business day to set up the 30 minutes.`
      : `I couldn't register the request right now. Please write to ${correoMarca} and the team will get back to you.`
  }
  return ok
    ? `Listo, ${nombre}. El equipo le escribe en menos de un día hábil para agendar los 30 minutos.`
    : `No pude registrar la solicitud en este momento. Escríbanos a ${correoMarca} y el equipo le responde.`
}

export function avanzar(estado: EstadoAgenda, entrada: string): Resultado {
  const t = TEXTOS[estado.idioma]
  const texto = entrada.trim()

  if (CANCELAR.test(texto)) {
    return { estado: { ...estado, paso: "cancelado" }, dice: [t.cancelado] }
  }

  switch (estado.paso) {
    case "reto":
      return { estado: { ...estado, paso: "nombre", reto: texto }, dice: [t.nombre] }

    case "nombre": {
      if (texto.length < 2) return { estado, dice: [t.nombreCorto] }
      const nombre = texto.slice(0, 120)
      return { estado: { ...estado, paso: "correo", nombre }, dice: [t.correo(nombre.split(/\s+/)[0])] }
    }

    case "correo": {
      const email = texto.toLowerCase()
      if (!CORREO.test(email) || email.length > 160) return { estado, dice: [t.correoMal] }
      return { estado: { ...estado, paso: "whatsapp", email }, dice: [t.whatsapp] }
    }

    case "whatsapp": {
      if (SALTAR.test(texto)) {
        const siguiente = { ...estado, paso: "consentimiento" as const }
        return { estado: siguiente, dice: [t.consentimiento(siguiente)] }
      }
      const digitos = texto.replace(/\D/g, "")
      if (digitos.length < 7 || digitos.length > 15) return { estado, dice: [t.whatsappMal] }
      const siguiente = { ...estado, paso: "consentimiento" as const, whatsapp: texto.slice(0, 30) }
      return { estado: siguiente, dice: [t.consentimiento(siguiente)] }
    }

    case "consentimiento": {
      if (NO.test(texto)) return { estado: { ...estado, paso: "cancelado" }, dice: [t.noAutoriza] }
      if (!SI.test(texto)) return { estado, dice: [t.consentimientoDuda] }
      const partes = [
        estado.whatsapp ? `WhatsApp: ${estado.whatsapp}.` : null,
        `Idioma: ${estado.idioma}.`,
        "Solicitado desde el chat de la home.",
      ].filter(Boolean)
      return {
        estado: { ...estado, paso: "enviando" },
        dice: [t.enviando],
        solicitud: {
          nombre: estado.nombre!,
          email: estado.email!,
          ...(estado.reto ? { reto: estado.reto.slice(0, 1000) } : {}),
          mensaje: partes.join(" "),
          origen: "chat-home",
          idioma: estado.idioma,
          consentimiento: true,
        },
      }
    }

    default:
      return { estado, dice: [] }
  }
}
