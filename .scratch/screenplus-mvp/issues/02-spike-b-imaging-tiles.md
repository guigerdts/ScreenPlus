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

## Tercera evidencia del usuario (íntegra): gris 8 bits

```
Tesela 256: 456 lecturas, lectura 683 ms, escritura 203 ms, delta -1818595328 bytes
Tesela 512: 120 lecturas, lectura 210 ms, escritura 120 ms, delta -339238912 bytes
Tesela 1024: 30 lecturas, lectura 111 ms, escritura 87 ms, delta +166191104 bytes
```

### Análisis

- Rendimiento sobrado: incluso la peor combinación (256 px) tarda 683 ms de lectura y 203 ms de escritura en un documento de 4725×5906 px; no hay presión de tiempo para el MVP. [VERIFICADO: evidencia del usuario]
- Bytes por tesela, calculados desde el tamaño de la celda y los componentes [VERIFICADO: aritmética; SUPUESTO: formatos no medidos todavía]:

| Tesela | Gris 8 (1×1 B) | RGB 8 (3 B) | CMYK 8 (4 B) | Gris 16 (2 B) |
| --- | --- | --- | --- | --- |
| 256×256 | 65.536 B | 196.608 B | 262.144 B | 131.072 B |
| 512×512 | 262.144 B | 786.432 B | 1.048.576 B | 524.288 B |
| 1024×1024 | 1.048.576 B | 3.145.728 B | 4.194.304 B | 2.097.152 B |

- Los deltas de memoria libre son inconsistentes en signo (−1,82 GB, −339 MB, +166 MB) y no son atribuibles al plugin sin medir el heap; pueden reflejar caché de Photoshop o liberación tardía. [SUPUESTO]
- 1024 px fue la más rápida en lectura y escritura totales en esta corrida; la elección de tesela por defecto queda **ABIERTA** y debe decidirse con evidencia de CMYK y de 16 bits. [VERIFICADO: evidencia del usuario]
- El plugin ahora repite cada tamaño 3 veces y reporta medianas para aislar la caché; esa evidencia aún no existe. [SUPUESTO: cambio implementado, sin resultados del usuario]

## Criterio para cerrar

Sigue pendiente hasta que haya evidencia con medianas en RGB 8, CMYK 8 y gris 16. No se marca resuelto.

## Cuarta evidencia del usuario (íntegra): 16 bits y CMYK

Documento 4725×5906 px, 300 ppp, Photoshop 2025, Windows:

```
RGB 16 bits/canal: "Modo detectado: RGB, bitDepth16 bits/canal, componentSize=8, colorSpace=RGB" y luego "ERROR: Photoshop Error. Code: -1. Message: No se ha podido convertir la imagen a 16 bits/canal ^0."
CMYK: Photoshop se CIERRA al medir (2 de 2 intentos).
Gris 8 bits: OK (resultados anteriores).
```

### Análisis breve

- El plugin informó 16 bits/canal pero usó `componentSize=8`: inconsistencia real entre profundidad del documento y datos solicitados. [VERIFICADO: evidencia del usuario + código anterior]
- El error de conversión a 16 bits puede deberse a mezclar buffers de 8 bits con un documento de 16; la documentación exige `Uint16Array` para componentSize 16. [VERIFICADO: documentación Adobe; SUPUESTO: causa del error]
- CMYK cerró Photoshop en 2/2 intentos: riesgo crítico. El modo CMYK debe bloquearse por defecto y aislarse en un botón experimental con progreso escrito en archivo. [VERIFICADO: evidencia del usuario; decisión de seguridad implementada]
- No se cambiaron ADRs; el impacto en el diseño se documenta en `docs/spikes/CMYK-DISENO.md` sin decidir. [VERIFICADO: alcance de esta entrega]

## Criterio para cerrar actualizado

Sigue pendiente. Se necesita: lectura 16 bits con `Uint16Array`, evidencia CMYK segura o decisión de abandonarla, y medianas en los modos viables. No se marca resuelto.

## Quinta evidencia del usuario (íntegra): RGB 8 bits, medianas de 3 repeticiones

Documento 4725×5906 px, 300 ppp, array `Uint8Array` RGBA:

```
tesela | lectura_ms | escritura_ms | delta_memoria_bytes
256    | 6119 | 566 | -329797632
512    | 1701 | 457 | -116936704
1024   | 597  | 419 | -126574592

Notas: memoria libre al inicio 2.157 GB de 17.02 GB; los deltas varían entre -823 MB y +833 MB entre repeticiones (erráticos).
El contador de lecturas es acumulado entre repeticiones (456, 912, 1368): corregirlo. CMYK no se midió (cierra Photoshop; hay un archivo de progreso sin contenido previo). 16 bits no se midió.
Mediciones previas en gris 8 bits: 1024 px lectura 111 ms, escritura 87 ms.
```

### Análisis

- Coste por llamada de `getPixels`: 6119/456 ≈ 13,42 ms (256), 1701/120 ≈ 14,18 ms (512) y 597/30 ≈ 19,90 ms (1024). Es aproximadamente constante y domina frente al tamaño de tesela. [VERIFICADO: aritmética sobre la evidencia] El contador acumulado entre repeticiones debe reiniciarse por repetición; se corrige en el plugin. [VERIFICADO: nota del usuario]
- Los deltas de memoria libre cambian de signo y magnitud (−823 MB a +833 MB) y no son atribuibles al plugin sin heap del proceso. [SUPUESTO]
- Rendimiento suficiente para el MVP: incluso el peor caso tarda segundos, no minutos. [VERIFICADO: evidencia del usuario]
- Bytes por tesela: 256²→65.536 B (gris 8), 196.608 B (RGB 8), 262.144 B (CMYK 8) y 131.072 B (gris 16); 512² y 1024² escalan ×4 y ×16 respectivamente. [VERIFICADO: aritmética; SUPUESTO: modos no medidos]
- CMYK y 16 bits siguen sin medirse: no hay evidencia de seguridad ni de corrección. [VERIFICADO: nota del usuario]

## Criterio para cerrar actualizado

Sigue pendiente; se añadieron 2048, 4096 y lectura completa para ampliar la curva, pero faltan resultados del usuario en gris 8 y RGB 8, además de CMYK/16 bits.

## Sexta evidencia del usuario (íntegra): RGB 8 bits, 4725×5906

```
tesela | lectura_ms | escritura_ms | bytes por tesela
256  | 5960 | 509 | 196608
512  | 1742 | 463 | 786432
1024 | 673  | 398 | 3145728
2048 | 611  | 297 | 12582912
4096 | 595  | 291 | 50331648

Lectura completa en 1 llamada: 2115 ms, 83717550 bytes.
Memoria libre inicial 2.90 GB de 17.02 GB; baja a 692 MB en la lectura completa. Deltas de memoria erráticos (-470 MB a +336 MB).
CMYK y 16 bits: NO medidos.
```

### Análisis

- Coste de `getPixels`: lectura total ≈ 12 ms fijos por llamada más ~0,6 s de carga útil; hay meseta desde 1024 px. [VERIFICADO: ajuste sobre la evidencia; SUPUESTO: forma funcional exacta]
- Tesela por defecto propuesta: **1024**, configurable. [SUPUESTO: elegida por bytes por tesela (3 MiB) y meseta de tiempo; no por CMYK/16 bits]
- Escritura cae de 509 ms (256) a 291 ms (4096): menos llamadas, más Bytes por llamada. [VERIFICADO: evidencia]
- La lectura completa en una llamada tarda 2115 ms y baja la memoria libre a 692 MB; no es la vía recomendada por defecto. [VERIFICADO: evidencia]
- Deltas erráticos y memoria libre del sistema: no atribuibles al plugin sin heap del proceso. [SUPUESTO]
- CMYK y 16 bits NO medidos: no hay cambio de estado. [VERIFICADO: nota del usuario]

## Criterio para cerrar actualizado

Sigue pendiente; la elección de 1024 queda como propuesta SUPUESTA hasta medir CMYK/16 bits y confirmar la mesa de memoria.
