import { describe, expect, it } from "vitest"
import { buildSystemPrompt, parseLocale } from "./runtime"
import { roleFor } from "./roles"

describe("parseLocale", () => {
  it("acepta en y es", () => {
    expect(parseLocale({ locale: "en" })).toBe("en")
    expect(parseLocale({ locale: "es" })).toBe("es")
  })

  it("cae a español con cualquier otra cosa", () => {
    expect(parseLocale({})).toBe("es")
    expect(parseLocale({ locale: "fr" })).toBe("es")
    expect(parseLocale(null)).toBe("es")
  })
})

describe("buildSystemPrompt", () => {
  it("en español obliga a responder en español", () => {
    expect(buildSystemPrompt("rol", "es")).toContain("Responde SIEMPRE en español")
  })

  it("en inglés obliga a responder en inglés y deja de pedir español", () => {
    const prompt = buildSystemPrompt("rol", "en")
    expect(prompt).toContain("Responde SIEMPRE en inglés")
    expect(prompt).not.toContain("Responde SIEMPRE en español")
  })
})

describe("roleFor", () => {
  it("el Agente de Diagnóstico cierra con la frase del idioma pedido", () => {
    expect(roleFor("diagnostico", "es")).toContain("agende 30 minutos sin costo en huntersolutions.tech/contacto")
    expect(roleFor("diagnostico", "en")).toContain("book a free 30-minute session at huntersolutions.tech/contacto")
  })

  it("devuelve null para un agente que no existe", () => {
    expect(roleFor("inventado", "es")).toBeNull()
  })
})
