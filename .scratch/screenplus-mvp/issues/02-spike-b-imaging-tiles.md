# 02: Spike B — rendimiento de imaging por teselas

**What to build:** Evidencia manual del tamaño de tesela viable para `imaging.getPixels`/`putPixels` en archivos grandes, siguiendo `docs/spikes/B-imaging-tiles.md`.

**Blocked by:** None (can start immediately)

**Status:** pendiente de evidencia de escritura, CMYK y 16 bits; lectura parametrizada ya ejecutada por el usuario.

## Evidencia del usuario (íntegra)

```
Documento: Sin título-1 4725x5906 px, 300 dpi, escala de grises 8 bits (degradado + ruido monocromático gaussiano 15 %)
Memoria al inicio: no disponible (API no verificada)
Tesela 256px: 456 lecturas, 1226.0 ms totales, 2.69 ms/tesela, desajustes de costura=0, 3712.0 ms totales (con costuras)
Tesela 512px: 120 lecturas, 173.0 ms totales, 1.44 ms/tesela, desajustes de costura=0, 367.0 ms totales (con costuras)
Tesela 1024px: 30 lecturas, 86.0 ms totales, 2.87 ms/tesela, desajustes de costura=0, 137.0 ms totales (con costuras)
Memoria: no disponible en ninguna prueba.
```

## Análisis breve

- Los conteos coinciden con la cuadrícula: 256 px → ceil(4725/256)×ceil(5906/256) = 19×24 = 456; 512 px → 10×12 = 120; 1024 px → 5×6 = 30. [VERIFICADO: aritmética sobre las dimensiones informadas]
- 512 px fue el mejor tiempo de lectura por tesela (1,44 ms) en esa ejecución; 1024 px tuvo el menor tiempo total de lectura (86 ms) pero peor ms/tesela. [VERIFICADO: evidencia del usuario]
- La prueba de costura actual compara lecturas del **mismo píxel** mediante franjas de 2 px; detecta inconsistencias de lectura, no demuestra ausencia de costuras del semitono. [VERIFICADO: código del spike]
- La ausencia de costuras del semitono la garantiza el diseño del ticket 04: función pura con coordenadas absolutas, sin estado por tesela. [VERIFICADO: ADR 0010 y `src/core/halftone.js`]

## Hipótesis de tesela por defecto

Proponer **512 px** como tamaño de tesela por defecto, como constante configurable y marcada SUPUESTO hasta tener evidencia de escritura y de CMYK. [SUPUESTO]

## Criterio para cerrar

Se cierra cuando haya evidencia de lectura y escritura en los tres tamaños y en RGB 8 bits, CMYK 8 bits y escala de grises 16 bits, con resumen copiable. Hasta entonces sigue pendiente.
