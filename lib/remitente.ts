/**
 * Remitente de los correos de solicitudes.
 *
 * Solo puede ser una dirección del dominio verificado en Resend. Hasta el
 * 2026-12-03 el sitio usaba contacto.huntersolutions.tech, que no está
 * verificado, y Resend devolvía 403 en cada envío. El dominio verificado es
 * huntersolutions.tech.
 */
const DOMINIO_VERIFICADO = "@huntersolutions.tech"

export const REMITENTE_POR_DEFECTO = "HST Diagnóstico <diagnostico@huntersolutions.tech>"

/**
 * Usa LEADS_FROM_EMAIL si es del dominio verificado; si no, el remitente por
 * defecto. endsWith sobre la dirección sola: el valor puede venir como
 * "Nombre <correo@dominio>", y "x@huntersolutions.tech.otro.com" o un
 * subdominio no cuentan.
 */
export function remitente(envFrom: string | undefined): string {
  const valor = envFrom?.trim()
  if (!valor) return REMITENTE_POR_DEFECTO
  const direccion = valor.replace(/^.*<|>$/g, "").toLowerCase()
  return direccion.endsWith(DOMINIO_VERIFICADO) ? valor : REMITENTE_POR_DEFECTO
}
