import { describe, expect, it } from "vitest"
import { correoConfirmacion } from "./correo-confirmacion"

/**
 * El correo que recibe el visitante al agendar. Va a una dirección que escribe
 * cualquiera, así que no puede repetir texto libre (sería un relé de spam) y
 * tiene que escapar lo poco que muestra.
 */
describe("correoConfirmacion", () => {
  it("saluda por el primer nombre, en español", () => {
    const c = correoConfirmacion({ nombre: "Ana María Gómez", idioma: "es" })
    expect(c.subject).toBe("Recibimos su solicitud, Ana")
    expect(c.text).toContain("Hola, Ana.")
    expect(c.text).toContain("menos de un día hábil")
    expect(c.text).toContain("Ley 1581 de 2012")
  })

  it("en inglés", () => {
    const c = correoConfirmacion({ nombre: "Ana", idioma: "en" })
    expect(c.subject).toBe("We got your request, Ana")
    expect(c.text).toContain("Hi Ana,")
    expect(c.html).toContain('lang="en"')
  })

  it("escapa el nombre y lo recorta", () => {
    const c = correoConfirmacion({ nombre: '<script>alert(1)</script>"x', idioma: "es" })
    expect(c.html).not.toContain("<script>")
    expect(c.html).toContain("&lt;script&gt;")
    const largo = correoConfirmacion({ nombre: "A".repeat(200), idioma: "es" })
    expect(largo.subject.length).toBeLessThan(70)
  })

  it("dibuja a Rastro en píxeles con tablas, sin imágenes", () => {
    const c = correoConfirmacion({ nombre: "Ana", idioma: "es" })
    expect(c.html).not.toMatch(/<img|<svg/i)
    expect((c.html.match(/bgcolor="#/g) ?? []).length).toBeGreaterThan(100)
  })

  it("no usa guion largo ni promete resultados en lo que se lee", () => {
    // Solo el texto visible: width="100%" en las tablas del correo es maquetación.
    const visible = (html: string) => html.replace(/<style[\s\S]*?<\/style>|<[^>]+>/g, " ")
    for (const idioma of ["es", "en"] as const) {
      const c = correoConfirmacion({ nombre: "Ana", idioma })
      expect(visible(c.html) + c.text + c.subject).not.toMatch(/—|garantiz|guarantee|100\s?%/i)
    }
  })
})
