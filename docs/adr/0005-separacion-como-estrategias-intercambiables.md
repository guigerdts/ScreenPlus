# Separación como estrategias intercambiables

Las técnicas de separación —**Monotono**, **CMYK**, **Spot** y **DTF**— y los módulos transversales —base blanca, blanco de luces, semitono variable y descarga— se implementan como estrategias que cumplen un mismo contrato en `core`, sin dependencias de Photoshop. Elegimos esta forma porque las técnicas son independientes entre sí y los módulos se activan según la técnica y el color de prenda; un contrato único permite componerlos, probarlos por separado e incorporar las técnicas de fase 2 sin reescribir el flujo.

Considered Options: un pipeline fijo por técnica (descartado: duplica separación y calibración), modos combinados entre técnicas (descartado: introduce estados que el dominio no tiene), una función única con banderas de modo (descartado: combinatoria difícil de testear).

Consequences: las técnicas no se mezclan entre sí; los módulos transversales se aplican donde corresponden, y cada estrategia expone el mismo contrato de entrada y salida. El MVP cubre las cuatro técnicas, los cuatro módulos, semitono AM y extracción de paleta; el semitono híbrido por rango tonal, FM, difusión de error, Bayer, sobreimpresión/solapamiento y escaneo de la carta quedan para fase 2.
