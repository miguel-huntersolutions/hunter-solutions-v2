import { formatLevelRange, levels, services } from "@/content"
import type { AgentLocale } from "./runtime"

/**
 * Guardrails de salida (E5-S4): la respuesta del modelo se valida ANTES de
 * devolverse al cliente. Si falla, se reintenta una vez con instrucción
 * correctiva; si vuelve a fallar, se devuelve la respuesta segura.
 */

export type GuardrailViolation =
  | { tipo: "importe_no_publicado"; detalle: string }
  | { tipo: "garantia_de_resultado"; detalle: string }
  | { tipo: "solicitud_datos_sensibles"; detalle: string }
  | { tipo: "expresion_retirada"; detalle: string }

/** Importes en millones COP permitidos (bordes de los rangos publicados) */
const ALLOWED_MILLIONS = new Set<number>()
for (const l of levels) {
  ALLOWED_MILLIONS.add(l.rangoMin / 1_000_000)
  ALLOWED_MILLIONS.add(l.rangoMax / 1_000_000)
}

// "$10 millones", "10 millones de pesos", "$50.000.000", "COP 10M"
const AMOUNT_PATTERNS = [
  /\$?\s?(\d{1,3})\s?(?:millones|millón)/gi,
  /\$\s?(\d{1,3})(?:[.,]\d{3}){2,}/g,
  // Inglés: "COP 10 million", "10 million pesos"
  /\$?\s?(\d{1,3})\s?million/gi,
]

const GUARANTEE_PATTERN =
  /garantizamos|garantizado|garantía de resultado|retorno garantizado|roi garantizado|\bwe guarantee\b|\bguaranteed\b|\bguarantee (?:of )?(?:results|returns|roi)\b/i

// "Nómina digital" salió del vocabulario de marca: la oferta se nombra
// "Fuerza Laboral Digital" o "capacidades digitales".
const EXPRESION_RETIRADA_PATTERN = /n[oó]mina digital/i

const SENSITIVE_REQUEST_PATTERN =
  /(?:dame|envíe|envía|comparta|comparte|necesito|indíqueme|escriba)[^.]{0,60}(?:cédula|tarjeta de crédito|número de tarjeta|contraseña|credenciales)/i

/** Limpieza defensiva: el modelo debe responder en texto plano, pero si
 * cuela markdown (negritas, encabezados) lo eliminamos antes de mostrarlo. */
const SENSITIVE_REQUEST_PATTERN_EN =
  /(?:give me|send me|share|provide|enter|tell me)[^.]{0,60}(?:id number|national id|credit card|card number|password|credentials)/i

export function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*]\s+/gm, "· ")
}

export function validateAgentOutput(text: string): GuardrailViolation[] {
  const violations: GuardrailViolation[] = []

  for (const pattern of AMOUNT_PATTERNS) {
    pattern.lastIndex = 0
    let match: RegExpExecArray | null
    while ((match = pattern.exec(text)) !== null) {
      const raw = match[1] ?? match[0]
      const millions = Number.parseInt(String(raw).replace(/\D/g, ""), 10)
      if (Number.isFinite(millions) && millions > 0 && !ALLOWED_MILLIONS.has(millions)) {
        violations.push({
          tipo: "importe_no_publicado",
          detalle: `Importe fuera de los rangos publicados: ${match[0]}`,
        })
      }
    }
  }

  if (GUARANTEE_PATTERN.test(text)) {
    violations.push({
      tipo: "garantia_de_resultado",
      detalle: "La respuesta promete garantía de resultado.",
    })
  }

  if (EXPRESION_RETIRADA_PATTERN.test(text)) {
    violations.push({
      tipo: "expresion_retirada",
      detalle: 'La respuesta usa "nómina digital", una expresión retirada del vocabulario de marca.',
    })
  }

  if (SENSITIVE_REQUEST_PATTERN.test(text) || SENSITIVE_REQUEST_PATTERN_EN.test(text)) {
    violations.push({
      tipo: "solicitud_datos_sensibles",
      detalle: "La respuesta solicita datos sensibles.",
    })
  }

  return violations
}

/**
 * true si la respuesta no trae ningún importe en pesos. El Agente de
 * Diagnóstico debe dar siempre el rango publicado del servicio que recomienda;
 * sin esta revisión lo omitía en tres de cada cuatro respuestas.
 */
export function faltaRango(text: string): boolean {
  const hayMoneda = /\bCOP\b|pesos|\$/i.test(text)
  const hayCifra = /\d{1,3}(?:[.,]\d{3})+|\d+\s?(?:millones|millón|million)/i.test(text)
  return !(hayMoneda && hayCifra)
}

export function correctiveInstruction(violations: GuardrailViolation[]): string {
  const reasons = violations.map((v) => v.detalle).join(" | ")
  return [
    "Tu respuesta anterior violó las reglas de publicación y fue descartada. Motivos: " + reasons,
    "Reescríbela cumpliendo: usa SOLO los rangos publicados por nivel " +
      levels.map((l) => `${l.nombre}: ${formatLevelRange(l.id)}`).join("; ") +
      " (COP, sin IVA).",
    "No prometas garantías de resultado ni de retorno. No pidas datos sensibles.",
    'No uses la expresión "nómina digital": la oferta se llama Fuerza Laboral Digital o capacidades digitales.',
    "Responde en el mismo idioma de tu respuesta anterior.",
  ].join(" ")
}

export const SAFE_FALLBACK =
  "Prefiero no improvisar una respuesta sobre eso. Lo que sí puedo decirle con certeza está publicado en la página: el catálogo de servicios por niveles con sus rangos de referencia, la metodología de cuatro etapas y la gobernanza completa. Si quiere una lectura seria de su caso, escriba «agendar» en el chat de la página de inicio y Rastro le toma los datos para la sesión de diagnóstico de 30 minutos sin costo."

export const SAFE_FALLBACK_EN =
  "I'd rather not guess on that one. What I can tell you for certain is published on this site: the service catalog by level with its reference ranges, the four-stage methodology and the full governance framework. If you want a serious read of your case, type \"book\" in the chat on the home page and Rastro will take your details for the free 30-minute diagnostic session."

export function safeFallback(locale: AgentLocale): string {
  return locale === "en" ? SAFE_FALLBACK_EN : SAFE_FALLBACK
}

/** Nombres de servicio publicados, útil para trazas de monitoreo */
export const PUBLISHED_SERVICE_NAMES = services.map((s) => s.nombre)
