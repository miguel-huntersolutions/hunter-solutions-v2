"use client"

import { useRef, useState } from "react"
import { track } from "@vercel/analytics"

export type AgentMessage = { role: "user" | "assistant"; content: string }
export type AgentStatus = "idle" | "loading" | "error"

/**
 * La conversación con un agente HST, sin interfaz. La comparten el panel
 * genérico (AgentPanel) y el chat de la home, así que el streaming, el error y
 * la analítica se escriben una sola vez.
 *
 * Degradación explícita: si el endpoint falla, el hilo vuelve a como estaba y
 * el estado pasa a "error" para que la interfaz ofrezca la alternativa humana.
 */
export function useAgentChat(endpoint: string, locale: "es" | "en" = "es") {
  const [messages, setMessages] = useState<AgentMessage[]>([])
  const [status, setStatus] = useState<AgentStatus>("idle")
  const scrollRef = useRef<HTMLDivElement>(null)

  const last = messages[messages.length - 1]
  const lastAssistantMessage = last?.role === "assistant" ? last.content : ""

  /** Devuelve cómo terminó: "ok", "error" o "omitido" si no se envió nada. */
  async function send(text: string): Promise<"ok" | "error" | "omitido"> {
    const content = text.trim()
    if (!content || status === "loading") return "omitido"
    const next: AgentMessage[] = [...messages, { role: "user", content }]
    setMessages(next)
    setStatus("loading")
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, locale }),
      })
      if (!res.ok || !res.body) throw new Error(`status ${res.status}`)
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let assistant = ""
      setMessages((m) => [...m, { role: "assistant", content: "" }])
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        assistant += decoder.decode(value, { stream: true })
        setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: assistant }])
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
      }
      setStatus("idle")
      // Mismo criterio que <Analytics /> en app/layout.tsx: solo en producción.
      if (process.env.NODE_ENV === "production") {
        track("diagnostico_respondido", { endpoint, locale })
      }
    } catch {
      setMessages(next)
      setStatus("error")
      return "error"
    }
    return "ok"
  }

  return { messages, status, send, lastAssistantMessage, scrollRef }
}
