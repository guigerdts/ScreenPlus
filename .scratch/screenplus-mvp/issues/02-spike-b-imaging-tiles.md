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

## Segunda evidencia del usuario (íntegra): escala de grises 8 bits con escritura

```
Documento: Sin título-1 4725x5906 px, 300 dpi
Modo detectado: escala de grises, bitDepth8 bits/canal, componentSize=8, colorSpace=Grayscale
Memoria al inicio: libre=5357969408 bytes, total=17019645952 bytes
Aviso: "costuras" compara lecturas del mismo píxel; no prueba la continuidad del semitono del ticket 04.
Tesela 256px: 456 lecturas, lectura=1527.0 ms (3.35 ms/tesela), escritura=357.0 ms (0.78 ms/tesela), costuras=0, 6109.0 ms totales, libre=2530246656 bytes, total=17019645952 bytes
Tesela 512px: 120 lecturas, lectura=176.0 ms (1.47 ms/tesela), escritura=102.0 ms (0.85 ms/tesela), costuras=0, 994.0 ms totales, libre=2506334208 bytes, total=17019645952 bytes
Tesela 1024px: 30 lecturas, lectura=98.0 ms (3.27 ms/tesela), escritura=78.0 ms (2.60 ms/tesela), costuras=0, 381.0 ms totales, libre=2470227968 bytes, total=17019645952 bytes
RESUMEN ACUMULADO
modo | tesela_px | lecturas | lectura_ms | lectura_ms/tesela | escritura_ms | escritura_ms/tesela | costuras | memoria
escala de grises | 256 | 456 | 1527.0 | 3.35 | 357.0 | 0.78 | 0 | libre=2530246656 bytes, total=17019645952 bytes
escala de grises | 512 | 120 | 176.0 | 1.47 | 102.0 | 0.85 | 0 | libre=2506334208 bytes, total=17019645952 bytes
escala de grises | 1024 | 30 | 98.0 | 3.27 | 78.0 | 2.60 | 0 | libre=2470227968 bytes, total=17019645952 bytes
SPIKE PENDIENTE: pegar este resumen en .scratch/screenplus-mvp/issues/02-spike-b-imaging-tiles.md
```

### Análisis de la segunda evidencia

- La memoria libre cae de 5.357.969.408 bytes a 2.530.246.656 bytes tras la tesela de 256 px: unos 2,83 GB. [VERIFICADO: evidencia del usuario]
- Las caídas siguientes son mucho menores (≈26 MB y ≈36 MB), lo que sugiere que el consumo fuerte ocurre en la primera corrida. [VERIFICADO: evidencia del usuario] La causa concreta sigue siendo SUPUESTO: caché de Photoshop, capa de prueba o buffers retenidos.
- 512 px sigue siendo la mejor relación lectura/ms por tesela (1,47) y escritura/ms por tesela (0,85) en esta corrida; 1024 px es la más rápida en total pero peor por tesela. [VERIFICADO: evidencia del usuario]
- Faltan RGB 8, CMYK 8 y gris 16 para cerrar el ticket. [VERIFICADO: alcance pendiente]
