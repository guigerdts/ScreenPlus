# 04: Semitono AM en un canal con rampa de prueba

**What to build:** Generación pura de un canal de semitono AM con LPI, forma de punto y ángulo configurables, validada contra una rampa de prueba observable.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] RED observado para la rampa antes de implementar.
- [ ] La rampa produce coberturas crecientes y monótonas; el patrón es verificable sin Photoshop.
- [ ] Ángulos C15, M75, Y0, K45 y offset de malla de 22,5° son configurables y observables en la salida.
- [ ] Punto mínimo conservador por encima del nominal, editable, con estado "sin calibrar" cuando no hay medición.
- [ ] Test de regresión para el canal CMYK existente: el límite de tinta no cambia.
