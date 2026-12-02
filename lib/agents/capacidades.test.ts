import { describe, expect, it } from "vitest"
import { capacidades, services } from "@/content"
import { buildAgentCorpus } from "./corpus"
import { roleFor } from "./roles"

/**
 * Las capacidades son lo que el Agente de Diagnóstico nombra en el punto (2) de
 * su respuesta. Antes eran seis nombres sueltos en el prompt, sin definición ni
 * servicio asignado, y el modelo adivinaba: facturas sin cobrar terminaban en
 * "Automatización de reclutamiento". Estas pruebas fijan que cada capacidad
 * lleve su servicio y que el agente reciba esa tabla.
 */

const servicioPorId = new Map(services.map((s) => [s.id, s]))

describe("capacidades", () => {
  it("son las siete que nombra el agente", () => {
    expect(capacidades.map((c) => c.nombre)).toEqual([
      "Agente de Cobranza",
      "Agente de Documentos",
      "Agente de Atención",
      "Agente de Auditoría",
      "Agente de Gestión",
      "Agente de Gestión del Conocimiento",
      "Agente de Agendamiento",
    ])
  })

  it("cada una apunta a servicios publicados", () => {
    for (const c of capacidades) {
      expect(servicioPorId.has(c.entrada), `${c.nombre}: entrada ${c.entrada}`).toBe(true)
      for (const p of c.productivo) {
        expect(servicioPorId.has(p.servicio), `${c.nombre}: productivo ${p.servicio}`).toBe(true)
      }
    }
  })

  it("el servicio de entrada es de Nivel 1 y el productivo de Nivel 2 o 3", () => {
    for (const c of capacidades) {
      expect(servicioPorId.get(c.entrada)?.nivel, c.nombre).toBe(1)
      for (const p of c.productivo) expect(servicioPorId.get(p.servicio)?.nivel, c.nombre).toBeGreaterThan(1)
    }
  })
})

describe("el agente recibe la tabla", () => {
  const corpus = buildAgentCorpus()

  it("el corpus nombra cada capacidad con sus servicios por nombre", () => {
    for (const c of capacidades) {
      const linea = corpus.split("\n").find((l) => l.includes(c.nombre))
      expect(linea, c.nombre).toBeDefined()
      expect(linea).toContain(servicioPorId.get(c.entrada)!.nombre)
      for (const p of c.productivo) expect(linea).toContain(servicioPorId.get(p.servicio)!.nombre)
    }
  })

  it("el rol de diagnóstico lista todas y obliga a usar el servicio de la tabla", () => {
    const rol = roleFor("diagnostico", "es")!
    for (const c of capacidades) expect(rol).toContain(c.nombre)
    expect(rol).toContain("tabla de capacidades")
  })
})
