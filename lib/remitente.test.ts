import { describe, expect, it } from "vitest"
import { REMITENTE_POR_DEFECTO, remitente } from "./remitente"

/**
 * En Resend el dominio verificado es huntersolutions.tech. El sitio enviaba
 * desde contacto.huntersolutions.tech, que no lo está, y cada correo volvía con
 * 403: ninguna solicitud llegaba por correo.
 */
describe("remitente", () => {
  it("por defecto envía desde el dominio verificado", () => {
    expect(remitente(undefined)).toBe(REMITENTE_POR_DEFECTO)
    expect(REMITENTE_POR_DEFECTO).toMatch(/@huntersolutions\.tech>$/)
  })

  it("respeta LEADS_FROM_EMAIL si es del dominio verificado, con o sin nombre", () => {
    expect(remitente("hola@huntersolutions.tech")).toBe("hola@huntersolutions.tech")
    expect(remitente("Equipo HST <equipo@huntersolutions.tech>")).toBe("Equipo HST <equipo@huntersolutions.tech>")
  })

  it("descarta un subdominio no verificado y dominios que solo se parecen", () => {
    expect(remitente("x@contacto.huntersolutions.tech")).toBe(REMITENTE_POR_DEFECTO)
    expect(remitente("x@huntersolutions.tech.otro.com")).toBe(REMITENTE_POR_DEFECTO)
    expect(remitente("x@gmail.com")).toBe(REMITENTE_POR_DEFECTO)
  })
})
