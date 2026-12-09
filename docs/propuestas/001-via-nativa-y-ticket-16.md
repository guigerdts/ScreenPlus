# Propuesta (no ejecutada): vía nativa A2 como camino principal

Esta propuesta **no modifica** el ticket 16 ni el ADR 0009. Solo documenta el cambio que se evaluaría si pasan la fidelidad y la prueba a escala real.

## Hecho verificado

La receta A2 —`changeMode(BITMAP, {method: 'halfThreshold', resolution: <resolución del documento>})`— terminó `OK` y produjo PNG con IHDR depth=1, colorType=0 y pHYs 11811 px/m, tanto con `resolution:300` como con `resolution:72`. [VERIFICADO: evidencia del usuario en el ticket 01]

La ruta nativa es, por tanto, capaz de generar el PNG 1-bit que el ticket 16 quería producir con un codificador propio. [VERIFICADO: evidencia de IHDR/pHYs]

## Propuesta condicionada

Si la verificación de fidelidad y la prueba a escala real (4725×5906) terminan `OK`:

1. **Ticket 16**: pasar de «implementar codificador propio» a «validar y documentar la receta nativa A2 como vía principal»; el codificador propio queda como respaldo si la nativa falla en otro entorno. [SUPUESTO: decisión pendiente]
2. **ADR 0009**: actualizar el título y la consecuencia para reflejar que la decisión ya no es «codificar a mano por defecto», sino «mantener un respaldo». No se reescribe el ADR actual; se escribiría uno nuevo o se editaría con aprobación. [SUPUESTO: decisión pendiente]
3. **Ticket 08a**: dejar de depender del codificador (16) como alternativa y depender solo de 01 con la receta A2 verificada; la rama `o 16` del bloqueo desaparecería. [SUPUESTO: dependencia pendiente de aprobación]

## Condiciones que aún faltan

- Fidelidad de píxeles: `getPixels` no admite Bitmap; se intenta la conversión de una copia a GRAYSCALE y, si falla, queda la vía de decodificar el PNG con librería de desarrollo. [VERIFICADO: evidencia y documentación]
- Prueba a escala real con documento 4725×5906, patrón por teselas y `resolution` tomada del documento. [SUPUESTO: implementada en el spike, sin evidencia del usuario]

No se cambió ningún archivo del ticket 16, del ADR 0009 ni del ticket 08a en esta entrega.
