# Codificador PNG 1-bit puro como respaldo de exportación

Mientras el Spike A no demuestre que UXP conserva PNG 1-bit y 300 dpi al exportar, se reserva un codificador puro en `core` que produce ese PNG directamente: pHYs a 300 dpi, bloques deflate sin compresión, CRC32 por chunk y Adler32 en zlib. Elegimos esta alternativa porque el núcleo no debe depender de Photoshop y necesitamos control determinista de profundidad y metadatos; la librería de decodificación usada en tests es solo de desarrollo.

Considered Options: depender únicamente de `document.saveAs.png` (descartado: sin evidencia hasta el Spike A), usar una librería PNG de producción (descartado: añade dependencia al núcleo puro).

Consequences: el ticket 16 es respaldo del 01 y el ticket 08 acepta cualquiera de las dos rutas; el archivo sin compresión pesa aproximadamente 3,5 MB para 40 × 50 cm a 300 dpi, frente a un PNG comprimido.
