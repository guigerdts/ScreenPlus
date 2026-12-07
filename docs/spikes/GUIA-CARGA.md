# Guía de carga de los plugins de spike en UXP Developer Tool

Destinatario: alguien que nunca usó UXP Developer Tool (UDT). Los dos plugins son **de prueba**; ejecutarlos no marca los spikes como resueltos.

## 0. Antes de empezar

- Tener Photoshop 2025 abierto con un documento de prueba. [SUPUESTO: entorno elegido por el usuario; el manifiesto solo exige PS 23.3.0+]
- Los plugins están en `spikes/a-png-1bit/` y `spikes/b-teselas/`. Cada uno contiene `manifest.json`, `index.html` e `index.js`. [VERIFICADO: archivos creados en este repo]
- `manifestVersion: 5` exige PS 23.3.0+ / UXP 6.0+. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/guides/uxp_guide/uxp-misc/manifest-v5]

## 1. Instalar UXP Developer Tool

1. Abrir Adobe Creative Cloud; si no está instalada, descargarla e instalarla. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/installation]
2. Iniciar sesión con la cuenta Adobe. [VERIFICADO: misma fuente]
3. Ir a **Apps** → **UXP Developer Tools** → **Install**. [VERIFICADO: misma fuente]

## 2. Activar Developer Mode

1. Abrir UDT por primera vez: aparece un aviso para habilitar Developer Mode; pulsar **Enable**. Se pedirán permisos elevados y puede pedirse contraseña o aprobación. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/installation]
2. Si falla, hacerlo manualmente con privilegios de administrador: salir de UDT, crear `settings.json` con `{"developer": true}` en `/Library/Application Support/Adobe/UXP/Developer` (macOS) o `%CommonProgramFiles%/Adobe/UXP/Developer` (Windows), y volver a abrir UDT. [VERIFICADO: misma fuente]

## 3. Añadir cada plugin

1. En UDT pulsar **Add Plugin...** (si no hay plugins, dice **Add Existing Plugin...**). [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/plugin-management]
2. En el selector de archivos elegir `manifest.json` de `spikes/a-png-1bit/`. Repetir con `spikes/b-teselas/manifest.json`. [VERIFICADO: misma fuente — el selector espera el `manifest.json` del plugin]
3. Cada plugin aparece en el workspace de UDT. [VERIFICADO: misma fuente]

## 4. Cargar el plugin

1. En la fila del plugin, abrir el menú **•••** (Actions) y elegir **Load**. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/udt-walkthrough/index]
2. UDT muestra un mensaje de éxito abajo; si falla, aparece un popup y el enlace **Details** abre el log de error. [VERIFICADO: misma fuente]
3. Si no hay mensaje de éxito ni de error, revisar Photoshop: un estado modal (un diálogo abierto o una herramienta sin confirmar, p. ej. un recorte) impide que el plugin aparezca y UDT no avisa. Salir del estado modal y el plugin cargará. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/guides/devtool/plugin-workflows]

## 5. Depurar

1. Con el plugin ya cargado, abrir **••• → Debug** en UDT. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/guides/debugging/index]
2. Para el otro método de depuración, UDT también permite usar Chrome DevTools cargando el plugin por herramientas de línea de comandos; no es necesario para estos spikes. [VERIFICADO: misma fuente]

## 6. Si no aparece el panel

1. Salir de cualquier estado modal en Photoshop y volver a cargar. [VERIFICADO: plugin-workflows]
2. Revisar el **Details** del error de Load: el log indica la causa. [VERIFICADO: udt-walkthrough]
3. Confirmar que Photoshop cumple `minVersion: 23.3.0` del manifiesto. [VERIFICADO: manifest-v5]
4. Buscar el panel en el menú de ventanas o extensiones de Photoshop según su versión. [SUPUESTO: Context7 no devolvió documentación oficial para esta ubicación de menú]
5. Cerrar y reabrir UDT/Photoshop antes de repetir. [SUPUESTO: no documentado en las fuentes consultadas]

## 7. Ejecutar y entregar evidencia

1. En el panel, pulsar el botón principal. El resultado aparece como texto en el `<pre>`. [VERIFICADO: implementación de los plugins en este repo]
2. Pulsar **Copiar resultados**: usa `navigator.clipboard.writeText`, disponible desde UXP 6.0; el manifiesto declara `clipboard: readAndWrite`. [VERIFICADO: https://github.com/adobedocs/uxp/blob/main/src/pages/uxp-api/reference-js/Global%20Members/Data%20Transfers/Clipboard.md y guía manifest v5]
3. Pegar el texto en los tickets 01 y 02. Ningún spike se cierra solo con haber ejecutado el botón: se cierra con evidencia revisada. [VERIFICADO: decisión del usuario en el prompt 1]

## 8. Nota sobre iconos del manifiesto

Los ejemplos oficiales incluyen iconos de 23×23 en el manifiesto v5, pero estos plugins los omiten para ser mínimos. [VERIFICADO: ejemplo oficial] [SUPUESTO: si UDT exige iconos, hay que agregarlos y recargar; no se verificó el requisito]
