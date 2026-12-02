"use client"

import { useEffect, useRef } from "react"

/**
 * El fondo de la home: una rejilla de píxeles teal que se mueve como un video
 * de 8 bits, dibujada en canvas en lugar de un archivo de video. No pesa nada,
 * se ve nítida en cualquier pantalla y comparte paleta con Rastro.
 *
 * Cuatro capas, todas muy tenues:
 * - respiración: ondas lentas que suben y bajan el brillo de la rejilla;
 * - barrido: una línea de luz que baja por la pantalla cada pocos segundos y
 *   deja una estela, como un monitor que refresca;
 * - señales: píxeles sueltos que se encienden y se apagan, como datos;
 * - halo: los píxeles cerca del puntero brillan un poco.
 *
 * El centro, donde se lee el chat, queda más apagado que los márgenes. Con
 * movimiento reducido se pinta un solo cuadro quieto.
 */

const PASO = 18 // distancia entre píxeles, en px CSS
const LADO = 4 // lado de cada píxel
const COLOR = "99, 200, 166" // --color-teal-claro en rgb
const FPS = 30
const CICLO_BARRIDO = 9000 // ms entre barridos
const DURACION_BARRIDO = 3200 // ms que tarda en cruzar la pantalla
const ANCHO_CHAT = 1000 // la columna del chat, para atenuar detrás de ella

type Senal = { x: number; y: number; nace: number; vida: number }

// El brillo se redondea a 24 niveles y se pinta por niveles: así el canvas
// cambia de color 24 veces por cuadro y no una vez por píxel.
const NIVELES = 24
const ESTILOS = Array.from({ length: NIVELES + 1 }, (_, i) => `rgba(${COLOR}, ${((i / NIVELES) * 0.9).toFixed(3)})`)

export function FondoPixel() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let ancho = 0
    let alto = 0
    let cols = 0
    let filas = 0
    let raf = 0
    let ultimo = 0
    const puntero = { x: -9999, y: -9999 }
    const senales: Senal[] = []
    const inicio = performance.now()

    function medir() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      ancho = window.innerWidth
      alto = window.innerHeight
      canvas!.width = Math.round(ancho * dpr)
      canvas!.height = Math.round(alto * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(ancho / PASO) + 1
      filas = Math.ceil(alto / PASO) + 1
    }

    /** 0,35 detrás de la columna del chat, 1 en los márgenes. */
    function atenuacion(x: number) {
      const mitad = Math.min(ANCHO_CHAT, ancho) / 2
      const d = Math.abs(x - ancho / 2)
      if (d <= mitad * 0.8) return 0.35
      const t = Math.min(1, (d - mitad * 0.8) / (mitad * 0.5))
      return 0.35 + 0.65 * t * t * (3 - 2 * t)
    }

    function pintar(ahora: number) {
      const t = (ahora - inicio) / 1000
      ctx!.clearRect(0, 0, ancho, alto)
      const cubetas: number[][] = Array.from({ length: NIVELES + 1 }, () => [])

      // Barrido: una franja que baja y deja estela hacia arriba.
      const enCiclo = (ahora - inicio) % CICLO_BARRIDO
      const barridoY = enCiclo < DURACION_BARRIDO ? (enCiclo / DURACION_BARRIDO) * (alto + 240) - 120 : -9999

      // Señales nuevas: unas pocas por segundo.
      if (!quieto && Math.random() < 0.8) {
        senales.push({
          x: Math.floor(Math.random() * cols),
          y: Math.floor(Math.random() * filas),
          nace: ahora,
          vida: 900 + Math.random() * 1600,
        })
      }
      for (let i = senales.length - 1; i >= 0; i--) if (ahora - senales[i].nace > senales[i].vida) senales.splice(i, 1)
      const brillo = new Map<number, number>()
      for (const s of senales) {
        const p = (ahora - s.nace) / s.vida
        brillo.set(s.y * cols + s.x, Math.sin(p * Math.PI) * 0.95)
      }

      for (let fy = 0; fy < filas; fy++) {
        const y = fy * PASO
        const dBarrido = barridoY - y
        const estela = dBarrido >= 0 && dBarrido < 220 ? (1 - dBarrido / 220) ** 2 * 0.55 : 0
        for (let fx = 0; fx < cols; fx++) {
          const x = fx * PASO
          // Respiración: dos ondas cruzadas, lentas.
          const onda = (Math.sin(fx * 0.18 + t * 0.6) + Math.sin(fy * 0.22 - t * 0.45 + fx * 0.05)) * 0.5
          let a = 0.08 + Math.max(0, onda) * 0.14 + estela

          const dx = x - puntero.x
          const dy = y - puntero.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 180) a += (1 - dist / 180) ** 2 * 0.45

          a += brillo.get(fy * cols + fx) ?? 0
          a *= atenuacion(x)
          if (a < 0.015) continue
          const nivel = Math.min(NIVELES, Math.round((Math.min(a, 0.9) / 0.9) * NIVELES))
          if (nivel > 0) cubetas[nivel].push(x, y)
        }
      }
      for (let n = 1; n <= NIVELES; n++) {
        const c = cubetas[n]
        if (c.length === 0) continue
        ctx!.fillStyle = ESTILOS[n]
        for (let i = 0; i < c.length; i += 2) ctx!.fillRect(c[i], c[i + 1], LADO, LADO)
      }
    }

    function bucle(ahora: number) {
      raf = window.requestAnimationFrame(bucle)
      if (ahora - ultimo < 1000 / FPS) return
      ultimo = ahora
      pintar(ahora)
    }

    function alMover(e: PointerEvent) {
      puntero.x = e.clientX
      puntero.y = e.clientY
    }
    function alSalir() {
      puntero.x = -9999
      puntero.y = -9999
    }
    function alCambiarVisibilidad() {
      window.cancelAnimationFrame(raf)
      if (!document.hidden && !quieto) raf = window.requestAnimationFrame(bucle)
    }

    const alRedimensionar = () => {
      medir()
      if (quieto) pintar(inicio + 4000)
    }
    medir()
    window.addEventListener("resize", alRedimensionar)
    if (quieto) {
      pintar(inicio + 4000)
    } else {
      window.addEventListener("pointermove", alMover, { passive: true })
      document.addEventListener("pointerleave", alSalir)
      document.addEventListener("visibilitychange", alCambiarVisibilidad)
      raf = window.requestAnimationFrame(bucle)
    }

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener("resize", alRedimensionar)
      window.removeEventListener("pointermove", alMover)
      document.removeEventListener("pointerleave", alSalir)
      document.removeEventListener("visibilitychange", alCambiarVisibilidad)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
}
