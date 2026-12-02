import { generateText } from "ai"
import {
  AGENT_MODEL,
  buildSystemPrompt,
  getClientIp,
  parseLocale,
  parseMessages,
  rateLimit,
  type ChatMessage,
} from "@/lib/agents/runtime"
import {
  correctiveInstruction,
  faltaRango,
  safeFallback,
  stripMarkdown,
  validateAgentOutput,
} from "@/lib/agents/guardrails"
import { roleFor } from "@/lib/agents/roles"

export const maxDuration = 30

/** Encapsula la entrada del usuario como dato (E5-S5) */
function wrapUserContent(messages: ChatMessage[]): ChatMessage[] {
  return messages.map((m) =>
    m.role === "user"
      ? {
          role: "user" as const,
          content: `<entrada_del_visitante>\n${m.content}\n</entrada_del_visitante>`,
        }
      : m,
  )
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ agent: string }> },
) {
  const { agent } = await params
  if (!roleFor(agent, "es")) {
    return Response.json({ error: "Agente no encontrado" }, { status: 404 })
  }

  if (!(await rateLimit(`${agent}:${getClientIp(req)}`))) {
    return Response.json(
      { error: "Límite de mensajes alcanzado. Intente de nuevo en unos minutos." },
      { status: 429 },
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Cuerpo inválido" }, { status: 400 })
  }
  const messages = parseMessages(body)
  if (!messages) {
    return Response.json({ error: "Mensajes inválidos" }, { status: 400 })
  }

  const locale = parseLocale(body)
  const system = buildSystemPrompt(roleFor(agent, locale)!, locale)
  const wrapped = wrapUserContent(messages)

  try {
    let { text } = await generateText({
      model: AGENT_MODEL,
      system,
      messages: wrapped,
      abortSignal: AbortSignal.timeout(20_000),
    })

    let violations = validateAgentOutput(text)
    if (violations.length > 0) {
      console.warn(`[guardrails] ${agent}:`, violations.map((v) => v.detalle).join(" | "))
      const retry = await generateText({
        model: AGENT_MODEL,
        system,
        messages: [
          ...wrapped,
          { role: "assistant" as const, content: text },
          { role: "user" as const, content: correctiveInstruction(violations) },
        ],
        abortSignal: AbortSignal.timeout(20_000),
      })
      text = retry.text
      violations = validateAgentOutput(text)
      if (violations.length > 0) {
        console.warn(`[guardrails] ${agent}: fallo tras reintento, respuesta segura`)
        text = safeFallback(locale)
      }
    }

    // El Agente de Diagnóstico debe dar el rango publicado cuando recomienda un
    // servicio (si solo hizo una pregunta de precisión, no hay cierre y no aplica).
    // Faltar el rango no es peligroso: se pide una vez y, si vuelve a faltar,
    // se entrega la respuesta tal cual en lugar de la respuesta segura.
    const recomienda = text.includes("«agendar»") || text.includes('"book"')
    if (agent === "diagnostico" && recomienda && faltaRango(text)) {
      console.warn(`[guardrails] ${agent}: respuesta sin rango, se pide de nuevo`)
      const retry = await generateText({
        model: AGENT_MODEL,
        system,
        messages: [
          ...wrapped,
          { role: "assistant" as const, content: text },
          {
            role: "user" as const,
            content:
              "Tu respuesta no incluyó el rango de inversión publicado del servicio que recomendaste. Reescríbela igual, en el mismo idioma y en prosa corrida sin numerar, agregando el nivel y su rango en COP sin IVA tal como aparece en la tabla de capacidades.",
          },
        ],
        abortSignal: AbortSignal.timeout(20_000),
      })
      if (validateAgentOutput(retry.text).length === 0 && !faltaRango(retry.text)) text = retry.text
    }

    return new Response(stripMarkdown(text), {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    })
  } catch (error) {
    console.warn(`[agents] ${agent}: error del modelo`, error)
    return Response.json({ error: "Agente no disponible" }, { status: 503 })
  }
}
