# Pruebas de los plugins en tu PC

## Descargar el ZIP

1. Abrir https://github.com/guigerdts/ScreenPlus en el navegador. [VERIFICADO: remoto `origin` configurado con esa URL]
2. Pulsar **Code** → **Download ZIP**. [SUPUESTO: la interfaz de GitHub puede cambiar de etiqueta]
3. Descomprimir el ZIP en una carpeta de tu PC. [VERIFICADO: acción del usuario]

## Carpetas que necesitas

- `spikes/a-png-1bit/` — sonda de exportación PNG 1-bit a 300 dpi.
- `spikes/b-teselas/` — sonda de lectura por teselas con `imaging`.

Cada carpeta contiene `manifest.json`, `index.html` e `index.js`. [VERIFICADO: archivos versionados en el repo]

## Cargar los plugins

Seguir el paso a paso de [GUÍA-CARGA.md](./spikes/GUIA-CARGA.md): instalar UXP Developer Tool, habilitar Developer Mode, **Add Plugin** eligiendo cada `manifest.json`, **Load** y **Debug**. [VERIFICADO: guía escrita y verificada contra documentación oficial de Adobe]

## Enviar la evidencia

Cada panel muestra un botón **Copiar resultados**. Pegar el texto en los tickets 01 y 02. Los spikes no se consideran resueltos hasta que esa evidencia se revise. [VERIFICADO: decisión del proyecto]

Requisito de entorno: Photoshop 2025. [SUPUESTO: entorno elegido por el usuario; el manifiesto exige PS 23.3.0+]
