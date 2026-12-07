# Semitono gobernado por calibración, no por constantes

La ganancia de punto no tiene valores fijos: se mide con una carta generada por malla, tinta y descarga, y esa medición alimenta la curva de compensación. Elegimos esto porque la misma malla produce puntos distintos según tinta y prenda; los valores de partida (LPI ≈ malla / 4,5, ángulos C15/M75/Y0/K45 con offset de malla de 22,5°) son defaults, no verdad.

Considered Options: tabla de ganancia predefinida por malla (descartado: ignora tinta y descarga), ajuste manual del usuario sin carta (descartado: no reproducible entre trabajos).

Consequences: el MVP incluye carta de calibración, aviso de punto mínimo retenible y diagnóstico de PPP efectivo; sin mediciones se usa una curva neutra editable, LPI en el extremo bajo del rango de la malla, punto mínimo conservador mayor que el nominal y aviso persistente "sin calibrar"; la compensación depende de datos medidos antes de exponer.
