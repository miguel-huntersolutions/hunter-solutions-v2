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

describe("buildSystemPrompt · redacción", () => {
  // En producción se colaron "streamline" en una respuesta en español y
  // "un sistema que garantice el rastreo" en otra.
  it("prohíbe mezclar idiomas y los anglicismos", () => {
    expect(buildSystemPrompt("rol", "es")).toContain("sin anglicismos")
  })

  it("prohíbe el verbo garantizar en cualquier forma", () => {
    expect(buildSystemPrompt("rol", "es")).toContain("No uses el verbo garantizar en ninguna forma")
  })
})

describe("roleFor", () => {
  it("el Agente de Diagnóstico cierra con la frase del idioma pedido", () => {
    expect(roleFor("diagnostico", "es")).toContain("escriba «agendar» y le tomo los datos")
    expect(roleFor("diagnostico", "en")).toContain("type \"book\" and I'll take your details")
  })

  it("devuelve null para un agente que no existe", () => {
    expect(roleFor("inventado", "es")).toBeNull()
  })
})
