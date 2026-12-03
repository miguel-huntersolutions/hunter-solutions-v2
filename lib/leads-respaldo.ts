import { put } from "@vercel/blob"

/**
 * Respaldo de las solicitudes de contacto en Vercel Blob privado.
 *
 * Existe porque el correo (Resend) falló en producción con el dominio sin
 * verificar y cada solicitud se perdía. Ahora toda solicitud se guarda aquí
 * además de enviarse por correo y webhook; basta con que un canal la reciba.
 *
 * El almacén es privado: solo se lee desde el panel de Vercel (Storage) o con
 * las credenciales del proyecto. El nombre del archivo lleva la fecha y un
 * sufijo aleatorio, nunca el correo ni el nombre del visitante.
 *
 * Retención: los archivos quedan hasta que alguien los borre. Es un registro de
 * solicitudes, como un CRM, y la política de privacidad debe cubrirlo.
 */

export type LeadRespaldo = {
  nombre: string
  email: string
  origen: string
  consentGrantedAt: string
  consentVersion: string
  [campo: string]: unknown
}

/** leads/AAAA-MM-DD/<marca de tiempo>.json; Blob le añade el sufijo aleatorio. */
export function rutaRespaldo(fechaIso: string): string {
  const dia = fechaIso.slice(0, 10)
  return `leads/${dia}/${fechaIso.replace(/[:.]/g, "-")}.json`
}

/** true si quedó guardado. Nunca lanza: un fallo aquí no debe tumbar la petición. */
export async function guardarRespaldo(lead: LeadRespaldo): Promise<boolean> {
  // Con el almacén conectado, Vercel inyecta BLOB_STORE_ID (OIDC) o el token.
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) return false
  try {
    await put(rutaRespaldo(lead.consentGrantedAt), JSON.stringify(lead), {
      access: "private",
      addRandomSuffix: true,
      contentType: "application/json",
    })
    return true
  } catch (error) {
    console.error("[leads] fallo al guardar el respaldo en Blob:", error instanceof Error ? error.message : error)
    return false
  }
}
