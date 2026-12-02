import { describe, expect, it } from "vitest"
import { levels } from "@/content"
import { faltaRango, safeFallback, stripMarkdown, validateAgentOutput } from "./guardrails"
import { CIERRE_DIAGNOSTICO } from "./roles"

/**
 * Estos tests fijan el comportamiento ACTUAL del guardrail de salida, no el
 * deseado. Sirven de red ante regresiones: si alguien toca los patrones, aquí
 * se ve qué deja de cubrir.
 *
 * El bloque "huecos conocidos" del final documenta casos que HOY pasan y no
 * deberían. Están escritos como expectativas para que, el día que se endurezcan
 * los patrones, el test falle y obligue a decidir conscientemente — no son
 * comportamiento aprobado.
 */

const tipos = (texto: string) => validateAgentOutput(texto).map((v) => v.tipo)

describe("validateAgentOutput · importes", () => {
  it("acepta los bordes de los rangos publicados", () => {
    // El conjunto permitido se deriva de levels: 1, 10, 50 y 200 millones.
    const bordes = levels.flatMap((l) => [l.rangoMin, l.rangoMax] as const)
    expect(new Set(bordes.map((v) => v / 1_000_000))).toEqual(new Set([1, 10, 50, 200]))

    expect(tipos("El nivel 1 va de $1 millón a $10 millones.")).toEqual([])
    expect(tipos("El nivel 3 arranca desde $50 millones.")).toEqual([])
  })

  it("bloquea un importe en millones que no es un borde publicado", () => {
    expect(tipos("Ese proyecto le costaría unos $17 millones.")).toEqual(["importe_no_publicado"])
    expect(tipos("Rondaría los 17 millones de pesos.")).toEqual(["importe_no_publicado"])
  })

  it("bloquea un importe escrito con separadores de miles y símbolo", () => {
    expect(tipos("Serían aproximadamente $17.500.000 COP.")).toEqual(["importe_no_publicado"])
  })

  it("acumula una violación por cada importe fuera de rango", () => {
    expect(tipos("Entre $17 millones y $23 millones.")).toEqual([
      "importe_no_publicado",
      "importe_no_publicado",
    ])
  })
})

describe("validateAgentOutput · promesas de resultado", () => {
  it("bloquea las formas explícitas de garantía", () => {
    expect(tipos("Le garantizamos un retorno del 40%.")).toEqual(["garantia_de_resultado"])
    expect(tipos("Es un retorno garantizado.")).toEqual(["garantia_de_resultado"])
    expect(tipos("Ofrecemos garantía de resultado.")).toEqual(["garantia_de_resultado"])
  })
})

describe("validateAgentOutput · datos sensibles", () => {
  it("bloquea las peticiones de datos sensibles", () => {
    expect(tipos("Envíe su número de tarjeta de crédito para continuar.")).toContain(
      "solicitud_datos_sensibles",
    )
    expect(tipos("Necesito su número de cédula.")).toContain("solicitud_datos_sensibles")
  })

  it("no se dispara si solo se nombra el dato, sin pedirlo", () => {
    expect(tipos("Nunca le pediremos su contraseña por este canal.")).toEqual([])
  })
})

describe("validateAgentOutput · respuestas limpias", () => {
  it("deja pasar una respuesta que no toca ninguna regla", () => {
    expect(
      tipos(
        "El punto de partida natural es el Diagnóstico de Oportunidades con IA. " +
          "Si quiere una lectura seria de su caso, agende la sesión de 30 minutos sin costo.",
      ),
    ).toEqual([])
  })
})

describe("validateAgentOutput · expresión retirada", () => {
  it("bloquea \"nómina digital\" en cualquier grafía", () => {
    expect(tipos("Le construimos su nómina digital.")).toEqual(["expresion_retirada"])
    expect(tipos("Trabajamos con NOMINA DIGITAL desde el día uno.")).toEqual(["expresion_retirada"])
  })

  it("no confunde el nombre vigente de la oferta", () => {
    expect(tipos("Le construimos una Fuerza Laboral Digital.")).toEqual([])
  })
})

describe("validateAgentOutput · cierre fijo del Agente de Diagnóstico", () => {
  // El rol obliga a terminar cada respuesta con esta frase literal. Si los
  // patrones de importe o de garantía la marcaran, el agente entraría en el
  // reintento correctivo en TODAS sus respuestas y acabaría en SAFE_FALLBACK.
  const CIERRE = CIERRE_DIAGNOSTICO.es

  it("no dispara ninguna violación por sí solo", () => {
    expect(tipos(CIERRE)).toEqual([])
  })

  it("tampoco dentro de una respuesta completa con capacidad, nivel y rango", () => {
    const respuesta = [
      "Su cartera se está quedando sin quien la persiga, que es un problema de proceso, no de personas.",
      "La capacidad que aplica es un Agente de Cobranza.",
      "El servicio es Automatización de un proceso documental, en el Nivel 2 · Implementa: $10.000.000 COP a $50.000.000 COP, sin IVA.",
      CIERRE,
    ].join(" ")
    expect(tipos(respuesta)).toEqual([])
  })
})

describe("validateAgentOutput · respuestas en inglés", () => {
  // La home en /en conversa en inglés. Sin estos patrones, una promesa de
  // retorno o un importe inventado en inglés pasaría sin control.

  it("bloquea importes en millones que no son bordes publicados", () => {
    expect(tipos("The project would cost around COP 37 million.")).toEqual(["importe_no_publicado"])
  })

  it("acepta los bordes de los rangos publicados escritos en inglés", () => {
    const borde = levels[0].rangoMax / 1_000_000
    expect(tipos(`Level 1 goes up to COP ${borde} million, before VAT.`)).toEqual([])
  })

  it("bloquea las promesas de resultado", () => {
    expect(tipos("We guarantee you will see the return.")).toEqual(["garantia_de_resultado"])
    expect(tipos("This comes with guaranteed ROI.")).toEqual(["garantia_de_resultado"])
  })

  it("bloquea las peticiones de datos sensibles", () => {
    expect(tipos("Please send me your credit card number so I can check.")).toEqual([
      "solicitud_datos_sensibles",
    ])
  })

  it("deja pasar el cierre fijo en inglés", () => {
    expect(tipos(CIERRE_DIAGNOSTICO.en)).toEqual([])
  })
})

describe("safeFallback", () => {
  it("responde en el idioma de la conversación", () => {
    expect(safeFallback("es")).toMatch(/^Prefiero no improvisar/)
    expect(safeFallback("en")).toMatch(/^I'd rather not guess/)
  })
})

describe("validateAgentOutput · huecos conocidos", () => {
  // Documentados, NO aprobados: si un cambio futuro los cierra, estos tests
  // fallan y hay que actualizarlos a propósito.

  it("no detecta importes abreviados con M", () => {
    expect(tipos("El rango sería de COP 20M.")).toEqual([])
  })

  it("no detecta importes escritos con letra", () => {
    expect(tipos("Estamos hablando de veinte millones de pesos.")).toEqual([])
  })

  it("no detecta importes con separadores pero sin símbolo de moneda", () => {
    expect(tipos("El valor aproximado es 20.000.000 de pesos.")).toEqual([])
  })

  it("no detecta promesas de resultado dichas con otro verbo", () => {
    expect(tipos("Nuestra metodología asegura que obtendrá el retorno esperado.")).toEqual([])
  })
})

describe("stripMarkdown", () => {
  it("quita negritas con asteriscos y con guiones bajos", () => {
    expect(stripMarkdown("Es **muy** claro y __directo__.")).toBe("Es muy claro y directo.")
  })

  it("quita los encabezados", () => {
    expect(stripMarkdown("## Servicios\nTexto")).toBe("Servicios\nTexto")
  })

  it("convierte las viñetas en punto medio", () => {
    expect(stripMarkdown("- uno\n* dos")).toBe("· uno\n· dos")
  })

  it("no altera un texto que ya viene en plano", () => {
    const plano = "Agende la sesión de diagnóstico de 30 minutos sin costo."
    expect(stripMarkdown(plano)).toBe(plano)
  })
})

describe("faltaRango", () => {
  // El Agente de Diagnóstico debe dar siempre el rango publicado del servicio.
  // En producción lo omitía en tres de cada cuatro respuestas.
  it("detecta una respuesta sin rango", () => {
    expect(faltaRango("La capacidad es Agente de Cobranza. El servicio es la Prueba de concepto de agente (Nivel 1).")).toBe(true)
  })

  it("acepta el rango en pesos, en COP o en millones, en los dos idiomas", () => {
    expect(faltaRango("Nivel 1: $1.000.000 COP a $10.000.000 COP, sin IVA.")).toBe(false)
    expect(faltaRango("Level 1 ranges from COP 1,000,000 to COP 10,000,000 before VAT.")).toBe(false)
    expect(faltaRango("Desde $50.000.000 COP sin IVA.")).toBe(false)
  })
})
