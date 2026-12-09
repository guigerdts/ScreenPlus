# Propuestas no ejecutadas: codificador de respaldo y CMYK desde RGB

Este documento **no modifica** el ticket 16, el ADR 0009, ningún otro ADR ni los botones CMYK experimentales del Spike B. Solo registra opciones para decisión del usuario.

## 1. Codificador propio como respaldo

Hecho: la receta nativa A2 produce PNG 1-bit a 300 dpi también a escala real (4725×5906), con IHDR depth=1/colorType=0 y pHYs 11811 px/m. [VERIFICADO: evidencia del usuario en el ticket 01]

Propuesta condicionada: si la fidelidad queda verificada con la base64 real y el script `scripts/verificar-fidelidad.js`, el codificador propio del ticket 16 pasaría a ser **respaldo** y la vía nativa A2 el camino principal; el ADR 0009 se actualizaría para reflejar ese cambio de rol, sin reescribir el historial. [SUPUESTO: decisión pendiente]

Impacto en 08a: si la vía nativa se acepta, la dependencia «01 o 16» podría reducirse a 01. No se aplica aquí. [SUPUESTO]

## 2. Separación CMYK calculada en `core` desde RGB

El Spike B no pudo medir CMYK: Photoshop se cerró en intentos anteriores y no hay evidencia nueva. [VERIFICADO: tickets]

Opción a evaluar, sin decidir: leer RGB con `getPixels` desde el documento original (sin abrir un documento CMYK) y calcular la separación en `core` como lógica pura y testeable. [SUPUESTO: no implementado]

Tradeoffs:

- **Precisión ICC**: `getPixels` entrega muestras en el espacio solicitado; una conversión CMYK calculada a mano no equivale necesariamente a Photoshop con el perfil de destino. [SUPUESTO]
- **GCR/UCR**: ADR 0004 deja GCR e ICC para fase 2; elegir un algoritmo ahora sería una decisión de producto no autorizada. [VERIFICADO: ADR 0004]
- **Límite de tinta**: el modo simple exige límite de tinta; cualquier generación CMYK debe respetarlo y ser verificable con tests. [VERIFICADO: spec y ADRs]
- **Ventaja**: evita abrir documentos CMYK en Photoshop y mantiene ADR 0003 (core sin dependencias). [VERIFICADO: ADR 0003]

No se tocaron los botones CMYK experimentales ni se cambiaron ADRs.
