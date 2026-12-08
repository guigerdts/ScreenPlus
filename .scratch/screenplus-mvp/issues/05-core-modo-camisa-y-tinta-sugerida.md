# 05: Modo de camisa por L*, tinta sugerida y contraste

**What to build:** Conversión pura de sRGB a Lab D65, clasificación del **Modo de camisa** por luminosidad L* con umbrales editables, sugerencia de tinta con el mismo tono y menor L* con reducción de croma hasta entrar en gamut sRGB, y cálculo del **Contraste de luminosidad** con aviso editable. En descarga se usa el **Color residual**, nunca la prenda.

**Blocked by:** 03

**Status:** done — commit `3db8b2b`, 7 pruebas Vitest en verde.

- [x] RED observado antes de la implementación y GREEN tras ella, con refactor posterior.
- [x] `srgbToLabD65` validado contra blanco, negro, rojo y violeta de referencia W3C CSS Color 4.
- [x] `modoDeCamisaPorLStar` con L* ≥ 70 clara, 30 ≤ L* < 70 oscura, L* < 30 negra y umbrales editables; el override manual queda en la UI.
- [x] `tintaSugerida` conserva tono, baja L* y reduce croma hasta quedar en gamut sRGB.
- [x] `contrasteLuminosidad` reporta `deltaLStar` y aviso bajo umbral editable.
- [x] Descarga calculada desde el Color residual: la prueba usa residual claro y prenda negra para demostrarlo.
- [x] `core` sin importaciones de `ps` ni `ui`; ADR 0011 registra el uso de Lab D65 directo.

**Supuesto pendiente:** umbrales 70/30, descenso de L*, umbral de contraste, tolerancia Lab y linealidad de la búsqueda de croma. Validar con pruebas reales antes de subirlos a defaults de producto.
