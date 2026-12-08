# 06: Adaptador de Photoshop — copia del documento y diagnóstico de PPP

**What to build:** Copia del documento sin tocar el original, diagnóstico de PPP efectivo por canal y cálculo del total de películas por técnica con desglose. Absorbe la rodaja 08c en lo que toca a avisos: punto por debajo de lo retenible y PPP efectivo bajo se muestran en el panel para Monotono y las demás técnicas.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Toda mutación ocurre dentro de `executeAsModal` con un solo estado de historial.
- [ ] El documento original queda sin cambios; evidencia de hash o comparación antes y después.
- [ ] PPP de origen: 2 × LPI por canal con mínimo absoluto 1,5 ×; DTF = 300; peor caso mostrado.
- [ ] Total de películas por técnica con desglose: CMYK 4 + base blanca + blanco de luces; Spot planas + base blanca; DTF color + blanca.
- [ ] Estaciones de prensa opcionales, declaradas por el usuario y sin valor por defecto.
