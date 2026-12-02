"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowUp } from "lucide-react"
import { Rastro, type RastroEstado } from "@/components/brand/rastro"
import { useAgentChat } from "@/components/agents/use-agent-chat"
import { NIDO_ID, RastroLibre, useRastroLibre, type RastroLibreHandle } from "@/components/home/rastro-libre"
import type { HomeCopy, HomeLocale } from "@/content/home"

/**
 * El chat de la home: Rastro grande y, debajo, la conversación con el Agente
 * de Diagnóstico en el idioma de la página.
 *
 * Rastro no tiene estado propio: lo deriva de la conversación, así la cara y el
 * hilo no pueden contradecirse. Quieto mientras nadie escribe, atento cuando
 * alguien enfoca el campo, mueve el hocico mientras llega la respuesta y se
 * pone en alerta si el agente falla.
 */
export function RastroChat({ copy, locale }: { copy: HomeCopy["chat"]; locale: HomeLocale }) {
  const [input, setInput] = useState("")
  const [enfocado, setEnfocado] = useState(false)
  const [encendiendo, setEncendiendo] = useState(true)
  const [boca, setBoca] = useState(false)
  const rastro = useRef<RastroLibreHandle>(null)
  const [saltos, setSaltos] = useState(0)
  const libre = useRastroLibre()
  const { messages, status, send, lastAssistantMessage, scrollRef } = useAgentChat(
    "/api/agents/diagnostico",
    locale,
  )

  // El sprite se dibuja fila por fila una sola vez. Después se quita la clase
  // para que los píxeles que cambian con el gesto no vuelvan a animarse.
  useEffect(() => {
    const t = window.setTimeout(() => setEncendiendo(false), 1400)
    return () => window.clearTimeout(t)
  }, [])

  // Mientras llega la respuesta, Rastro alterna dos gestos: parece que habla.
  // Con movimiento reducido se queda en "hablando", sin parpadeo.
  useEffect(() => {
    if (status !== "loading") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const t = window.setInterval(() => setBoca((b) => !b), 220)
    return () => {
      window.clearInterval(t)
      setBoca(false)
    }
  }, [status])

  const estado: RastroEstado =
    status === "error"
      ? "alerta"
      : status === "loading"
        ? boca
          ? "atento"
          : "hablando"
        : messages.length === 0 && !enfocado && !input
          ? "reposo"
          : "atento"

  async function enviar(texto: string) {
    if (!texto.trim() || status === "loading") return
    setInput("")
    rastro.current?.preguntar()
    const resultado = await send(texto)
    if (resultado !== "omitido") rastro.current?.terminar(resultado)
  }

  const ultimo = messages[messages.length - 1]
  const esperando = status === "loading" && (!ultimo || ultimo.role === "user" || ultimo.content === "")

  return (
    <div className="flex flex-col">
      <div className="entra flex items-end gap-2" style={{ "--retraso": "0.15s" } as React.CSSProperties}>
        {/* El nido: el sitio de Rastro en el chat. Con Rastro suelto queda vacío
            y él vuelve aquí a buscar cada vez que alguien pregunta. Quieto
            (teléfono o movimiento reducido), vive aquí y al tocarlo salta. */}
        <div id={NIDO_ID} className="h-[144px] w-[144px] shrink-0">
          {!libre && (
            <button
              type="button"
              aria-label={copy.rastro.jugar}
              onClick={() => setSaltos((n) => n + 1)}
              className="block touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-claro"
            >
              <span key={saltos} className={`block ${saltos > 0 ? "rastro-salta" : ""}`}>
                <Rastro
                  estado={estado}
                  px={9}
                  decorativo
                  entrada={encendiendo}
                  className={estado === "reposo" ? "rastro-respira" : undefined}
                />
              </span>
            </button>
          )}
        </div>
        {libre && (
          <RastroLibre ref={rastro} textos={copy.rastro} />
        )}
        <h2 className="pb-1 text-body font-semibold text-white text-balance">{copy.titulo}</h2>
      </div>

      <div
        className="entra mt-2 flex flex-col bg-ink"
        style={{ "--retraso": "0.45s" } as React.CSSProperties}
      >
        {/* Sin aria-live sobre el hilo: con la respuesta llegando por partes, un
            lector de pantalla releería todo en cada actualización. El anuncio lo
            hace la región viva de más abajo, una vez y con la respuesta completa. */}
        <div ref={scrollRef} className="flex max-h-[38svh] min-h-[200px] flex-col gap-2 overflow-y-auto overscroll-contain p-3">
          {messages.length === 0 && (
            <div className="flex flex-col items-start gap-1">
              <p className="text-body text-line/80">{copy.intro}</p>
              {copy.sugerencias.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void enviar(s)}
                  className="touch-manipulation bg-noche-linea/50 px-2 py-1 text-left text-body text-white transition-colors hover:bg-teal-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-claro active:translate-y-px"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {messages.map((m, i) =>
            m.role === "assistant" && m.content === "" ? null : (
              <p
                key={i}
                className={`entra max-w-[88%] px-2 py-1.5 text-body leading-relaxed whitespace-pre-wrap break-words ${
                  m.role === "user" ? "self-end bg-teal-dark text-white" : "self-start bg-noche text-line"
                }`}
              >
                {m.content}
              </p>
            ),
          )}

          {esperando && (
            <p role="status" className="flex items-center gap-1 self-start px-2 py-1.5">
              <span className="sr-only">{copy.pensando}</span>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  aria-hidden
                  className="pensando-punto block h-1 w-1 bg-teal-claro"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </p>
          )}

          {status === "error" && (
            <p className="self-start bg-noche px-2 py-1.5 text-body leading-relaxed text-line">
              {copy.error}{" "}
              <Link href="/contacto" className="font-semibold text-teal-claro underline underline-offset-2">
                {copy.errorLink}
              </Link>
            </p>
          )}
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {status === "loading" ? "" : lastAssistantMessage}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            void enviar(input)
          }}
          className="flex items-center gap-1 bg-noche-linea/40 p-1 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal-claro"
        >
          <label htmlFor={`rastro-${locale}`} className="sr-only">
            {copy.placeholder}
          </label>
          <input
            id={`rastro-${locale}`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => {
              setEnfocado(true)
              rastro.current?.enfocar()
            }}
            onBlur={() => setEnfocado(false)}
            placeholder={copy.placeholder}
            name="mensaje"
            autoComplete="off"
            maxLength={2000}
            className="min-h-[44px] min-w-0 flex-1 bg-transparent px-2 text-body text-white outline-none placeholder:text-line/50"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            aria-label={copy.enviar}
            className="flex h-[44px] w-[44px] shrink-0 items-center justify-center bg-teal text-white transition-[background-color,transform] hover:bg-teal-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-claro active:translate-y-px disabled:opacity-40"
          >
            <ArrowUp size={20} aria-hidden />
          </button>
        </form>
      </div>

      <p className="entra mt-1 text-caption leading-snug text-line/60" style={{ "--retraso": "0.6s" } as React.CSSProperties}>
        {copy.aviso}{" "}
        <Link href="/legal/uso-de-ia" className="underline underline-offset-2 hover:text-white">
          {copy.avisoLink}
        </Link>
      </p>
    </div>
  )
}
