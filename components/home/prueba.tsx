import Link from "next/link"
import { lineaConfianza, pruebaPropia, publishedCases } from "@/content"
import { Section } from "@/components/ui/section"

/**
 * Tercer bloque de la home: tres pruebas cortas en lugar de las secciones de
 * casos, gobernanza y diferenciadores que salieron en el Prompt 1.
 *
 * Las dos primeras tarjetas se generan desde publishedCases: el texto no se
 * duplica aquí, sale del content model, y las métricas no se pintan (varias
 * siguen sin dato medido). La tercera y la línea de confianza también viven en
 * content/trust.ts para que el contrato de contenido pueda escanearlas.
 */
export function Prueba() {
  const casos = publishedCases.filter(
    (c): c is typeof c & { resultado: NonNullable<typeof c.resultado> } => c.resultado !== null,
  )

  return (
    <Section id="prueba" eyebrow="Ya está funcionando" title="Tres pruebas, sin cifras infladas." tone="noche">
      <div className="grid gap-3 md:grid-cols-3">
        {casos.map((c) => (
          <article key={c.slug} className="flex flex-col gap-2 border border-noche-linea bg-ink p-4">
            <p className="text-caption font-mono font-bold uppercase tracking-wide text-teal-claro">
              {c.sector}
            </p>
            <h3 className="text-h3 font-bold text-white text-balance">{c.titulo}</h3>
            <p className="text-body leading-relaxed text-line">{c.resultado.texto}</p>
            <p className="text-caption leading-relaxed text-slate">{c.resultado.encuadre}</p>
            <Link
              href={`/casos/${c.slug}`}
              className="mt-auto pt-2 text-caption font-semibold uppercase tracking-wide text-teal-claro hover:text-white"
            >
              Ver caso
            </Link>
          </article>
        ))}

        <article className="flex flex-col gap-2 border border-noche-linea bg-ink p-4">
          <p className="text-caption font-mono font-bold uppercase tracking-wide text-teal-claro">
            {pruebaPropia.sector}
          </p>
          <h3 className="text-h3 font-bold text-white text-balance">{pruebaPropia.titulo}</h3>
          <p className="text-body leading-relaxed text-line">{pruebaPropia.texto}</p>
          <p className="text-caption leading-relaxed text-slate">{pruebaPropia.nota}</p>
        </article>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <p className="max-w-[64ch] text-body leading-relaxed text-line">
          {lineaConfianza.texto}{" "}
          <Link
            href={lineaConfianza.enlaceHref}
            className="font-semibold text-teal-claro underline decoration-noche-linea underline-offset-2 hover:text-white"
          >
            {lineaConfianza.enlaceTexto}
          </Link>
        </p>

        <p className="text-caption text-slate">
          <Link
            href="/servicios#niveles"
            className="underline decoration-noche-linea underline-offset-2 hover:text-teal-claro"
          >
            Precios publicados por nivel.
          </Link>
        </p>

        <Link
          href="#contacto"
          className="mt-2 inline-flex min-h-[48px] w-fit items-center bg-teal px-5 py-3 text-caption font-semibold uppercase tracking-wide text-white transition-colors hover:bg-teal-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-claro"
        >
          Agendar diagnóstico de 30 minutos, sin costo
        </Link>
      </div>
    </Section>
  )
}
