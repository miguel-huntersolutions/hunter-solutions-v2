"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUp } from "lucide-react"
import { Rastro, type RastroEstado } from "@/components/brand/rastro"
import { useAgentChat } from "@/components/agents/use-agent-chat"
import {
  NIDO_ID,
  PATIO_ID,
  RastroLibre,
  useRastroLibre,
  type RastroLibreHandle,
} from "@/components/home/rastro-libre"
import type { HomeCopy, HomeLocale } from "@/content/home"
import { brand } from "@/content/brand"
import { avanzar, despedida, iniciarAgenda, quiereAgendar, type EstadoAgenda } from "@/lib/agenda"

/** Un mensaje del agendamiento: no pasa por el modelo, lo dice Rastro o el visitante. */
type Extra = { despuesDe: number; role: "user" | "rastro"; content: string }

/**
 * La home entera es esta conversación, como una terminal: una columna ancha
 * con la frase de Hunter como bienvenida, el hilo con Rastro y el prompt
 * grande abajo. No hay menús ni enlaces que saquen de la página; todo pasa
 * hablando con Rastro.
 *
 * En escritorio ancho, Rastro vive en el margen izquierdo: pasea por él, juega
 * con el puntero y baja a su nido, junto al prompt, cada vez que alguien
 * pregunta. En pantallas pequeñas o con movimiento reducido se queda en la
 * bienvenida y al tocarlo salta.
 */
export function RastroChat({ t, locale }: { t: HomeCopy; locale: HomeLocale }) {
  const copy = t.chat
  const [input, setInput] = useState("")
  const [enfocado, setEnfocado] = useState(false)
  const [encendiendo, setEncendiendo] = useState(true)
  const [saltos, setSaltos] = useState(0)
  const [agenda, setAgenda] = useState<EstadoAgenda | null>(null)
  const [extras, setExtras] = useState<Extra[]>([])
  const [enviandoLead, setEnviandoLead] = useState(false)
  const rastro = useRef<RastroLibreHandle>(null)
  const campo = useRef<HTMLInputElement>(null)
  const libre = useRastroLibre()
  const { messages, status, send, scrollRef } = useAgentChat(
    "/api/agents/diagnostico",
    locale,
  )

  useEffect(() => {
    const t = window.setTimeout(() => setEncendiendo(false), 1400)
    return () => window.clearTimeout(t)
  }, [])

  const estado: RastroEstado =
    status === "error"
      ? "alerta"
      : status === "loading"
        ? "hablando"
        : messages.length === 0 && !enfocado && !input
          ? "reposo"
          : "atento"

  const bajar = () =>
    window.requestAnimationFrame(() =>
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }),
    )

  function decir(role: Extra["role"], textos: readonly string[]) {
    setExtras((e) => [...e, ...textos.map((content) => ({ despuesDe: messages.length, role, content }))])
  }

  /** Arranca el agendamiento. El reto es la primera pregunta que hizo el visitante. */
  function empezarAgenda(textoVisitante?: string) {
    if (textoVisitante) decir("user", [textoVisitante])
    const primera = messages.find((m) => m.role === "user")?.content
    const r = iniciarAgenda(locale, primera)
    setAgenda(r.estado)
    decir("rastro", r.dice)
    rastro.current?.preguntar(copy.rastro.anotando)
    bajar()
    window.requestAnimationFrame(() => campo.current?.focus({ preventScroll: true }))
  }

  async function seguirAgenda(estadoActual: EstadoAgenda, texto: string) {
    decir("user", [texto])
    const r = avanzar(estadoActual, texto)
    decir("rastro", r.dice)
    bajar()
    if (r.estado.paso === "cancelado") {
      setAgenda(null)
      rastro.current?.terminar("ok", null)
      return
    }
    setAgenda(r.estado)
    if (!r.solicitud) return

    setEnviandoLead(true)
    let ok = false
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(r.solicitud),
      })
      ok = res.ok
    } catch {
      ok = false
    }
    setEnviandoLead(false)
    setAgenda(null)
    decir("rastro", [despedida(locale, r.solicitud.nombre.split(/\s+/)[0], ok, brand.email)])
    rastro.current?.terminar(ok ? "ok" : "error", ok ? copy.rastro.anotado : null)
    bajar()
  }

  async function enviar(texto: string) {
    const limpio = texto.trim()
    if (!limpio || status === "loading" || enviandoLead) return
    setInput("")
    if (agenda) return void seguirAgenda(agenda, limpio)
    if (quiereAgendar(limpio)) return empezarAgenda(limpio)

    rastro.current?.preguntar()
    // El hilo crece hacia abajo: se baja al final para ver la respuesta.
    bajar()
    const resultado = await send(limpio)
    if (resultado !== "omitido") rastro.current?.terminar(resultado)
  }

  const ultimo = messages[messages.length - 1]
  const esperando = status === "loading" && (!ultimo || ultimo.role === "user" || ultimo.content === "")
  const retraso = (s: number) => ({ "--retraso": `${s}s` }) as React.CSSProperties

  // El hilo mezcla lo que responde el modelo con lo que dice Rastro al agendar,
  // cada cosa en el orden en que pasó.
  const hilo: { key: string; role: "user" | "assistant" | "rastro"; content: string }[] = []
  const extrasTras = (n: number) =>
    extras.forEach((e, j) => e.despuesDe === n && hilo.push({ key: `x${j}`, role: e.role, content: e.content }))
  extrasTras(0)
  messages.forEach((m, i) => {
    if (!(m.role === "assistant" && m.content === "")) hilo.push({ key: `m${i}`, role: m.role, content: m.content })
    extrasTras(i + 1)
  })
  // Lo último que dijo alguien que no es el visitante: es lo que se anuncia.
  const anuncio = [...hilo].reverse().find((m) => m.role !== "user")?.content ?? ""
  const placeholder = agenda && agenda.paso in copy.agenda.placeholder
    ? copy.agenda.placeholder[agenda.paso as keyof typeof copy.agenda.placeholder]
    : copy.placeholder
  const atributosCampo =
    agenda?.paso === "correo"
      ? { inputMode: "email" as const, autoComplete: "email", type: "text" }
      : agenda?.paso === "whatsapp"
        ? { inputMode: "tel" as const, autoComplete: "tel", type: "text" }
        : agenda?.paso === "nombre"
          ? { autoComplete: "name", type: "text" }
          : { autoComplete: "off", type: "text" }

  return (
    <div className="relative flex min-h-0 flex-1">
      {/* El margen izquierdo es el patio de Rastro; abajo, junto al prompt, su nido. */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[calc((100vw-1000px)/2)] xl:block">
        <div id={PATIO_ID} className="absolute inset-x-4 bottom-[200px] top-6" />
        <div id={NIDO_ID} className="absolute bottom-6 right-2 h-[144px] w-[144px]" />
      </div>
      {libre && <RastroLibre ref={rastro} textos={copy.rastro} />}

      <div className="mx-auto flex min-h-0 w-full max-w-[1000px] flex-1 flex-col px-2 md:px-4">
        {/* Sin aria-live sobre el hilo: con la respuesta llegando por partes, un
            lector de pantalla releería todo en cada actualización. El anuncio lo
            hace la región viva de más abajo, una vez y con la respuesta completa. */}
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pb-4 pt-4 md:pt-8">
          <section aria-labelledby="bienvenida" className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              {!libre && (
                <button
                  type="button"
                  aria-label={copy.rastro.jugar}
                  onClick={() => setSaltos((n) => n + 1)}
                  className="shrink-0 touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-claro"
                >
                  <span key={saltos} className={`block ${saltos > 0 ? "rastro-salta" : ""}`}>
                    <Rastro
                      estado={estado}
                      px={5}
                      decorativo
                      entrada={encendiendo}
                      className={estado === "reposo" ? "rastro-respira" : undefined}
                    />
                  </span>
                </button>
              )}
              <p className="entra font-mono text-body font-bold text-teal-claro" style={retraso(0.05)}>
                {copy.titulo}
              </p>
            </div>

            <h1
              id="bienvenida"
              className="font-mono font-extrabold tracking-[-0.03em] text-white text-[clamp(1.55rem,4.8vw,4.4rem)] leading-[1.02]"
            >
              {t.h1Lineas.map((linea, i) => (
                <span
                  key={linea}
                  className="hero-line block whitespace-nowrap"
                  style={{ animationDelay: `${0.1 + i * 0.28}s` }}
                >
                  {linea}
                </span>
              ))}
            </h1>

            <p className="entra max-w-[60ch] text-lead leading-relaxed text-line" style={retraso(0.7)}>
              {t.apoyo}
            </p>

            {hilo.length === 0 && (
              <div className="entra mt-2 flex flex-col items-start gap-1.5" style={retraso(0.9)}>
                <p className="text-body text-line/70">{copy.intro}</p>
                {copy.sugerencias.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void enviar(s)}
                    className="group flex touch-manipulation items-baseline gap-2 text-left text-lead text-white transition-colors hover:text-teal-claro focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-claro"
                  >
                    <span aria-hidden className="font-mono text-teal-claro transition-transform group-hover:translate-x-1">
                      ›
                    </span>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </section>

          {hilo.length > 0 && (
            <ol className="mt-8 flex flex-col gap-6" aria-label={copy.titulo}>
              {hilo.map((m) => (
                <li key={m.key} className="entra">
                  {m.role === "user" ? (
                    <p className="flex gap-2 bg-noche-linea/40 px-3 py-2 font-mono text-lead text-white break-words">
                      <span aria-hidden className="text-teal-claro">
                        ›
                      </span>
                      <span className="min-w-0 whitespace-pre-wrap">{m.content}</span>
                    </p>
                  ) : (
                    <div className="flex gap-3">
                      <Rastro estado="atento" px={3} compacto decorativo className="mt-1 shrink-0" />
                      <p className="min-w-0 whitespace-pre-wrap break-words text-lead leading-relaxed text-line">
                        {m.content}
                      </p>
                    </div>
                  )}
                </li>
              ))}

              {esperando && (
                <li role="status" className="flex items-center gap-3">
                  <Rastro estado="hablando" px={3} compacto decorativo className="shrink-0" />
                  <span className="sr-only">{copy.pensando}</span>
                  <span aria-hidden className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="pensando-punto block h-1.5 w-1.5 bg-teal-claro"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </span>
                </li>
              )}

              {status === "error" && !agenda && (
                <li className="flex gap-3">
                  <Rastro estado="alerta" px={3} compacto decorativo className="mt-1 shrink-0" />
                  <p className="text-lead leading-relaxed text-line">{copy.error}</p>
                </li>
              )}

              {/* Después de cada respuesta del agente, agendar está a un clic. */}
              {!agenda && status === "idle" && ultimo?.role === "assistant" && ultimo.content && !enviandoLead && (
                <li className="pl-[60px]">
                  <button
                    type="button"
                    onClick={() => empezarAgenda()}
                    className="inline-flex min-h-[44px] items-center gap-2 bg-teal-claro px-3 py-1 text-body font-semibold text-noche transition-[background-color,transform] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-px"
                  >
                    {copy.agenda.boton}
                  </button>
                </li>
              )}

              {/* El consentimiento se responde con un clic; la política abre aparte. */}
              {agenda?.paso === "consentimiento" && (
                <li className="flex flex-wrap items-center gap-2 pl-[60px]">
                  <button
                    type="button"
                    onClick={() => void enviar(copy.agenda.si)}
                    className="inline-flex min-h-[44px] items-center bg-teal-claro px-3 py-1 text-body font-semibold text-noche transition-[background-color,transform] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-px"
                  >
                    {copy.agenda.si}
                  </button>
                  <button
                    type="button"
                    onClick={() => void enviar(copy.agenda.no)}
                    className="inline-flex min-h-[44px] items-center bg-noche-linea/60 px-3 py-1 text-body font-semibold text-white transition-colors hover:bg-noche-linea focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {copy.agenda.no}
                  </button>
                  <a
                    href="/privacidad"
                    target="_blank"
                    rel="noopener"
                    className="px-1 text-body text-line/70 underline underline-offset-2 hover:text-white"
                  >
                    {copy.agenda.politica}
                  </a>
                </li>
              )}

              {enviandoLead && (
                <li role="status" className="flex items-center gap-3">
                  <Rastro estado="hablando" px={3} compacto decorativo className="shrink-0" />
                  <span className="sr-only">{copy.rastro.anotando}</span>
                  <span aria-hidden className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="pensando-punto block h-1.5 w-1.5 bg-teal-claro"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </span>
                </li>
              )}
            </ol>
          )}
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {status === "loading" ? "" : anuncio}
        </p>

        <div className="entra pb-3 pt-2" style={retraso(0.5)}>
          {/* noValidate: el correo lo valida Rastro en la conversación, no el navegador. */}
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              void enviar(input)
            }}
            className="flex items-center gap-2 bg-ink py-1.5 pl-3 pr-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal-claro"
          >
            <span aria-hidden className="font-mono text-h3 font-bold text-teal-claro">
              ›
            </span>
            <label htmlFor={`rastro-${locale}`} className="sr-only">
              {copy.placeholder}
            </label>
            <input
              ref={campo}
              id={`rastro-${locale}`}
              name="mensaje"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => {
                setEnfocado(true)
                rastro.current?.enfocar()
              }}
              onBlur={() => setEnfocado(false)}
              placeholder={placeholder}
              {...atributosCampo}
              spellCheck={agenda?.paso === "correo" ? false : undefined}
              maxLength={2000}
              className="min-h-[56px] min-w-0 flex-1 bg-transparent font-mono text-body text-white outline-none placeholder:text-line/40 md:text-lead"
            />
            <button
              type="submit"
              disabled={status === "loading" || enviandoLead}
              aria-label={copy.enviar}
              className="flex h-[52px] w-[52px] shrink-0 items-center justify-center bg-teal-claro text-noche transition-[background-color,transform] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-px disabled:opacity-40"
            >
              <ArrowUp size={24} aria-hidden />
            </button>
          </form>
          <p className="mt-1.5 text-center text-caption text-line/60">
            {copy.aviso}{" "}
            <a
              href="/legal/uso-de-ia"
              target="_blank"
              rel="noopener"
              hrefLang={locale === "en" ? "es" : undefined}
              className="underline underline-offset-2 hover:text-white"
            >
              {copy.avisoLink}
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
