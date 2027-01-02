# NG Natación · Frontend de demostración

```sh
npm ci
npm run dev
```

Abrí la URL de Vite. La portada permite filtrar clases y horarios por sede, visitar «Conocé NG» y entrar en una cuenta familiar de ejemplo. Para probar una matrícula, elegí un estudiante, una frecuencia y los horarios correspondientes. Desde «Mi cuenta» también se pueden crear o editar perfiles ficticios.

Ejemplo para probar desde una demo nueva: «Mi cuenta» → Mateo Mora → «Matricular a Mateo» → «Dos clases por semana» → martes a las 4:00 p. m. y a las 5:30 p. m. La confirmación muestra un solo importe de ₡21.000.

No se envía información. Los cambios de la demo se guardan solo en `localStorage` bajo la clave `ng-natacion-familias-demo-v1`. No uses datos personales reales. No hay autenticación, integraciones, backend, cobros ni paneles de Profesor o Administración.

```sh
npm test
npm run build
```

El frontend usa React, TypeScript, Vite, Tailwind CSS y componentes al estilo de shadcn/ui. Los datos se concentran en `src/lib/demo.ts`; la procedencia de las imágenes figura en [ASSETS.md](ASSETS.md). El HTML de demostración anterior se conserva sin cambios.
