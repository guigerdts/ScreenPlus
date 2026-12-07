# Informe 002b — Plugins de prueba para los Spikes A y B

## Resumen

Se crearon dos plugins UXP mínimos y cargables con manifest v5: `spikes/a-png-1bit/` y `spikes/b-teselas/`. El Spike A exporta una copia del documento abierto como PNG 1-bit a 300 dpi con `document.saveAs.png`, reintenta la escritura con `fs.writeFile`, y muestra en el panel la firma y los metadatos IHDR/pHYs de ambos archivos. El Spike B lee el documento por teselas de 256, 512 y 1024 px con `imaging.getPixels`, mide tiempo por tesela, reporta memoria si la API existe y compara franjas de solapamiento para detectar costuras. Ambos paneles muestran texto copiable. Se escribió `docs/spikes/GUIA-CARGA.md` con el paso a paso para UXP Developer Tool. Ningún spike se marcó como resuelto.

## Archivos

- `spikes/a-png-1bit/manifest.json`, `index.html`, `index.js`.
- `spikes/b-teselas/manifest.json`, `index.html`, `index.js`.
- `docs/spikes/GUIA-CARGA.md`.
- `docs/reports/002b-plugins-de-spike.md`.

No se hizo commit: el prompt no lo pidió. GGA se ejecutó como revisión informativa antes del informe.

## Decisiones y razón

- **Manifest v5 con `host.minVersion: 23.3.0`**: es el mínimo exigido por manifest v5; el plugin se prueba en PS 2025 por decisión del usuario.
- **Panel con HTML y JS planos, sin Spectrum Web Components**: evita `featureFlags.enableSWCSupport` y mantiene los plugins mínimos. [SUPUESTO: no se verificó un requisito de SWC para paneles]
- **Sin iconos en el manifest**: los ejemplos oficiales los incluyen, pero se omiten para no generar binarios; si UDT los exige, se agregan. [SUPUESTO]
- **`localFileSystem: request` y `clipboard: readAndWrite`**: `request` habilita pickers y `clipboard` habilita `navigator.clipboard.writeText` desde UXP 6.0.
- **Spike A trabaja sobre una copia**: `document.duplicate`, conversión a GRAYSCALE y BITMAP, `saveAs.png(..., true)`. El documento original no se modifica.
- **Intento de 300 dpi con `resizeImage(..., ResampleMethod.NONE)`**: NONE está documentado como "Currently unsupported"; el plugin registra el aviso y continúa, sin marcar éxito.
- **Spike B mide costuras con franjas de solapamiento de 2 px**: algoritmo propio del plugin, no documentado por Adobe. [SUPUESTO]
- **Memoria opcional**: `performance.memory` puede no existir en UXP; si no existe, el panel dice "no disponible (API no verificada)".
- **Salida copiable**: `<pre>` más botón que usa Clipboard API; no se usa ningún servidor ni red.

## Fuentes

### VERIFICADO

- Instalación de UDT, Developer Mode y `settings.json`: https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/installation
- Add Plugin y selección de `manifest.json`: https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/plugin-management
- Load, mensaje de éxito y Details del error: https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/udt-walkthrough/index
- Debug desde Actions: https://developer.adobe.com/photoshop/uxp/2022/guides/debugging/index
- Estados modales que impiden cargar el panel sin mensaje: https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/plugin-workflows
- Manifest v5, `host.minVersion`, `entrypoints` de panel, permisos: https://developer.adobe.com/photoshop/uxp/2022/guides/uxp_guide/uxp-misc/manifest-v5
- `app.activeDocument`, `document.duplicate`, `changeMode`, `resizeImage`, `resolution`, `bitsPerChannel`: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/document
- `saveAs.png`, `BitsPerChannelType.ONE` y `ChangeMode.BITMAP`: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/document y https://developer.adobe.com/photoshop/uxp/2022/ps-reference/modules/constants
- `core.executeAsModal`: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/executeasmodal
- `imaging.getPixels`, `PhotoshopImageData.getData({chunky:true})`: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging
- `storage.localFileSystem.getFileForSaving`, `Folder.createFile`, `Entry.nativePath`, `File.read({format: formats.binary})`: documentación UXP de Persistent File Storage.
- `fs.writeFile` y `fs.readFile` con `plugin-data:`: https://developer.adobe.com/photoshop/uxp/2022/uxp-api/reference-js/modules/fs/fs
- `navigator.clipboard.writeText` desde UXP 6.0: https://github.com/adobedocs/uxp/blob/main/src/pages/uxp-api/reference-js/Global%20Members/Data%20Transfers/Clipboard.md
- Estructura PNG (IHDR, pHYs, CRC, unidad 1 = metro): https://www.w3.org/TR/PNG/

### SUPUESTO

- Photoshop 2025 como entorno de prueba.
- Que `saveAs.png` conserve 1 bit y 300 dpi; es la pregunta del Spike A.
- Que `ResampleMethod.NONE` pueda fijar 300 dpi sin resamplear (documentado como no soportado).
- Que los `sourceBounds` solicitados a `getPixels` no se recorten y que `imageData.components` sea 3 o 4.
- Que no hacer falta iconos en el manifest para cargar el panel.
- Ubicación del panel en el menú de ventanas/extensions y reiniciar UDT/Photoshop como remedio: no verificados en Context7.
- El algoritmo de comparación de costuras y el uso de `performance.memory` si existe.

## Pruebas

- `node -e "JSON.parse(...)"` sobre ambos `manifest.json` → `OK`.
- `node --check` sobre ambos `index.js` → `OK`.
- `grep` de texto mezclado → se corrigió un comentario "according to" en el Spike A; quedó limpio.
- `codegraph sync -q /root/ScreenPlus` → sin salida (correcto).
- `codegraph_codegraph_explore` → 7 símbolos en 2 archivos (`describePng`, `signature`, `readTile`, `compareColumnPairs`, `compareRowPairs`), sin tests asociados; confirma que los plugins están indexados.
- No se ejecutaron los plugins: requieren Photoshop 2025 abierto y los ejecuta el usuario. Ningún spike se marcó resuelto.

## GGA

`gentle-ai review assess --cwd /root/ScreenPlus --agent opencode --json` con declaración explícita de los 8 archivos sin versionar devolvió `risk: medium`, `changed_paths: 8`, `changed_lines: 493`, `review_due: false` (`under_budget`), con razón `executable_change` en `spikes/a-png-1bit/index.html`. `gentle-ai review validate --gate pre-commit --cwd /root/ScreenPlus` devolvió `invalidated / unmanaged / repository-policy`: no aprobó ni bloqueó nada; no hubo commit.

## Riesgos y bloqueos

- Los plugins solo se validaron estáticamente; su comportamiento real depende de Photoshop y del documento de prueba.
- El Spike A puede fallar si Photoshop no conserva 1-bit/300 dpi al exportar; el panel lo registrará como evidencia, no como éxito.
- El Spike B puede reportar "no disponible" para memoria si UXP no expone `performance.memory`.
- Si UDT rechaza el manifest por falta de iconos, hay que agregarlos y recargar.
- No hay contradicciones con ADRs: ambos plugins son descartables y no cambian `core`.

## Qué debe hacer el usuario

1. Seguir `docs/spikes/GUIA-CARGA.md` para cargar ambos plugins en UDT.
2. Abrir un documento de prueba en Photoshop 2025 y pulsar el botón de cada panel.
3. Copiar el texto de resultados y pegarlo en los tickets 01 y 02.
4. Solo con esa evidencia decidir si los spikes pasan; no marcarlos resueltos antes.
