# 14: M3 Semitono variable por color de prenda

**What to build:** Flujo vertical del semitono variable: prenda como tono claro 0 %, tinta elegida o sugerida en Lab, tonos del diseño convertidos en cobertura de punto, previsualización sustractiva y aviso de contraste. Absorbe la rodaja 08b: integra la vista previa sustractiva y la tinta variable en Monotono sobre el corte mínimo 08a.

**Blocked by:** 05, 08a

**Status:** ready-for-agent

- [ ] RED observado para la conversión tonos → cobertura antes de implementar.
- [ ] Aplica a Monotono sobre cualquier color de prenda, no solo blanca o negra, reutilizando la exportación del ticket 08a.
- [ ] Tinta sugerida con mismo tono y menor L*; editable y marcada como sin validar.
- [ ] Aviso de contraste L* insuficiente con umbral editable y sin validar.
- [ ] La variante por rango tonal queda explícitamente fuera: se llama Semitono híbrido por rango tonal y es fase 2.
- [ ] Criterio de diseño del panel aplicado a la vista previa y al control de tinta.
