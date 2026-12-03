# Línea comercial «Fuerza laboral IA» y Rastro

Ajustes de marca de Hunter Solutions Tech, diciembre de 2026.

Este documento recoge lo que cambió en la marca comercial y todo lo que se creó alrededor de
Rastro. Complementa el manual de marca HST (paleta, logo, Open Sans, 60-30-10), no lo reemplaza.
Los puntos donde los dos decían cosas distintas se resolvieron el 2026-12-03 (sección 5) y ya
están aplicados en el manual del plugin de HST, versión 1.3.0.

Fuente de verdad en el código: `content/narrative.ts`, `content/home.ts`,
`content/capacidades.ts`, `components/brand/rastro.tsx` y `app/globals.css` del repositorio
`hunter-solutions-v2`. Si este documento y el código no coinciden, manda el código.

## 1. La línea comercial

### Frase de entrada

| Idioma | Titular | Apoyo |
|---|---|---|
| Español | Fuerza laboral IA que trabaja con su equipo. | Agentes que se conectan a sus sistemas y hacen, con supervisión de su gente, el trabajo que hoy nadie hace en su empresa. |
| Inglés | An AI workforce that works with your team. | Agents that connect to your systems and, supervised by your people, do the work nobody in your company is doing today. |

- El titular nombra **Fuerza laboral IA**. Hasta el 2 de diciembre de 2026 decía «Personas IA».
- El apoyo no repite «fuerza laboral»: dice qué hacen los agentes.
- El build del sitio lo vigila: falla si el titular deja de decir «Fuerza laboral IA» o si el
  apoyo repite «fuerza laboral».
- La misma frase alimenta la home, el título de la pestaña, la imagen para redes, `llms.txt` y
  el corpus del agente.

### Nombres de la oferta

- La oferta completa se llama **Fuerza Laboral Digital**; cada pieza es una **capacidad**
  (un agente con función).
- **Prohibido:** «nómina digital» (retirado del vocabulario), «Personas IA» (reemplazado).

### Niveles de inversión publicados (COP, sin IVA)

| Nivel | Rango |
|---|---|
| Nivel 1 · Explora | $1.000.000 COP a $10.000.000 COP |
| Nivel 2 · Implementa | $10.000.000 COP a $50.000.000 COP |
| Nivel 3 · Escala | Desde $50.000.000 COP |

Cada proyecto se cotiza según su alcance. Ningún texto de cara a cliente da otras cifras.

### Capacidades y el servicio que corresponde

Tabla aprobada por Migue el 2026-12-01. El Agente de Diagnóstico elige una capacidad por su
definición y recomienda **solo** los servicios de su fila, con nivel y rango.

| Capacidad | En inglés | Para qué | Para empezar (Nivel 1) | En operación |
|---|---|---|---|---|
| Agente de Cobranza | Collections Agent | Facturas vencidas, seguimiento de cartera, recordatorios de pago | Prueba de concepto de agente | Integración de IA con el ERP (N2) |
| Agente de Documentos | Documents Agent | Leer, clasificar y extraer datos de facturas, formularios y soportes | Automatización de un proceso documental | Procesamiento inteligente de documentos (N2) |
| Agente de Atención | Customer Service Agent | Responder consultas de clientes por chat o WhatsApp | Prueba de concepto de agente | Fuerza Laboral Digital multi-agente (N3) |
| Agente de Auditoría | Audit Agent | Revisar transacciones, conciliaciones y controles | Prueba de concepto de agente | Integración de IA con el ERP (N2) |
| Agente de Gestión | Management Agent | Revisar contratos y seleccionar personal | Prueba de concepto de agente | Contratos: Agente de gestión y revisión de contratos (N2). Hojas de vida: Automatización de reclutamiento (N2) |
| Agente de Gestión del Conocimiento | Knowledge Management Agent | Leer y aprender de la información de la empresa y entregarla lista para analizar o entender qué está pasando | Piloto de asistente de conocimiento interno | Cerebro Corporativo productivo (N2) |
| Agente de Agendamiento | Scheduling Agent | Citas, agendas y confirmaciones | Prueba de concepto de agente | Orquestación de procesos end-to-end (N3) |

### Voz

- **Trato de usted**, tono profesional y cercano. Frases claras; el beneficio antes que la jerga.
- **Un solo idioma por texto.** En español, sin anglicismos: «agilizar» y no *streamline*,
  «flujo de trabajo» y no *workflow*, «hallazgos» y no *insights*, «desempeño» y no *performance*.
- **Promesa en tres capas.** Se garantiza solo la capacidad entregada y funcionando; el retorno
  se proyecta con rango y supuestos y se mide; el riesgo se comparte si el cliente lo prefiere.
  **En el sitio y en los agentes no se usa «garantizar» en ninguna forma**: «permite», «ayuda a»,
  «busca», «rango», «según el caso», «medimos antes y después».
- **Sin cifras que no estén publicadas.** Nada de «100 %», porcentajes de retorno ni plazos
  cerrados que no estén en el catálogo.
- **Sin guion largo** en copy de cara a cliente.
- **Nada de lo anterior se hace a mano:** el build revisa el vocabulario (`scripts/check-copy.ts`)
  y los agentes llevan las mismas reglas en sus instrucciones y en un filtro de salida.

## 2. Las dos temperaturas del sitio

La marca se aplica en dos temperaturas. El rediseño de 8 bits solo entra en una.

| | Cálida: donde se convence | Fría: donde se decide y se firma |
|---|---|---|
| Páginas | Home (`/` y `/en`), `/newsletter` | `/servicios`, `/casos`, `/gobernanza`, `/privacidad`, `/terminos`, `/nosotros`, `/preguntas`, `/contacto` |
| Fondo | Noche `#0B0E14` | Claro `#F6F7F9` / blanco |
| Titulares | JetBrains Mono 800 | Open Sans |
| Acento | Teal claro `#63C8A6` | Teal Hunter `#4C9C87` |
| Rastro | Sí | No |

**Regla que sostiene todo:** nada que el visitante tenga que leer se dibuja con píxeles. El píxel
es ilustración, nunca texto. Ni precios, ni resultados de caso, ni legales.

### Colores nuevos (solo temperatura cálida)

| Nombre | HEX | Uso |
|---|---|---|
| Noche | `#0B0E14` | Lienzo de la home |
| Línea noche | `#273451` | Superficies y bordes sobre noche |
| Teal claro | `#63C8A6` | Acento legible sobre noche: botones, prompt, cursor, rejilla de fondo |
| Navy 600 | `#24345A` | Sombra de Rastro |
| Teal oscuro | `#3C8371` | Canto del collar de Rastro, estados hover |

El teal claro existe porque el Teal Hunter `#4C9C87` con texto blanco no llega al contraste
mínimo sobre fondo oscuro. Botones sobre noche: fondo teal claro, texto noche.

### Tipografía

- **JetBrains Mono** (700 y 800, latino) solo en titulares, etiquetas y cifras de la
  temperatura cálida, y en el prompt del chat. Nunca en texto corrido.
- **Open Sans** para todo lo demás.
- Las dos se sirven desde el propio sitio (paquetes de Fontsource, licencia OFL), no desde
  Google Fonts.

## 3. Rastro

### Quién es

Rastro, el rastreador: la cara del **Agente de Diagnóstico**. Un perro de caza en pixel art
que sigue el rastro del trabajo que hoy nadie hace en la empresa. Habla en nombre del agente:
«Rastro, el Agente de Diagnóstico de Hunter».

### Cómo está dibujado

- **Rejilla de 16 × 16** para tamaños de 64 px o más; **rejilla de 8 × 8** (compacta) por debajo
  de 64 px, porque la de 16 no se lee a 24 px.
- **Paleta cerrada, toda de tokens de marca:** contorno Tinta `#151B28`, pelaje Gris Pizarra
  `#5A6472`, oreja y sombra Navy 600 `#24345A`, hocico Midnight Navy `#182543`, ojo blanco,
  pupila Tinta, **collar Teal Hunter** `#4C9C87` con canto Teal oscuro `#3C8371`. Si cambia el
  teal de la marca, cambia el collar.
- Bordes duros (`shape-rendering: crispEdges`), sin degradados, sin sombras, sin antialias.
- Es SVG generado por código: no hay archivo de imagen que mantener.

### Estados

| Estado | Cuándo | Gesto |
|---|---|---|
| Reposo | Nadie está escribiendo | Ojos cerrados, respira despacio |
| Atento | El visitante enfoca el campo o lee una respuesta | Ojos abiertos |
| Hablando | Llega la respuesta del agente | Hocico abierto; alterna con atento para parecer que habla |
| Alerta | El agente falla | Ojos teal |

### Qué hace en la home

- **Se enciende** fila por fila, como un monitor de 8 bits, al cargar la página.
- **Pasea** por el margen izquierdo (en pantallas de 1280 px o más, con puntero fino) dando
  saltitos y sentándose a descansar.
- **Juega:** al hacerle clic persigue el puntero por la pantalla. Termina con otro clic, Esc o el
  puntero quieto.
- **Busca:** cuando alguien pregunta, corre a su nido junto al prompt, olfatea con la burbuja
  «Buscando…» y salta con «¡Lo encontré!» cuando llega la respuesta.
- **Anota:** cuando alguien agenda, le toma los datos con la burbuja «Anotando…» y termina con
  «¡Listo!».
- En teléfono, tablet o con movimiento reducido, se queda quieto en la bienvenida y salta al
  tocarlo.

### Frases de Rastro

| Momento | Español | Inglés |
|---|---|---|
| Presentación | Rastro, el Agente de Diagnóstico de Hunter | Rastro, Hunter's Diagnostic Agent |
| Buscando | Buscando… | Sniffing around… |
| Encontró | ¡Lo encontré! | Found it! |
| Agenda | Anotando… / ¡Listo! | Taking notes… / All set! |
| Cierre del agente | Si quiere que lo revisemos con su caso real, escriba «agendar» y le tomo los datos para que el equipo lo contacte y agenden 30 minutos sin costo. | If you'd like us to look at your real case, type "book" and I'll take your details so the team can reach you for a free 30-minute session. |

### Reglas de uso

- Rastro **acompaña**, no reemplaza el logo. El logo HST sigue siendo inmutable.
- Solo en la temperatura cálida y en lo que nace de ella (chat, correo de confirmación).
- Nunca lleva texto dentro del sprite ni se recolorea fuera de su paleta.
- Nunca dice nada que el agente no pueda sostener: mismas reglas de voz y de cifras.
- Prueba pendiente que solo puede hacer Migue: tapar el logo y decidir si el personaje podría
  ser de otra empresa.

## 4. Puntos de contacto creados

### Home como chat

- Una sola pantalla, como una terminal: logo y ES/EN arriba, sin menús ni enlaces de salida.
- La frase de entrada es la bienvenida; las sugerencias son prompts (`›`); el prompt es grande y
  en mono.
- **Fondo pixel animado:** rejilla teal claro que respira, un barrido de luz cada 9 s, píxeles
  que se encienden como datos y un halo que sigue al puntero. Más tenue detrás del chat. Sin
  archivo de video; quieto con movimiento reducido.

### Agendar con Rastro

- Se activa escribiendo «agendar» o "book", con la sugerencia o con el botón «Agendar con
  Rastro» tras cada respuesta.
- Rastro pide qué revisar, nombre, correo, WhatsApp (opcional) y la **autorización de datos de la
  Ley 1581 de 2012** con botones Sí / No y enlace a la política de privacidad.
- Es lógica fija, no el modelo: el correo y el consentimiento no dependen de cómo interprete un
  LLM.
- La solicitud se entrega por correo al equipo y queda en un respaldo privado (Vercel Blob).

### Correo de confirmación al visitante

- Remitente del dominio verificado `huntersolutions.tech`. Asunto «Recibimos su solicitud,
  {nombre}» / «We got your request, {name}».
- Franja noche con Rastro dibujado con **celdas de tabla de colores** (no imagen: se ve aunque el
  cliente bloquee imágenes), marca en mono, cuerpo claro en sans, un botón teal claro, aviso de
  la Ley 1581.
- Solo repite el primer nombre del visitante, nunca su texto libre (evita que se use para spam).

## 5. Decisiones de marca (2026-12-03)

El manual de marca HST decía cosas distintas a lo que aplica el sitio. Migue aprobó estas
propuestas el 2026-12-03 y quedaron aplicadas en el manual del plugin de HST (v1.3.0).

| Antes, en el manual | Decisión |
|---|---|
| Elevator pitch: «Impulsa tu empresa con Hunter Solutions Tech. Orquestación AI-Native y liderazgo Fractional CTO para escalar sin límites y garantizar tu ROI.» | Pitch nuevo: «Fuerza laboral IA que trabaja con su equipo: agentes que se conectan a sus sistemas y hacen el trabajo que hoy nadie hace.» |
| Vocabulario y promesa con «99.99%», «ejecución 10x», «hasta 40% de ahorro», «implementaciones en 3–4 meses» | Fuera del manual y del sitio. Son objetivos comerciales, no compromisos: en una propuesta solo como referencia marcada y con SLA pactado caso por caso. |
| «Garantizar» sin matiz | Promesa en tres capas: solo se garantiza la capacidad entregada; el retorno se proyecta y se mide. En el sitio y los agentes, nunca «garantizar». |
| Tuteo («Impulsa tu empresa») | Trato de usted siempre. |
| Open Sans para todo | Open Sans para todo, con una excepción registrada: JetBrains Mono 700/800 en titulares de la temperatura cálida. |
| Teal `#4C9C87` como único verde | Noche `#0B0E14` y teal claro `#63C8A6` agregados a la paleta, solo para la temperatura cálida. |
| Remitente de correos sin definir | `diagnostico@huntersolutions.tech` es el remitente oficial de avisos y confirmaciones. |

**Pendiente de aplicar en Vercel:** la variable `LEADS_FROM_EMAIL` sigue en
`miguel@huntersolutions.tech`, así que los correos todavía salen desde esa dirección hasta que se
cambie o se borre (sin ella, el sitio usa `diagnostico@huntersolutions.tech`).
