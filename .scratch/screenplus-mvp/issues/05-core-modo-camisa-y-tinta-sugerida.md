# 05: Modo de camisa por L*, tinta sugerida y contraste

**What to build:** Clasificación pura de la prenda por luminosidad L* con umbrales editables y override manual, sugerencia de tinta del mismo tono con menor L* en Lab y cálculo del contraste con aviso.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] RED observado para los umbrales y para la sugerencia antes de implementar.
- [ ] L* ≥ 70 clara, 30 ≤ L* < 70 oscura, L* < 30 negra; umbrales editables y override manual.
- [ ] En descarga, la clasificación usa el Color residual, no el color de la prenda.
- [ ] La tinta sugerida conserva tono y reduce L*; el valor y el umbral de contraste quedan marcados como sin validar.
- [ ] Aviso observable cuando el contraste de L* es insuficiente.
