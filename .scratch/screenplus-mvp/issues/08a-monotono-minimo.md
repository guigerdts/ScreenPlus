# 08a: Monotono mínimo, de panel a Película 1-bit

**What to build:** Flujo vertical mínimo de Monotono: elegir técnica, configurar tinta y malla, previsualizar el canal y exportar una Película PNG 1-bit positiva a 300 dpi. La vista previa sustractiva y la tinta variable viven en el ticket 14; los avisos y la calibración se integran en los tickets 06 y 15.

**Blocked by:** 04, 07 y una ruta de PNG 1-bit: 01 (exportación nativa verificada) o 16 (codificador puro de respaldo)

**Status:** ready-for-agent

- [ ] RED observado en la prueba de extremo a extremo antes de implementar el adaptador.
- [ ] Salida PNG 1-bit positiva, 300 dpi, sin espejo, marcas de registro opcionales y patrón `<trabajo>_<proceso>_<canal>.png`.
- [ ] Semitono negro en prenda clara y blanco en oscura con la tinta fija del perfil.
- [ ] Criterio de diseño del panel aplicado; el estado "sin calibrar" se muestra desde el ticket 15.
- [ ] El documento original no se modifica y los cambios quedan en un solo estado de historial.
