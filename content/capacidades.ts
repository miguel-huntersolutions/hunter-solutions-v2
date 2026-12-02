/**
 * Capacidades: lo que el Agente de Diagnóstico nombra cuando un visitante le
 * cuenta un reto, y el servicio del catálogo que corresponde a cada una.
 *
 * Tabla aprobada por Migue el 2026-12-01; Gestión del Conocimiento se sumó el
 * mismo día a pedido suyo. Antes las capacidades eran seis
 * nombres sueltos en el prompt, sin definición ni servicio, y el modelo
 * adivinaba. Si cambia el catálogo, lib/agents/capacidades.test.ts falla
 * hasta que esta tabla apunte a servicios que existan.
 *
 * - entrada: el servicio de Nivel 1 para empezar.
 * - productivo: el servicio para llevarlo a operación. Cuando hay más de uno,
 *   `cuando` dice cuál aplica.
 */
export type Capacidad = {
  id: string
  nombre: string
  paraQue: string
  entrada: string
  productivo: { servicio: string; cuando?: string }[]
}

export const capacidades: Capacidad[] = [
  {
    id: "cobranza",
    nombre: "Agente de Cobranza",
    paraQue: "facturas vencidas, seguimiento de cartera y recordatorios de pago",
    entrada: "prueba-concepto-agente",
    productivo: [{ servicio: "integracion-erp" }],
  },
  {
    id: "documentos",
    nombre: "Agente de Documentos",
    paraQue: "leer, clasificar y extraer datos de facturas, formularios y soportes",
    entrada: "automatizacion-documental",
    productivo: [{ servicio: "procesamiento-documentos" }],
  },
  {
    id: "atencion",
    nombre: "Agente de Atención",
    paraQue: "responder consultas de clientes por chat o WhatsApp",
    entrada: "prueba-concepto-agente",
    productivo: [{ servicio: "fuerza-laboral-digital" }],
  },
  {
    id: "auditoria",
    nombre: "Agente de Auditoría",
    paraQue: "revisar transacciones, conciliaciones y controles",
    entrada: "prueba-concepto-agente",
    productivo: [{ servicio: "integracion-erp" }],
  },
  {
    id: "gestion",
    nombre: "Agente de Gestión",
    paraQue: "revisar contratos y seleccionar personal",
    entrada: "prueba-concepto-agente",
    productivo: [
      { servicio: "agente-revision-legal", cuando: "si son contratos" },
      { servicio: "automatizacion-reclutamiento", cuando: "si son hojas de vida o selección" },
    ],
  },
  {
    id: "conocimiento",
    nombre: "Agente de Gestión del Conocimiento",
    paraQue:
      "leer y aprender de los documentos e información de la empresa, responder sobre ella y entregarla lista para analizar o entender qué está pasando",
    entrada: "piloto-asistente-conocimiento",
    productivo: [{ servicio: "cerebro-corporativo" }],
  },
  {
    id: "agendamiento",
    nombre: "Agente de Agendamiento",
    paraQue: "citas, agendas y confirmaciones",
    entrada: "prueba-concepto-agente",
    productivo: [{ servicio: "orquestacion-end-to-end" }],
  },
]
