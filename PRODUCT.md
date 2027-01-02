---
impeccable:product-schema: 1
---

# NG Natación

## Platform

Aplicación web responsive.

## Stack

React, Vite, TypeScript, Tailwind CSS y shadcn/ui, según la arquitectura acordada en `REQUERIMIENTOS.json`.

## Users

- Familias que comparan cursos y horarios en Guápiles, Siquirres y Cariari y matriculan a uno o más estudiantes.
- Personas que toman clases por cuenta propia y consultan su matrícula y sus mensualidades.
- El personal docente y administrativo pertenece a una etapa posterior.

## Product Purpose

Ayudar a elegir una sede, un curso y horarios de natación, y consultar la matrícula y las mensualidades de cada estudiante desde una cuenta familiar.

## Operating Context

La oferta pública se consulta sin sesión. Una persona encargada puede tener estudiantes a su cargo sin estar matriculada. El flujo se debe poder completar desde un celular, una tableta o una computadora.

## Capabilities and Constraints

- Primera entrega: portada pública con oferta y sedes, sección «Conocé NG» con historia y galería, y experiencia navegable de cuenta familiar y matrícula.
- Toda la interfaz usa datos de ejemplo claramente identificados. No se conecta a una API, base de datos, sistema de acceso ni pasarela de pago. No se solicitan datos personales reales.
- Una cuenta puede gestionar perfiles independientes, incluso sin matrícula. El titular también puede matricularse.
- El tablero documenta una mensualidad de ₡15.000 por una clase semanal y ₡21.000 por dos. La tarifa de tres clases está pendiente; no hay plan ilimitado.
- La matrícula reúne los horarios semanales del paquete, ocupa plazas por horario y muestra un único importe. Dos horarios del mismo día no son incompatibles si no se superponen.
- La primera asistencia efectiva inicia la mensualidad. La duración exacta del período se mantiene como decisión pendiente según el tablero. Un cambio de paquete aplica a partir de la siguiente renovación.
- No se presentan como confirmados horarios, direcciones, contactos, fotografías ni historia de NG que aún no se hayan validado.

## Brand Commitments

Nombre: NG Natación. Interfaz en español de Costa Rica, con voseo cuando corresponda. No hay un manual visual ni un logotipo oficial confirmado para esta entrega. La web pública sigue la estructura clásica elegida en Revisión: portada con foto, navegación familiar y búsqueda por sede y curso en la primera pantalla. Aqua-Tots, Goldfish Swim School y British Swim School sirven como referencia de claridad, no como origen de textos ni de identidad.

## Evidence on Hand

`REQUERIMIENTOS.json` contiene las reglas y los criterios de aceptación. `Frontend/NG_Natacion_PROTOTIPO.html` se conserva como referencia de la demo anterior, no como fuente de precios, horarios, identidad ni historia verificados.

## Product Principles

- Separar la información pública de las acciones que requieren una cuenta.
- Antes de confirmar, mostrar estudiante, sede, paquete, horarios e importe.
- Diferenciar matrícula, primera asistencia y comienzo del cobro en el lenguaje de la interfaz.

## Accessibility & Inclusion

Verificar navegación con teclado, foco visible y estable, etiquetas persistentes, estados distinguibles sin depender del color y ausencia de desbordamiento. Las imágenes informativas deben tener alternativas textuales.
