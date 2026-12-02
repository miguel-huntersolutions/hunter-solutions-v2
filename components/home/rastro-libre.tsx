"use client"

import { useCallback, useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import { Rastro, type RastroEstado } from "@/components/brand/rastro"

/**
 * Rastro suelto por la home.
 *
 * Cuatro modos, y solo uno a la vez:
 * - nido:  sentado en su sitio del chat, a tamaño completo.
 * - paseo: camina por el patio (el hueco bajo el botón) a tamaño reducido.
 * - juego: tras un clic, persigue el puntero por toda la pantalla.
 * - busca: alguien escribió en el chat; corre al nido, se mete, olfatea mientras
 *          llega la respuesta y salta cuando la tiene.
 *
 * Solo se suelta con puntero fino, pantalla ancha y sin movimiento reducido. En
 * cualquier otro caso RastroChat lo deja quieto en el nido y esto no se pinta.
 *
 * Va en un portal a <body>: los contenedores de la home se animan con
 * transform, y un ancestro con transform convierte `position: fixed` en
 * relativo a él.
 */

export const NIDO_ID = "rastro-nido"
export const PATIO_ID = "rastro-patio"

const PX = 9
const LADO = 16 * PX
const ESCALA_FUERA = 0.62

type Modo = "nido" | "paseo" | "juego" | "busca"
type Punto = { x: number; y: number }

const CONSULTA = "(min-width: 1280px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"

function suscribir(cb: () => void) {
  const mq = window.matchMedia(CONSULTA)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

/** true cuando Rastro puede andar suelto. En el servidor siempre es false. */
export function useRastroLibre() {
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(CONSULTA).matches,
    () => false,
  )
}

function rect(id: string) {
  return document.getElementById(id)?.getBoundingClientRect() ?? null
}

/** Esquina superior izquierda del sprite para que quede sentado en el nido. */
function puntoNido(): Punto | null {
  const r = rect(NIDO_ID)
  return r ? { x: r.left, y: r.top } : null
}

/** Un punto al azar dentro del patio, contando con el sprite reducido. */
function puntoPatio(): Punto | null {
  const r = rect(PATIO_ID)
  if (!r || r.width < 40 || r.height < 40) return null
  const lado = LADO * ESCALA_FUERA
  const margen = (LADO - lado) / 2
  const x = r.left - margen + Math.random() * Math.max(0, r.width - lado)
  // Escala con origen abajo al centro: el dibujo ocupa la franja inferior.
  const y = r.top - (LADO - lado) + Math.random() * Math.max(0, r.height - lado)
  return { x, y }
}

/** Lo que el chat le avisa a Rastro. */
export type RastroLibreHandle = {
  /** Corre al nido y se queda olfateando. `burbuja` cambia el texto de "Buscando…". */
  preguntar: (burbuja?: string) => void
  enfocar: () => void
  /** Termina la búsqueda. `burbuja` cambia "¡Lo encontré!"; null no muestra nada. */
  terminar: (resultado: "ok" | "error", burbuja?: string | null) => void
}

type Props = {
  textos: { jugar: string; dejarJugar: string; buscando: string; encontrado: string }
  ref?: React.Ref<RastroLibreHandle>
}

export function RastroLibre({ textos, ref }: Props) {
  const [modo, setModo] = useState<Modo>("nido")
  const [pos, setPos] = useState<Punto | null>(null)
  const [duracion, setDuracion] = useState(0)
  const [caminando, setCaminando] = useState(false)
  const [buscando, setBuscando] = useState(false)
  const [salto, setSalto] = useState(0)
  const [estado, setEstado] = useState<RastroEstado>("reposo")
  const [encendiendo, setEncendiendo] = useState(true)
  const [inclinacion, setInclinacion] = useState(0)
  const [burbuja, setBurbuja] = useState<string | null>(null)

  const posRef = useRef<Punto | null>(null)
  const modoRef = useRef<Modo>("nido")
  const buscandoRef = useRef(false)
  const timers = useRef<number[]>([])

  const limpiar = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  const luego = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const cambiarModo = useCallback((m: Modo) => {
    modoRef.current = m
    setModo(m)
  }, [])

  /** Camina en línea recta hasta `destino` a `velocidad` píxeles por segundo. */
  const caminar = useCallback((destino: Punto, velocidad: number, alLlegar?: () => void) => {
    const desde = posRef.current ?? destino
    const dist = Math.hypot(destino.x - desde.x, destino.y - desde.y)
    const ms = Math.max(180, (dist / velocidad) * 1000)
    setInclinacion(destino.x === desde.x ? 0 : destino.x > desde.x ? 6 : -6)
    setDuracion(ms)
    setCaminando(true)
    posRef.current = destino
    setPos(destino)
    luego(ms, () => {
      setCaminando(false)
      setInclinacion(0)
      alLlegar?.()
    })
  }, [])

  const volverAPasear = useCallback(
    (ms: number) => {
      luego(ms, () => {
        if (modoRef.current === "busca" || modoRef.current === "nido") cambiarModo("paseo")
      })
    },
    [cambiarModo],
  )

  useImperativeHandle(
    ref,
    () => ({
      preguntar(texto) {
        const p = puntoNido()
        if (!p) return
        limpiar()
        cambiarModo("busca")
        buscandoRef.current = true
        setBuscando(true)
        setEstado("atento")
        setBurbuja(null)
        caminar(p, 520, () => {
          if (buscandoRef.current) setBurbuja(texto ?? textos.buscando)
        })
      },
      enfocar() {
        if (modoRef.current !== "paseo") return
        const p = puntoNido()
        if (!p) return
        limpiar()
        cambiarModo("nido")
        setEstado("atento")
        caminar(p, 260)
        volverAPasear(12000)
      },
      terminar(resultado, texto) {
        buscandoRef.current = false
        setBuscando(false)
        if (resultado === "error") {
          setEstado("alerta")
          setBurbuja(null)
          volverAPasear(9000)
          return
        }
        setEstado("atento")
        const final = texto === undefined ? textos.encontrado : texto
        setBurbuja(final)
        if (final) setSalto((n) => n + 1)
        luego(2200, () => setBurbuja(null))
        volverAPasear(7000)
      },
    }),
    [caminar, cambiarModo, textos, volverAPasear],
  )

  // ── Arranque: se enciende en el nido y a los pocos segundos sale a pasear.
  useEffect(() => {
    // Espera un cuadro a que el nido tenga su sitio definitivo.
    const r = window.requestAnimationFrame(() => {
      const p = puntoNido()
      if (p) {
        posRef.current = p
        setPos(p)
      }
    })
    luego(1400, () => setEncendiendo(false))
    luego(4200, () => {
      if (modoRef.current === "nido") cambiarModo("paseo")
    })
    return () => {
      window.cancelAnimationFrame(r)
      limpiar()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Paseo: elige un punto del patio, camina, se sienta un rato y repite.
  useEffect(() => {
    if (modo !== "paseo") return
    let vivo = true
    const vuelta = () => {
      if (!vivo || modoRef.current !== "paseo") return
      const destino = puntoPatio()
      if (!destino) return
      setEstado("atento")
      caminar(destino, 110, () => {
        if (!vivo) return
        setEstado(Math.random() < 0.6 ? "reposo" : "atento")
        luego(1800 + Math.random() * 3200, vuelta)
      })
    }
    const t = window.setTimeout(vuelta, 0)
    return () => {
      vivo = false
      window.clearTimeout(t)
    }
  }, [modo, caminar])

  // ── En el nido sigue al nido: el chat crece con cada mensaje y lo desplaza.
  useEffect(() => {
    if (caminando || (modo !== "nido" && modo !== "busca")) return
    const t = window.setInterval(() => {
      const p = puntoNido()
      const actual = posRef.current
      if (!p || !actual || (Math.abs(p.x - actual.x) < 1 && Math.abs(p.y - actual.y) < 1)) return
      setDuracion(160)
      posRef.current = p
      setPos(p)
    }, 200)
    return () => window.clearInterval(t)
  }, [modo, caminando])

  // ── Búsqueda: mientras llega la respuesta, olfatea alternando gestos.
  useEffect(() => {
    if (!buscando) return
    const t = window.setInterval(() => setEstado((e) => (e === "hablando" ? "atento" : "hablando")), 200)
    return () => window.clearInterval(t)
  }, [buscando])
  // ── Juego: persigue el puntero. Termina con otro clic, Esc o puntero quieto.
  useEffect(() => {
    if (modo !== "juego") return
    let objetivo: Punto | null = null
    let ultimoMovimiento = performance.now()
    let raf = 0
    const lado = LADO * ESCALA_FUERA
    const margen = (LADO - lado) / 2

    const mover = (e: PointerEvent) => {
      objetivo = { x: e.clientX - LADO / 2, y: e.clientY - LADO / 2 + lado * 0.35 }
      ultimoMovimiento = performance.now()
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") cambiarModo("paseo")
    }
    const paso = () => {
      const actual = posRef.current
      if (actual && objetivo) {
        const dx = objetivo.x - actual.x
        const dy = objetivo.y - actual.y
        const dist = Math.hypot(dx, dy)
        const siguiente = {
          x: Math.min(Math.max(actual.x + dx * 0.075, -margen), window.innerWidth - lado - margen),
          y: Math.min(Math.max(actual.y + dy * 0.075, -margen), window.innerHeight - lado - margen),
        }
        posRef.current = siguiente
        setPos(siguiente)
        setInclinacion(Math.max(-12, Math.min(12, dx * 0.04)))
        setCaminando(dist > 24)
        setEstado(dist < 60 ? "hablando" : "atento")
      }
      if (performance.now() - ultimoMovimiento > 3500) {
        cambiarModo("paseo")
        return
      }
      raf = window.requestAnimationFrame(paso)
    }

    window.addEventListener("pointermove", mover)
    window.addEventListener("keydown", tecla)
    raf = window.requestAnimationFrame(paso)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", mover)
      window.removeEventListener("keydown", tecla)
      setCaminando(false)
      setInclinacion(0)
    }
  }, [modo, cambiarModo])

  // ── Si cambia el tamaño de la ventana, vuelve a su sitio.
  useEffect(() => {
    const reubicar = () => {
      if (modoRef.current === "nido" || modoRef.current === "busca") {
        const p = puntoNido()
        if (p) {
          setDuracion(0)
          posRef.current = p
          setPos(p)
        }
      }
    }
    window.addEventListener("resize", reubicar)
    return () => window.removeEventListener("resize", reubicar)
  }, [])

  function alClic(e: React.MouseEvent) {
    // Un clic desde el teclado (detail 0) no trae puntero que perseguir: salta.
    if (e.detail === 0) {
      setSalto((s) => s + 1)
      return
    }
    if (modoRef.current === "juego") {
      cambiarModo("paseo")
      return
    }
    if (buscandoRef.current) return
    limpiar()
    setBurbuja(null)
    setDuracion(0)
    setSalto((s) => s + 1)
    cambiarModo("juego")
  }

  if (!pos) return null

  const enNido = modo === "nido" || (modo === "busca" && !caminando)
  const escala = enNido ? 1 : ESCALA_FUERA

  return createPortal(
    <div
      className="pointer-events-none fixed left-0 top-0 z-40"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        transition: duracion ? `transform ${duracion}ms linear` : "none",
        willChange: "transform",
      }}
    >
      {burbuja && (
        <p
          aria-hidden
          className="entra absolute top-1 left-full -ml-1 z-10 whitespace-nowrap bg-white px-1.5 py-0.5 text-caption font-semibold text-noche"
        >
          {burbuja}
        </p>
      )}
      <button
        type="button"
        onClick={alClic}
        aria-pressed={modo === "juego"}
        aria-label={modo === "juego" ? textos.dejarJugar : textos.jugar}
        className="pointer-events-auto block cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-claro"
        style={{
          transform: `scale(${escala}) rotate(${inclinacion}deg)`,
          transformOrigin: "bottom center",
          transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <span
          key={salto}
          className={`block ${salto > 0 ? "rastro-salta" : ""}`}
        >
          <span
            className={`block ${
              caminando ? "rastro-camina" : buscando ? "rastro-olfatea" : estado === "reposo" ? "rastro-respira" : ""
            }`}
          >
            <Rastro estado={estado} px={PX} decorativo entrada={encendiendo} />
          </span>
        </span>
      </button>
    </div>,
    document.body,
  )
}
