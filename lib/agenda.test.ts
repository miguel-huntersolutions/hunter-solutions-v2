import { describe, expect, it } from "vitest"
import { avanzar, iniciarAgenda, quiereAgendar, type EstadoAgenda } from "./agenda"

/**
 * El agendamiento en el chat de la home: Rastro pide los datos uno por uno y
 * arma la solicitud para /api/leads. Es lógica pura, sin modelo, para que el
 * correo y el consentimiento no dependan de que un LLM los entienda bien.
 */

function recorrer(inicial: EstadoAgenda, entradas: string[]) {
  let estado = inicial
  const dichos: string[] = []
  for (const e of entradas) {
    const r = avanzar(estado, e)
    estado = r.estado
    dichos.push(...r.dice)
    if (r.solicitud) return { estado, dichos, solicitud: r.solicitud }
  }
  return { estado, dichos, solicitud: undefined }
}

describe("quiereAgendar", () => {
  it("reconoce la intención en español y en inglés", () => {
    expect(quiereAgendar("agendar")).toBe(true)
    expect(quiereAgendar("Quiero agendar una cita")).toBe(true)
    expect(quiereAgendar("que me contacten")).toBe(true)
    expect(quiereAgendar("book")).toBe(true)
    expect(quiereAgendar("Can someone call me?")).toBe(true)
  })

  it("no confunde un reto que solo menciona la palabra", () => {
    expect(
      quiereAgendar("Nuestro contact center recibe miles de llamadas al día y el equipo no alcanza a responder todas"),
    ).toBe(false)
    expect(quiereAgendar("Se me pierden facturas por cobrar")).toBe(false)
  })
})

describe("flujo de agendamiento", () => {
  it("con un reto previo, pide nombre, correo, WhatsApp y consentimiento, y arma la solicitud", () => {
    const inicio = iniciarAgenda("es", "Se me pierden facturas por cobrar.")
    expect(inicio.estado.paso).toBe("nombre")
    const { solicitud, dichos } = recorrer(inicio.estado, [
      "Ana Gómez",
      "ana@empresa.co",
      "+57 300 123 4567",
      "sí, autorizo",
    ])
    expect(dichos.join(" ")).toContain("Ana")
    expect(solicitud).toEqual({
      nombre: "Ana Gómez",
      email: "ana@empresa.co",
      reto: "Se me pierden facturas por cobrar.",
      mensaje: "WhatsApp: +57 300 123 4567. Idioma: es. Solicitado desde el chat de la home.",
      origen: "chat-home",
      idioma: "es",
      consentimiento: true,
    })
  })

  it("sin reto previo, empieza preguntando qué quiere revisar", () => {
    const inicio = iniciarAgenda("en")
    expect(inicio.estado.paso).toBe("reto")
    expect(inicio.dice.join(" ")).toMatch(/what/i)
  })

  it("vuelve a pedir un correo que no es válido", () => {
    const inicio = iniciarAgenda("es", "Reto")
    const r = recorrer(inicio.estado, ["Ana", "ana@"])
    expect(r.estado.paso).toBe("correo")
    expect(r.dichos.at(-1)).toMatch(/correo/i)
  })

  it("el WhatsApp es opcional", () => {
    const inicio = iniciarAgenda("en", "Reto")
    const { solicitud } = recorrer(inicio.estado, ["Ana", "ana@empresa.co", "skip", "yes"])
    expect(solicitud?.mensaje).toBe("Idioma: en. Solicitado desde el chat de la home.")
  })

  it("sin autorización no envía nada", () => {
    const inicio = iniciarAgenda("es", "Reto")
    const r = recorrer(inicio.estado, ["Ana", "ana@empresa.co", "no", "no"])
    expect(r.solicitud).toBeUndefined()
    expect(r.estado.paso).toBe("cancelado")
  })

  it("se puede cancelar en cualquier paso", () => {
    const inicio = iniciarAgenda("es", "Reto")
    const r = recorrer(inicio.estado, ["Ana", "cancelar"])
    expect(r.solicitud).toBeUndefined()
    expect(r.estado.paso).toBe("cancelado")
  })
})
