import type { Metadata } from "next"
import { Logo } from "@/components/brand/logo"
import { RASTRO_ESTADOS, Rastro } from "@/components/brand/rastro"

export const metadata: Metadata = {
  title: "Design system (interno)",
  robots: { index: false, follow: false },
}

const RASTRO_NOTAS: Record<string, string> = {
  reposo: "Por defecto. Quieto, no pide nada.",
  atento: "Entró a una sección donde sabe algo.",
  alerta: "Tiene algo que decir. Una vez, sin parpadeo.",
  hablando: "Respondiendo. Reemplaza la ruedita de carga.",
}

const COLORS = [
  { token: "navy", clase: "bg-navy", uso: "Color primario: fondos de peso, CTAs" },
  { token: "teal", clase: "bg-teal", uso: "Acento: acciones, focos, eyebrows" },
  { token: "ink", clase: "bg-ink", uso: "Texto principal y superficies oscuras" },
  { token: "slate", clase: "bg-slate", uso: "Texto secundario" },
  { token: "line", clase: "bg-line", uso: "Bordes y divisores" },
  { token: "bg", clase: "bg-bg", uso: "Fondo general" },
]

export default function DesignSystemPage() {
  return (
    <div className="bg-bg">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-2 py-8 md:px-3 md:py-10">
        <header className="flex flex-col gap-2">
          <p className="text-caption font-semibold uppercase tracking-wide text-teal">
            Referencia interna: noindex
          </p>
          <h1 className="text-h1 font-bold text-navy">Design system Hunter Solutions Tech</h1>
        </header>

        <section className="flex flex-col gap-3">
          <h2 className="text-h2 font-bold text-navy">Paleta</h2>
          <div className="grid gap-2 md:grid-cols-3">
            {COLORS.map((c) => (
              <div key={c.token} className="border border-line bg-white">
                <div className={`h-10 ${c.clase}`} />
                <div className="p-2">
                  <p className="text-body font-semibold text-navy">--color-{c.token}</p>
                  <p className="text-caption text-slate">{c.uso}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-h2 font-bold text-navy">Tipografía: Open Sans</h2>
          <div className="flex flex-col gap-2 border border-line bg-white p-3">
            <p className="text-h1 font-bold text-navy">H1: Titular de página</p>
            <p className="text-h2 font-bold text-navy">H2: Titular de sección</p>
            <p className="text-h3 font-bold text-navy">H3: Titular de tarjeta</p>
            <p className="text-lead leading-relaxed text-ink">Lead: párrafos de apoyo del hero.</p>
            <p className="text-body leading-relaxed text-ink">Body: texto corriente del sitio.</p>
            <p className="text-caption text-slate">Caption: metadatos, etiquetas y notas.</p>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-h2 font-bold text-navy">Rastro: el agente con cara</h2>
          <p className="max-w-[70ch] text-body leading-relaxed text-slate">
            Fase 1 del rediseño. El personaje existe y se puede ver, pero todavía no está conectado
            al Agente de Diagnóstico. La prueba que tiene que pasar antes de seguir: tape el logo y
            pregúntese si este personaje podría ser de otra empresa. Si la respuesta es sí, se
            rehace.
          </p>

          <div className="grid gap-2 md:grid-cols-4">
            {RASTRO_ESTADOS.map((estado) => (
              <div key={estado} className="flex flex-col border border-line bg-white">
                <div className="flex min-h-[132px] items-center justify-center bg-bg p-3">
                  <Rastro estado={estado} px={6} className={estado === "reposo" ? "rastro-respira" : undefined} />
                </div>
                <div className="flex flex-col gap-1 border-t border-line p-2">
                  <p className="text-body font-semibold text-navy">{estado}</p>
                  <p className="text-caption leading-relaxed text-slate">{RASTRO_NOTAS[estado]}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-2 md:grid-cols-2">
            <div className="flex flex-col gap-2 border border-line bg-navy p-3">
              <p className="text-caption font-semibold uppercase tracking-wide text-teal">
                Sobre fondo oscuro
              </p>
              <p className="text-caption leading-relaxed text-line">
                Es donde va a vivir: la home en temperatura cálida. Medido aquí, el mínimo legible
                es 64px. Por debajo, el contorno en ink queda más oscuro que el navy y las orejas
                miden un píxel, así que la silueta se deshace.
              </p>
              <div className="flex flex-wrap items-end gap-4 pt-1">
                {[2, 3, 4, 6].map((px) => (
                  <div key={px} className="flex flex-col items-center gap-1">
                    <Rastro estado="atento" px={px} decorativo />
                    <span className="text-[11px] text-slate">{16 * px}px</span>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wide ${
                        px >= 4 ? "text-teal" : "text-white/55"
                      }`}
                    >
                      {px >= 4 ? "sirve" : "no usar"}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-caption leading-relaxed text-line">
                Por eso existe la versión compacta, en rejilla de 8. No es esta reducida: pierde el
                contorno a propósito, porque sobre navy el ink es más oscuro que el fondo. Es la que
                va en la cabecera del panel del agente, a 24px.
              </p>
              <div className="flex flex-wrap items-end gap-4 pt-1">
                {RASTRO_ESTADOS.map((estado) => (
                  <div key={estado} className="flex flex-col items-center gap-1">
                    <Rastro estado={estado} px={3} compacto decorativo />
                    <span className="text-[11px] text-slate">{estado}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2 border border-line bg-white p-3">
              <p className="text-caption font-semibold uppercase tracking-wide text-teal">
                Paleta: cero colores nuevos
              </p>
              <p className="text-caption leading-relaxed text-slate">
                Rastro está dibujado solo con tokens que ya existen. Si cambia el teal en
                design/tokens.ts, cambia su collar. No puede derivar del sistema.
              </p>
              <ul className="flex flex-col gap-1 pt-1">
                {[
                  { t: "ink", c: "bg-ink", u: "contorno y pupila" },
                  { t: "navy-600", c: "bg-navy-600", u: "orejas y sombra" },
                  { t: "slate", c: "bg-slate", u: "pelaje" },
                  { t: "navy", c: "bg-navy", u: "hocico" },
                  { t: "teal", c: "bg-teal", u: "collar" },
                  { t: "teal-dark", c: "bg-teal-dark", u: "canto del collar" },
                ].map((x) => (
                  <li key={x.t} className="flex items-center gap-2">
                    <span className={`h-3 w-3 border border-line ${x.c}`} aria-hidden />
                    <span className="text-caption text-navy">--color-{x.t}</span>
                    <span className="text-caption text-slate">{x.u}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-h2 font-bold text-navy">Logo</h2>
          <div className="grid gap-2 md:grid-cols-3">
            <div className="flex items-center justify-center border border-line bg-white p-4">
              <Logo variant="claro" height={48} />
            </div>
            <div className="flex items-center justify-center border border-line bg-navy p-4">
              <Logo variant="negativo" height={48} />
            </div>
            <div className="flex items-center justify-center border border-line bg-bg p-4">
              <Logo variant="icono" height={48} />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-h2 font-bold text-navy">Componentes base</h2>
          <div className="flex flex-wrap items-center gap-3 border border-line bg-white p-3">
            <button className="bg-navy px-3 py-1 text-caption font-semibold uppercase tracking-wide text-white hover:bg-teal">
              Botón primario
            </button>
            <button className="bg-teal px-3 py-1 text-caption font-semibold uppercase tracking-wide text-white">
              Botón acento
            </button>
            <button className="border border-navy px-3 py-1 text-caption font-semibold uppercase tracking-wide text-navy">
              Botón secundario
            </button>
            <span className="border border-line bg-white px-2 py-1 text-caption text-slate">
              Etiqueta
            </span>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-h2 font-bold text-navy">Imagen: do / don&apos;t</h2>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="border border-line bg-white p-3">
              <p className="text-body font-semibold text-navy">Sí</p>
              <ul className="mt-1 flex list-disc flex-col gap-1 pl-3 text-caption leading-relaxed text-ink">
                <li>Capturas reales de las herramientas y agentes del sitio</li>
                <li>Diagramas planos con la paleta corporativa</li>
                <li>Fotografía de contextos de trabajo reales, sin stock genérico</li>
              </ul>
            </div>
            <div className="border border-line bg-white p-3">
              <p className="text-body font-semibold text-navy">No</p>
              <ul className="mt-1 flex list-disc flex-col gap-1 pl-3 text-caption leading-relaxed text-ink">
                <li>Robots humanoides, cerebros brillantes o circuitos azules</li>
                <li>Degradados decorativos y blobs abstractos</li>
                <li>Emojis como iconografía</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
