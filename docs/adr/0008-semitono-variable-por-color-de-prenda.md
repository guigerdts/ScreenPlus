# Semitono variable por color de prenda

El semitono variable trata la prenda como tono claro —0 % de cobertura— y convierte los tonos del diseño en cobertura de punto entre la prenda y una tinta variable: elegida por el usuario o sugerida automáticamente con el mismo tono y menor L* en Lab. Elegimos este modelo porque **Monotono** debe funcionar sobre cualquier color de prenda, no solo blanca o negra; una tinta fija no representaría, por ejemplo, tonos café sobre una prenda café. La vista previa es sustractiva: la tinta se compone sobre el color de la prenda.

Considered Options: tinta fija blanca o negra según luminosidad (descartado: falla en colores intermedios), sugerencia por distancia RGB (descartado: no respeta luminosidad perceptual).

Consequences: se avisa cuando el contraste de L* entre tinta y prenda es insuficiente; la tinta sugerida y el umbral de contraste son editables y están sin validar, sujetos a pruebas reales. La variante anterior de semitono por rango tonal se llama ahora **Semitono híbrido por rango tonal** y pasa a fase 2.
