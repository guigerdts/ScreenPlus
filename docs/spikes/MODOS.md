# Preparar el documento para el Spike B

El Spike B detecta el modo del documento abierto y reporta uno de estos casos: RGB 8 bits, CMYK 8 bits o escala de grises 16 bits. [VERIFICADO: el panel lee `doc.mode` y `doc.bitsPerChannel` y elige `componentSize` 8 o 16]

## Cambiar el modo en Photoshop

Estas rutas de menú son la forma habitual de Photoshop; **no fueron verificadas en la documentación consultada**, por eso están marcadas como SUPUESTO. Si la etiqueta difiere en tu versión, usa el equivalente.

1. **RGB 8 bits**: Imagen > Modo > RGB, y asegurar Imagen > Profundidad de bits > 8 bits/canal. [SUPUESTO]
2. **CMYK 8 bits**: Imagen > Modo > CMYK, y 8 bits/canal. [SUPUESTO]
3. **Escala de grises 16 bits**: Imagen > Modo > Escala de grises, luego Imagen > Profundidad de bits > 16 bits/canal. [SUPUESTO]

Después de cada cambio, volver al panel Spike B y pulsar **Medir**. El resumen acumula una fila por modo y tamaño de tesela.

Si el documento está en otro modo (LAB, Bitmap, duotono, etc.), el panel lo reporta y usa 8 bits por canal como valor por defecto. [SUPUESTO]
