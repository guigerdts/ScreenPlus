# Impacto del fallo CMYK en el diseño (sin decidir)

La evidencia muestra que Photoshop 2025 se cerró al medir CMYK con `imaging` en 2 de 2 intentos. [VERIFICADO: evidencia del usuario] La documentación de `getPixels` permite pedir un `colorSpace`, pero **no enumera qué conversiones desde CMYK son seguras**; por eso todas las vías siguientes quedan en evaluación. [VERIFICADO: límites de la documentación; SUPUESTO: comportamiento real]

## (a) Leer cada canal como escala de grises

Pedir cada channel como Grayscale para construir cuatro películas. [SUPUESTO: no verificado en la documentación ni ejecutado]
- A favor: produce exactamente lo que el flujo de serigrafía consume: una película por tinta.
- En contra: depende de que Photoshop exponga canales CMYK individuales sin cerrarse; la evidencia actual sugiere riesgo alto; puede requerir conversiones repetidas y perfiles por canal. [SUPUESTO]

## (b) Separación CMYK calculada en `core` desde RGB

Mantener el documento en RGB y calcular CMYK en lógica pura, con ADR/perfiles que decidan perfil ICC y GCR. [SUPUESTO: no implementado; ADR 0004 deja GCR/ICC para fase 2]
- A favor: elimina la dependencia de `imaging` sobre CMYK, respeta ADR 0003 (core puro) y es testeable con Vitest.
- En contra: introduce decisiones de color management todavía no tomadas; la conversión ingenua RGB→CMYK no equivale a Photoshop con perfiles. [SUPUESTO]

## (c) Otra vía documentada

Usar `getPixels` con `colorSpace` para solicitar RGB/Grayscale desde el documento CMYK, o una API de conversión de color documentada. [VERIFICADO: `colorSpace` existe como opción; SUPUESTO: soporte para CMYK]
- A favor: no reimplementaría color management.
- En contra: la documentación consultada no garantiza que CMYK sea admitido ni que evite el cierre; requiere un spike aislado con progreso en archivo.

## Estado

No se decide aquí. El spike aplica seguridad primero: CMYK bloqueado en el botón normal y aislado en un botón experimental con registro paso a paso. Cualquier cambio de ADR requiere aprobación del usuario.
