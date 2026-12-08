# 16: Codificador PNG 1-bit puro en `core` (respaldo del Spike A)

**What to build:** Codificador puro en `core` que produzca un PNG en escala de grises de 1 bit con metadato de resolución 300 dpi (chunk pHYs), bloques deflate sin compresión (BTYPE=00), CRC32 por chunk y Adler32 en la cabecera zlib. Se verifica en Vitest decodificando el resultado con una librería solo de desarrollo (`pngjs3`). No se implementa en esta entrega.

**Blocked by:** 01 (se activa solo si el Spike A entrega evidencia negativa o inconclusa; si 01 confirma `saveAs.png` 1-bit/300 dpi, este ticket se cierra como no necesario).

**Status:** ready-for-agent

**Evaluación `pngjs3` vs `pngjs` (2026-12-08):** el registro npm informa `pngjs@7.0.0` y `pngjs3@6.1.1` [VERIFICADO: `npm view`]. Context7 solo devolvió documentación verificable para `pngjs3` —fork con soporte de profundidad y escala de grises— [VERIFICADO: Context7 `/jimp-dev/pngjs3`]. Se mantiene `pngjs3` como dependencia de desarrollo planeada; `pngjs` queda como alternativa no verificada. No instalar nada hasta que el Spike A entregue evidencia manual.

- [ ] RED observado: la prueba decodifica el PNG con `pngjs3` antes de implementar el codificador.
- [ ] Firma PNG, IHDR, pHYs a 300 dpi, IDAT e IEND con CRC32 verificados por el decodificador.
- [ ] Bloques deflate sin compresión (BTYPE=00) y Adler32 calculados según RFC 1950/1951.
- [ ] Sin dependencias de Photoshop en `core`; `pngjs3` figura solo como dependencia de desarrollo.
- [ ] Peso estimado para 40 × 50 cm a 300 dpi reportado: 3.496.710 bytes (~3,335 MiB), con redondeo de píxeles marcado como SUPUESTO.
