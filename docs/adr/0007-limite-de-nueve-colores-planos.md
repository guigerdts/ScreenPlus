# Límite de nueve colores planos como decisión de producto

La técnica **Spot** admite como máximo nueve **Colores planos**, con paleta manual o extraída en Lab. No es una restricción de prensa: es un límite de producto elegido por el autor para mantener manejables el número de películas y la interfaz, por lo que vive como constante configurable en un único lugar y queda revisable en el futuro.

Considered Options: paleta sin límite (descartado: crece el número de salidas y la complejidad de la interfaz), límite derivado de la prensa (descartado: la prensa no impone ese número).

Consequences: cada color plano conserva perfil de tinta, ángulo y LPI propios, sólido por defecto con semitono opcional; se avisa si dos películas con trama que se sobreimprimen tienen ángulos demasiado cercanos; el total de películas se calcula por técnica y se muestra siempre con desglose —CMYK: 4 + base blanca + blanco de luces si aplican; Spot: planas + base blanca si aplica; DTF: color + blanca—. El límite de nueve cuenta solo las planas de Spot; la **Base blanca** queda fuera del conteo y se muestra aparte en el desglose. Las estaciones de prensa son opcionales, se declaran por el usuario y no tienen valor por defecto.
