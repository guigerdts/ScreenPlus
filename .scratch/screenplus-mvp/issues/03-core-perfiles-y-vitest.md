# 03: Core de perfiles y arranque de Vitest

**What to build:** Infraestructura de tests y las entidades puras de Perfil de malla, Perfil de tinta y Perfil de prenda, con conversión de mallas 33T, 36T y 43T desde hilos por centímetro a LPI y límites por tinta.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] RED observado antes de la implementación de cada regla.
- [ ] 33T, 36T y 43T convierten a ~84, ~91 y ~109 hilos por pulgada; LPI por defecto 18, 20 y 24 según la regla acordada.
- [ ] El perfil de tinta define opacidad, base blanca, camisas permitidas, LPI máximo por malla y punto mínimo.
- [ ] Reactiva sin descarga bloquea camisas oscuras; el aviso es observable.
- [ ] Aviso cuando el punto requerido queda por debajo del punto mínimo retenible.
- [ ] Sin dependencias de Photoshop en `core`.
- [ ] La regla `/4.5` queda marcada como SUPUESTO en el código y en el informe; la conversión usa 2,54 calculado, nunca una tabla fija.
