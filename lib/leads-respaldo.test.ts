import { beforeEach, describe, expect, it, vi } from "vitest"

const put = vi.fn()
vi.mock("@vercel/blob", () => ({ put: (...args: unknown[]) => put(...args) }))

import { guardarRespaldo, rutaRespaldo } from "./leads-respaldo"

/**
 * El respaldo existe porque el correo de Resend falló en producción y las
 * solicitudes se perdían sin rastro. Estas pruebas fijan que se guarden en
 * privado, con un nombre que no se pueda adivinar, y que un fallo del respaldo
 * no tumbe la petición.
 */

const lead = {
  nombre: "Ana",
  email: "ana@empresa.co",
  origen: "chat-home",
  consentGrantedAt: "2026-12-03T03:29:18.131Z",
  consentVersion: "2026-07-20-v1",
}

beforeEach(() => {
  put.mockReset()
  process.env.BLOB_STORE_ID = "store_test"
})

describe("rutaRespaldo", () => {
  it("agrupa por día y no incluye el correo ni el nombre", () => {
    const ruta = rutaRespaldo(lead.consentGrantedAt)
    expect(ruta).toMatch(/^leads\/2026-12-03\/2026-12-03T03-29-18-131Z\.json$/)
    expect(ruta).not.toContain("ana")
  })
})

describe("guardarRespaldo", () => {
  it("guarda el JSON en privado con sufijo aleatorio", async () => {
    put.mockResolvedValue({ pathname: "leads/x.json" })
    expect(await guardarRespaldo(lead)).toBe(true)
    const [ruta, cuerpo, opciones] = put.mock.calls[0]
    expect(ruta).toContain("leads/2026-12-03/")
    expect(JSON.parse(cuerpo as string)).toEqual(lead)
    expect(opciones).toMatchObject({ access: "private", addRandomSuffix: true, contentType: "application/json" })
  })

  it("si Blob falla, responde false sin lanzar", async () => {
    put.mockRejectedValue(new Error("boom"))
    expect(await guardarRespaldo(lead)).toBe(false)
  })

  it("sin almacén conectado no intenta nada", async () => {
    delete process.env.BLOB_STORE_ID
    delete process.env.BLOB_READ_WRITE_TOKEN
    expect(await guardarRespaldo(lead)).toBe(false)
    expect(put).not.toHaveBeenCalled()
  })
})
