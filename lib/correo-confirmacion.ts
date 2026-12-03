import { PALETA, SPRITES } from "@/components/brand/rastro"
import { tokens } from "@/design/tokens"

/**
 * Correo de confirmación para quien agenda desde el chat o desde /contacto.
 *
 * Diseño de Hunter en un correo: franja noche arriba con Rastro y la marca en
 * mono, cuerpo claro en sans, un solo botón teal. Todo en tablas con estilos en
 * línea, que es lo único que respetan Gmail y Outlook. Rastro se dibuja con
 * celdas de color (bgcolor) en lugar de una imagen: se ve aunque el cliente
 * bloquee imágenes y no pesa una descarga.
 *
 * Seguridad: va a una dirección que escribe cualquiera, así que no repite el
 * texto libre del visitante (sería un relé de spam). Solo el primer nombre,
 * recortado y escapado.
 */

export type Idioma = "es" | "en"

const NOCHE = "#0b0e14"
const TEAL_CLARO = "#63c8a6"
const INK = tokens.color.ink
const SLATE = tokens.color.slate
const FONDO = tokens.color.bg
const SANS = "'Open Sans', Arial, Helvetica, sans-serif"
const MONO = "'JetBrains Mono', 'Courier New', Courier, monospace"
const SITIO = "https://www.huntersolutions.tech"

const TEXTOS = {
  es: {
    asunto: (n: string) => `Recibimos su solicitud, ${n}`,
    previa: "El equipo le escribe en menos de un día hábil para agendar los 30 minutos.",
    marca: "Hunter Solutions Tech",
    firma: "Rastro, el Agente de Diagnóstico de Hunter",
    saludo: (n: string) => `Hola, ${n}.`,
    p1: "Ya le pasé su solicitud al equipo de Hunter Solutions Tech.",
    sigueTitulo: "Qué sigue",
    sigue:
      "El equipo le escribe en menos de un día hábil para agendar una sesión de diagnóstico de 30 minutos, sin costo. Ahí revisan su caso real y le dicen por dónde empezar.",
    responder: "Si quiere adelantar algo, responda este correo: le llega directo al equipo.",
    boton: "Volver a hablar con Rastro",
    pie: "Recibe este correo porque pidió una sesión en huntersolutions.tech. Tratamos sus datos según la Ley 1581 de 2012 y nuestra",
    politica: "política de privacidad",
    inicio: "/",
  },
  en: {
    asunto: (n: string) => `We got your request, ${n}`,
    previa: "The team will write to you within one business day to set up the 30 minutes.",
    marca: "Hunter Solutions Tech",
    firma: "Rastro, Hunter's Diagnostic Agent",
    saludo: (n: string) => `Hi ${n},`,
    p1: "I've passed your request to the Hunter Solutions Tech team.",
    sigueTitulo: "What happens next",
    sigue:
      "The team will write to you within one business day to set up a free 30-minute diagnostic session. There they look at your real case and tell you where to start.",
    responder: "If you'd like to get ahead, just reply to this email: it goes straight to the team.",
    boton: "Talk to Rastro again",
    pie: "You're receiving this email because you asked for a session on huntersolutions.tech. We process your data under Colombian Law 1581 of 2012 and our",
    politica: "privacy policy",
    inicio: "/en",
  },
} as const

function escapar(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/** Primer nombre, sin saltos de línea y a lo sumo 40 caracteres. */
function primerNombre(nombre: string): string {
  const limpio = nombre.replace(/\s+/g, " ").trim()
  return (limpio.split(" ")[0] || limpio).slice(0, 40)
}

/** Rastro atento, 16 x 16, a 6 px por píxel: una tabla de celdas de color. */
function rastroEnTabla(): string {
  const lado = 6
  const filas = SPRITES.atento.map((fila) => {
    const celdas = [...fila]
      .map((clave) => {
        const color = PALETA[clave as keyof typeof PALETA]
        return color
          ? `<td width="${lado}" height="${lado}" bgcolor="${color}" style="width:${lado}px;height:${lado}px;background:${color};line-height:${lado}px;font-size:0;">&nbsp;</td>`
          : `<td width="${lado}" height="${lado}" style="width:${lado}px;height:${lado}px;line-height:${lado}px;font-size:0;">&nbsp;</td>`
      })
      .join("")
    return `<tr>${celdas}</tr>`
  })
  return `<table role="presentation" aria-hidden="true" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">${filas.join("")}</table>`
}

export function correoConfirmacion({ nombre, idioma }: { nombre: string; idioma: Idioma }) {
  const t = TEXTOS[idioma]
  const n = primerNombre(nombre)
  const nHtml = escapar(n)

  const subject = t.asunto(n)

  const text = [
    t.saludo(n),
    "",
    t.p1,
    "",
    `${t.sigueTitulo}:`,
    t.sigue,
    "",
    t.responder,
    "",
    `${t.firma}`,
    `${SITIO}${t.inicio}`,
    "",
    `${t.pie} ${t.politica}: ${SITIO}/privacidad`,
  ].join("\n")

  const html = `<!DOCTYPE html>
<html lang="${idioma}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapar(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${FONDO};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapar(t.previa)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${FONDO}" style="background:${FONDO};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;border-collapse:collapse;">

<tr><td bgcolor="${NOCHE}" style="background:${NOCHE};padding:28px 32px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" style="padding-right:20px;">${rastroEnTabla()}</td>
<td valign="middle">
<p style="margin:0;font-family:${MONO};font-size:13px;font-weight:700;color:${TEAL_CLARO};letter-spacing:-0.01em;">${escapar(t.marca)}</p>
<p style="margin:6px 0 0;font-family:${MONO};font-size:22px;line-height:1.15;font-weight:800;color:#ffffff;letter-spacing:-0.02em;">${nHtml}, ${idioma === "en" ? "we&#39;re on it." : "ya está en marcha."}</p>
</td>
</tr></table>
</td></tr>

<tr><td bgcolor="#ffffff" style="background:#ffffff;padding:32px;font-family:${SANS};color:${INK};">
<p style="margin:0 0 16px;font-size:17px;line-height:1.6;">${escapar(t.saludo(n))}</p>
<p style="margin:0 0 24px;font-size:17px;line-height:1.6;">${escapar(t.p1)}</p>
<p style="margin:0 0 6px;font-family:${MONO};font-size:13px;font-weight:700;color:${tokens.color.teal};">${escapar(t.sigueTitulo)}</p>
<p style="margin:0 0 24px;font-size:17px;line-height:1.6;">${escapar(t.sigue)}</p>
<p style="margin:0 0 28px;font-size:17px;line-height:1.6;">${escapar(t.responder)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td bgcolor="${TEAL_CLARO}" style="background:${TEAL_CLARO};">
<a href="${SITIO}${t.inicio}" style="display:inline-block;padding:14px 22px;font-family:${SANS};font-size:16px;font-weight:700;color:${NOCHE};text-decoration:none;">${escapar(t.boton)}</a>
</td>
</tr></table>
<p style="margin:28px 0 0;font-family:${MONO};font-size:13px;font-weight:700;color:${SLATE};">${escapar(t.firma)}</p>
</td></tr>

<tr><td style="padding:20px 32px;font-family:${SANS};font-size:12px;line-height:1.6;color:${SLATE};">
${escapar(t.pie)} <a href="${SITIO}/privacidad" style="color:${SLATE};text-decoration:underline;">${escapar(t.politica)}</a>.
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`

  return { subject, text, html }
}
