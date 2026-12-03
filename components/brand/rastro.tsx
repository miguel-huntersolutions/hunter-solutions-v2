import { tokens } from "@/design/tokens"

/**
 * Rastro, el rastreador: la cara del Agente de Diagnóstico.
 *
 * Fase 1 del rediseño: el personaje existe y se puede ver, pero todavía no está
 * conectado a nada. Solo se usa en /design-system.
 *
 * Dos decisiones que conviene no deshacer sin pensarlo:
 *
 * 1. La paleta sale ENTERA de los tokens de marca. No hay un solo color
 *    inventado aquí, así que el personaje no puede derivar del sistema: si
 *    cambia el teal en design/tokens.ts, cambia el collar de Rastro.
 * 2. Es un componente de servidor que pinta SVG. Sin estado, sin JavaScript en
 *    el cliente y sin imagen que descargar. Un sprite de 16x16 pesa menos que
 *    cualquier PNG y escala sin perder el borde duro.
 */

export const PALETA = {
  o: tokens.color.ink, //      contorno
  d: "#24345a", //             oreja y sombra (--color-navy-600)
  f: tokens.color.slate, //    pelaje
  n: tokens.color.navy, //     hocico
  w: tokens.color.white, //    ojo
  k: tokens.color.ink, //      pupila
  t: tokens.color.teal, //     collar
  T: "#3c8371", //             collar, canto inferior (--color-teal-dark)
} as const

/**
 * Cada estado es una rejilla de 16 por 16. Un punto es transparente; cualquier
 * otra letra es una clave de PALETA. Se leen mejor en monoespaciada.
 */
export const SPRITES = {
  /** Quieto. No pide nada. Es el estado por defecto en el sitio. */
  reposo: [
    "................",
    "................",
    "..ooo......ooo..",
    ".odffooooooffdo.",
    "..offffffffffo..",
    "..offffffffffo..",
    "..offffffffffo..",
    "..ofookffkoofo..",
    "..offffffffffo..",
    "..offffnnffffo..",
    "...offnnnnffo...",
    "....offffffo....",
    "...otttttttto...",
    "...otTTTTTTto...",
    "....oooooooo....",
    "................",
  ],
  /** Orejas arriba: entró a una sección donde sabe algo. */
  atento: [
    "................",
    "..oo........oo..",
    ".odfo......ofdo.",
    ".odffo....offdo.",
    ".odfffoooofffdo.",
    "..offffffffffo..",
    "..offffffffffo..",
    "..ofwwoffowwfo..",
    "..ofwkoffokwfo..",
    "..offffffffffo..",
    "..offffnnffffo..",
    "...offnnnnffo...",
    "....offffffo....",
    "...otttttttto...",
    "...otTTTTTTto...",
    "....oooooooo....",
  ],
  /** Tiene algo que decir. Los ojos se encienden una vez y no parpadean. */
  alerta: [
    "................",
    "..oo........oo..",
    ".odfo......ofdo.",
    ".odffo....offdo.",
    ".odfffoooofffdo.",
    "..offffffffffo..",
    "..offffffffffo..",
    "..ofttoffottfo..",
    "..ofttoffottfo..",
    "..offffffffffo..",
    "..offffnnffffo..",
    "...offnnnnffo...",
    "....offffffo....",
    "...otttttttto...",
    "...otTTTTTTto...",
    "....oooooooo....",
  ],
  /** Respondiendo. Sustituye a la ruedita de carga genérica. */
  hablando: [
    "................",
    "..oo........oo..",
    ".odfo......ofdo.",
    ".odffo....offdo.",
    ".odfffoooofffdo.",
    "..offffffffffo..",
    "..offffffffffo..",
    "..ofwwoffowwfo..",
    "..ofwkoffokwfo..",
    "..offffffffffo..",
    "..offffnnffffo..",
    "...offnnnnffo...",
    "....okkkkkko....",
    "...otttttttto...",
    "...otTTTTTTto...",
    "....oooooooo....",
  ],
} as const

/**
 * Versión compacta, 8 por 8, para cuando no hay sitio: la cabecera del panel del
 * agente usa 24px y el sprite de 16 se deshace muy por debajo de eso.
 *
 * No es el de 16 reducido. Pierde el contorno a propósito: sobre navy el ink es
 * más oscuro que el fondo y la silueta desaparece, así que aquí la forma la
 * define el pelaje. Los ojos van en blanco, que es lo único que se lee a 3px.
 */
const COMPACTO = {
  reposo: [
    "ff....ff",
    "ffffffff",
    "fkffffkf",
    "ffffffff",
    "ffnnnnff",
    "ffffffff",
    "tttttttt",
    ".tttttt.",
  ],
  atento: [
    "ff....ff",
    "ffffffff",
    "fwffffwf",
    "ffffffff",
    "ffnnnnff",
    "ffffffff",
    "tttttttt",
    ".tttttt.",
  ],
  alerta: [
    "ff....ff",
    "ffffffff",
    "ftfffftf",
    "ffffffff",
    "ffnnnnff",
    "ffffffff",
    "tttttttt",
    ".tttttt.",
  ],
  hablando: [
    "ff....ff",
    "ffffffff",
    "fwffffwf",
    "ffffffff",
    "ffnnnnff",
    "ffkkkkff",
    "tttttttt",
    ".tttttt.",
  ],
} as const

export type RastroEstado = keyof typeof SPRITES

const ETIQUETAS: Record<RastroEstado, string> = {
  reposo: "Rastro, en reposo",
  atento: "Rastro, atento",
  alerta: "Rastro tiene algo que decir",
  hablando: "Rastro está respondiendo",
}

type RastroProps = {
  estado?: RastroEstado
  /** Lado de cada píxel, en píxeles de pantalla. 4 da un sprite de 64. */
  px?: number
  /** true usa la rejilla de 8, la única que se lee por debajo de 64px. */
  compacto?: boolean
  /** true cuando va junto a un texto que ya dice lo mismo. */
  decorativo?: boolean
  /** true dibuja el sprite fila por fila, como un monitor de 8 bits al encender. */
  entrada?: boolean
  className?: string
}

export function Rastro({
  estado = "atento",
  px = 4,
  compacto = false,
  decorativo = false,
  entrada = false,
  className,
}: RastroProps) {
  const filas: readonly string[] = compacto ? COMPACTO[estado] : SPRITES[estado]
  const lado = filas[0].length
  const alto = filas.length

  const celdas: { x: number; y: number; fill: string }[] = []
  filas.forEach((fila, y) => {
    for (let x = 0; x < fila.length; x++) {
      const clave = fila[x] as keyof typeof PALETA
      const fill = PALETA[clave]
      if (fill) celdas.push({ x, y, fill })
    }
  })

  return (
    <svg
      width={lado * px}
      height={alto * px}
      viewBox={`0 0 ${lado} ${alto}`}
      shapeRendering="crispEdges"
      className={className}
      {...(decorativo
        ? { "aria-hidden": true as const }
        : { role: "img" as const, "aria-label": ETIQUETAS[estado] })}
    >
      {celdas.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width={1}
          height={1}
          fill={c.fill}
          {...(entrada
            ? { className: "rastro-pixel", style: { animationDelay: `${c.y * 45 + c.x * 6}ms` } }
            : {})}
        />
      ))}
    </svg>
  )
}

/** Los cuatro estados, para catálogos y pruebas. */
export const RASTRO_ESTADOS = Object.keys(SPRITES) as RastroEstado[]
