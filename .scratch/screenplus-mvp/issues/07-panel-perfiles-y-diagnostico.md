# 07: Panel de perfiles y diagnóstico de PPP

**What to build:** Panel UXP utilizable donde el operador elige Perfil de malla, Perfil de tinta y modo de camisa, ve el PPP efectivo y el desglose de películas antes de exportar.

**Blocked by:** 05, 06

**Status:** ready-for-agent

- [ ] Criterio de diseño del panel aplicado (modo Operate, una familia tipográfica, escala fija, vocabulario de estados completo, transiciones 150–250 ms que comunican estado, sin modales como primera opción).
- [ ] Cada control usa términos del glosario y muestra su unidad explícita (`lpi`, `dpi`, `mm`).
- [ ] Estados vacío, carga, deshabilitado, error y aviso están definidos y visibles.
- [ ] El diagnóstico muestra el peor PPP por canal y el total de películas desglosado.
- [ ] El panel no modifica el documento original.
