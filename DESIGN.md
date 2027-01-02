---
name: NG Natación
description: Estilo clásico para la web pública y el portal familiar de demostración.
colors:
  primary: "#075f94"
  primary-foreground: "#ffffff"
  primary-hover: "#064c79"
  ring: "#075f94"
  secondary: "#eaf5fa"
  accent-foreground: "#0a537e"
  background: "#ffffff"
  foreground: "#102840"
  muted: "#f4f8fa"
  muted-foreground: "#455d70"
  border: "#d6e2e8"
  input: "#839eaf"
  good: "#135e4d"
  good-bg: "#e6f5ef"
  destructive: "#a12c27"
typography:
  display:
    fontFamily: '"DM Sans Variable", "Segoe UI", sans-serif'
    fontSize: "clamp(2.7rem, 5.2vw, 4.15rem)"
    fontWeight: 760
    lineHeight: 1.025
    letterSpacing: "-0.038em"
  headline:
    fontFamily: '"DM Sans Variable", "Segoe UI", sans-serif'
    fontSize: "clamp(2.2rem, 5vw, 3.7rem)"
    fontWeight: 760
    lineHeight: 1.12
    letterSpacing: "-0.038em"
  title:
    fontFamily: '"DM Sans Variable", "Segoe UI", sans-serif'
    fontSize: "clamp(1.65rem, 3vw, 2.2rem)"
    fontWeight: 760
    lineHeight: 1.12
    letterSpacing: "-0.029em"
  subtitle:
    fontFamily: '"DM Sans Variable", "Segoe UI", sans-serif'
    fontSize: "1.18rem"
    fontWeight: 760
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  body:
    fontFamily: '"DM Sans Variable", "Segoe UI", sans-serif'
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: '"DM Sans Variable", "Segoe UI", sans-serif'
    fontSize: "0.9rem"
    fontWeight: 740
    lineHeight: 1.5
  button:
    fontFamily: '"DM Sans Variable", "Segoe UI", sans-serif'
    fontSize: "1rem"
    fontWeight: 740
    lineHeight: 1.25
  button-compact:
    fontFamily: '"DM Sans Variable", "Segoe UI", sans-serif'
    fontSize: "0.9rem"
    fontWeight: 740
    lineHeight: 1.25
rounded:
  control: "0.5rem"
  choice: "0.55rem"
  record: "0.6rem"
  small-panel: "0.65rem"
  panel: "0.75rem"
  pill: "999px"
spacing:
  gap: "1rem"
  gutter: "2rem"
  gutter-medium: "1.25rem"
  gutter-mobile: "1rem"
  gutter-narrow: "0.75rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0.61rem 1.1rem"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0.61rem 1.1rem"
  button-outline-hover:
    backgroundColor: "{colors.secondary}"
  button-white:
    backgroundColor: "{colors.background}"
    textColor: "{colors.primary}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0.61rem 1.1rem"
  button-white-hover:
    backgroundColor: "{colors.secondary}"
  button-on-image:
    backgroundColor: "#10284066"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0.61rem 1.1rem"
  button-on-image-hover:
    backgroundColor: "{colors.foreground}"
  button-ghost:
    textColor: "{colors.primary}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0.61rem 1.1rem"
  button-ghost-hover:
    backgroundColor: "{colors.secondary}"
  button-compact:
    typography: "{typography.button-compact}"
    padding: "0.49rem 0.85rem"
  field:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.76rem"
    height: "3rem"
  masthead:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
  demo-label:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.accent-foreground}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.75rem"
  seat-status:
    backgroundColor: "{colors.good-bg}"
    textColor: "{colors.good}"
    rounded: "{rounded.pill}"
    padding: "0.25rem 0.65rem"
  seat-full:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.muted-foreground}"
  enrollment-record:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.record}"
    padding: "1rem"
  finder:
    backgroundColor: "{colors.secondary}"
    rounded: "{rounded.panel}"
    padding: "1rem 1.2rem"
---

# Design System: NG Natación

## Overview

**Creative North Star: "Estilo clásico"**

La web pública y el portal familiar comparten superficies blancas y celestes, texto azul tinta y controles fáciles de reconocer. La fotografía de natación aporta el turquesa a las vistas públicas; en el portal, el espacio y los bordes ordenan los datos sin usar imágenes de fondo.

Aqua-Tots, Goldfish Swim School y British Swim School se tomaron como referencias de claridad y cuidado visual, no como fuentes de identidad, recursos ni textos. «NG Natación» se presenta como nombre tipográfico, no como logotipo oficial. Los datos y las fotos de la demostración se distinguen de la información confirmada.

**Key Characteristics:**
- Fotografía de natación identificada como ilustrativa.
- Azul de acción sobre blanco y celeste, con texto azul tinta.
- Controles rectangulares redondeados y separadores finos.
- Estados con texto y foco de teclado visible.

## Colors

El blanco y dos fondos azulados separan niveles de información; el azul oscuro y el azul de acción sostienen la lectura y la interacción.

### Primary

- **Azul de acción** (`primary`, `#075f94`): botones principales, enlaces destacados, selección de navegación e iconos funcionales. `ring` conserva el mismo azul para el foco.
- **Azul de acción oscuro** (`primary-hover`, `#064c79`): paso del puntero sobre el botón principal. El texto del botón es blanco (`primary-foreground`).

### Secondary

- **Celeste de superficie** (`secondary`, `#eaf5fa`): buscador, franja de paquetes, selección y algunos estados al pasar el puntero.
- **Azul de etiqueta** (`accent-foreground`, `#0a537e`): etiquetas de demostración y horarios o importes destacados en el portal.

### Neutral

- **Blanco y azul tinta** (`background`, `#ffffff`; `foreground`, `#102840`): lienzo claro, controles y texto principal.
- **Neutros azulados** (`muted`, `#f4f8fa`; `muted-foreground`, `#455d70`): paneles auxiliares, estados sin cupo, descripciones y notas.
- **Línea y contorno** (`border`, `#d6e2e8`; `input`, `#839eaf`): la línea clara divide secciones y delimita paneles; el contorno más marcado identifica los campos.

### Estados

- **Verde de confirmación** (`good`, `#135e4d`; `good-bg`, `#e6f5ef`): cupos disponibles y confirmaciones, siempre con texto.
- **Rojo de error** (`destructive`, `#a12c27`): mensaje explícito junto al formulario, sobre `#fff3f1` y con borde `#e9bbb5`.

### Named Rules

**The Azul de acción Rule.** En los controles, reservá el azul sólido para la acción principal y usá un contorno para la alternativa sobre blanco. Sobre fotografía, usá las variantes blanca y translúcida del botón con foco blanco.

Las rampas OKLCH del archivo complementario son muestras de referencia para el panel de diseño; no agregan colores al CSS de la aplicación.

## Typography

**Familia:** DM Sans Variable, cargada con Fontsource, con Segoe UI y `sans-serif` como respaldo. La misma familia ordena títulos, texto y controles; no se suma una tipografía decorativa.

### Hierarchy

- **Portada (`display`):** título de peso `760`, interlínea `1.025` y tamaño fluido entre `2.7rem` y `4.15rem`. Hasta `680px`, el tamaño pasa a `clamp(2.21rem, 8.8vw, 3.2rem)`.
- **Títulos (`headline`, `title`, `subtitle`):** `h1` interior de `2.2rem` a `3.7rem`, `h2` de `1.65rem` a `2.2rem` y `h3` base de `1.18rem`, con peso `760`, interlínea `1.12` y composición balanceada. Los paneles pueden ajustar el tamaño; la jerarquía semántica se mantiene.
- **Lectura (`body`):** `1rem`, peso `500`, interlínea `1.5`; introducciones de hasta `64ch`. Los importes destacados de los planes públicos y del resumen de matrícula usan números tabulares.
- **Controles (`label`, `button`, `button-compact`):** etiquetas persistentes de `0.9rem` y peso `740`; texto de botón de `1rem` o `0.9rem` en compacto, con peso `740` e interlínea `1.25`.

## Layout

- **Contenedor:** `.wrap` centra el contenido con un máximo de `1248px`. El margen por lado es de al menos `2rem` por defecto y baja a `1.25rem`, `1rem` y `0.75rem` en los cortes de `900px`, `680px` y `360px`, respectivamente.
- **Ritmo:** `1rem` es una separación frecuente entre elementos relacionados. `.block-space` pauta las secciones con `4.75rem` verticales, `2.75rem` hasta `680px`. `.page-space` usa `3.3rem` arriba y `5.5rem` abajo, que pasan a `1.9rem` y `3rem`.
- **Rejillas:** la cuenta usa lista de estudiantes y detalle; matrícula usa formulario y resumen, con `1.4rem` entre columnas. Hasta `680px` se apilan, como los campos y la acción del buscador. La navegación pública pasa a una segunda fila bajo el nombre y la cuenta. Las filas de horarios conservan la acción a la derecha y bajan el estado debajo de la hora.

La composición específica de la portada queda en el [brief de superficie](.impeccable/surfaces/frontend-index-html.md).

## Elevation & Depth

**Shadow Vocabulary:** no hay sombras de caja. Blanco, celeste y neutro azulado separan las capas junto con bordes y divisores. La portada usa degradados de tinta sobre la foto para permitir la lectura del texto; en móvil, la capa oscurece sobre todo la parte baja. No es un tratamiento para los paneles de la cuenta.

**The Capas por tono Rule.** Separá paneles y filas con el cambio de superficie o con una línea de 1px, sin convertir cada grupo de datos en una tarjeta elevada.

El movimiento de los botones se limita a cambios de fondo, borde y texto (`150ms ease`). Con `prefers-reduced-motion: reduce`, las duraciones bajan a `0.01ms` y el desplazamiento CSS queda en `auto`.

La procedencia de las imágenes de ejemplo se registra en [`Frontend/ASSETS.md`](Frontend/ASSETS.md).

## Shapes

- **Controles:** radio de `0.5rem` para botones y campos, con borde de `1px`; las filas de elección usan `0.55rem`.
- **Paneles y medios:** `0.75rem` para buscador y paneles de cuenta y matrícula, `0.65rem` para paneles auxiliares y foto destacada, `0.6rem` para fichas de matrícula. El alias de Tailwind `--radius-md` parte de `--radius` (`0.625rem`); no sustituye los radios explícitos de los componentes.
- **Indicadores:** `999px` forma las cápsulas informativas, no los botones. Los pasos de matrícula usan un círculo numerado de `1.7rem` y una marca de verificación cuando se completan.
- **Foco:** contorno sólido de `3px` separado `4px`, azul por defecto y blanco para las acciones de portada. La fila de elección dibuja el foco del control en la fila, con `2px` de separación.

## Components

La fuente de los valores es [`Frontend/src/index.css`](Frontend/src/index.css). Este inventario se limita a la web pública y el flujo familiar de la demo; no define un sistema para administración o docencia.

- **Botones — acciones reconocibles.** [`Button`](Frontend/src/components/ui/button.tsx) usa `primary` por defecto; `outline` acompaña o revierte la acción principal, `white` y `on-image` se usan sobre la foto, y `ghost` está definido sin relleno en reposo, pero no se usa en estas vistas. `asChild` conserva un enlace real cuando se navega; para acciones se usa el botón nativo. Altura mínima de `3rem`, o `2.65rem` en `compact`; los botones de portada tienen ajustes propios. El espacio entre icono y texto es de `0.55rem`. El contorno cambia a celeste con borde `input` al pasar el puntero; `on-image` pasa de tinta translúcida con borde claro (`#e4f4fac0`) a tinta sólida con borde blanco. Los botones nativos deshabilitados quedan al `55%` de opacidad. No hay una variante visual de pulsación independiente.
- **Campos — la etiqueta no desaparece.** [`SelectField`](Frontend/src/components/class-finder.tsx) deja la etiqueta sobre el `select` nativo y añade un chevrón decorativo; el perfil también usa campos nativos. Controles blancos de `3rem`, peso `600` y borde `input` que cambia a azul con el puntero. El chevrón reserva `2.3rem` a la derecha del selector. El error se muestra como aviso de formulario con `role="alert"`, no mediante color por sí solo.
- **Navegación — la ubicación queda señalada.** La cabecera blanca combina nombre tipográfico, enlaces y acceso delineado a «Mi cuenta» ([`app.tsx`](Frontend/src/app.tsx)). La ubicación pública se indica con `aria-current`, color azul y línea inferior de `2px`. Las pestañas de sede distinguen la opción vigente con un fondo celeste, y el acceso a la cuenta toma ese fondo dentro del flujo familiar.
- **Etiquetas y horarios — estado legible sin depender del color.** La cápsula informativa de demo es celeste (`0.79rem`, peso `720`); el estado de cupos es verde o neutro (`0.8rem`, peso `730`), con texto como «Sin cupo». [`ScheduleList`](Frontend/src/components/class-finder.tsx) combina hora e icono, estado y botón `outline compact`; la fila sin cupo dice «No disponible» en lugar de ofrecer un enlace. El estado verde también distingue una confirmación de pago de ejemplo en la ficha familiar.
- **Ficha familiar — una matrícula por bloque.** [`EnrollmentCard`](Frontend/src/pages/family.tsx) combina título, sede y paquete, etiqueta de estado, horarios y datos separados por líneas. Usa fondo blanco del panel padre, borde de `1px` y relleno de `1rem`; los datos pasan de tres columnas a una hasta `680px`. No es una superficie interactiva.
- **Buscador — elegir antes de ver horarios.** [`FilterForm`](Frontend/src/components/class-finder.tsx) alinea dos campos de igual peso y el botón principal al pie de una banda celeste. Usa separación de `1rem`, con columna de acción de `10rem` a `12rem`; hasta `680px` los tres elementos quedan en una columna con separación de `0.75rem`. El envío lleva el foco al título de resultados.
- **Opciones de matrícula — selección nativa con estado a la vista.** En [`enrollment.tsx`](Frontend/src/pages/enrollment.tsx), cada fila reúne radio o casilla, texto y precio o motivo. La fila seleccionada o habilitada bajo el puntero usa celeste con borde `#a8c4d4`; la deshabilitada usa el neutro azulado y conserva la explicación.

## Do's and Don'ts

### Do:

- **Do** — Usá un contorno de foco de 3px, separado 4px en los controles y 2px en las filas de elección. Usá blanco para el foco sobre la fotografía.
- **Do** — Acompañá con texto visible el verde de confirmación, el neutro de «Sin cupo» y el rojo de error.
- **Do** — Mantené visibles las etiquetas de campo y las indicaciones de que los datos y las fotos son ilustrativos. Para publicar, usá imágenes autorizadas y conservá sus créditos.

### Don't:

- **Don't** — No uses el radio de cápsula de 999px para botones o campos: corresponde a etiquetas de estado.
- **Don't** — No agregués sombra de caja a los paneles para marcar jerarquía; usá el fondo diferenciado y los bordes de 1px ya presentes.
- **Don't** — No copies la identidad de las referencias ni presentes imágenes, precios, cupos o matrículas de la demo como información oficial.
