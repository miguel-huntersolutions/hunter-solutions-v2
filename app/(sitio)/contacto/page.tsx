import type { Metadata } from "next"
import { Contact } from "@/components/home/contact"
import { Prueba } from "@/components/home/prueba"

export const metadata: Metadata = {
  title: "Hablemos: diagnóstico de 30 minutos sin costo",
  description:
    "Agende un diagnóstico de 30 minutos sin costo con Hunter Solutions Tech, por formulario o por WhatsApp.",
  alternates: { canonical: "/contacto" },
}

/**
 * El formulario salió de la home cuando la home pasó a ser una sola pantalla
 * (frase, Rastro y chat). Las pruebas vienen con él: es el momento en que el
 * visitante decide si escribir, y es donde más pesan.
 */
export default function ContactoPage() {
  return (
    <>
      <Contact />
      <Prueba />
    </>
  )
}
