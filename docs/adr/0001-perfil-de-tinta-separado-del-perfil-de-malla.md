# Perfil de tinta separado del perfil de malla

Los perfiles de tinta (plastisol, pigmento, reactiva) y de malla (33T, 36T, 43T) se modelan como entidades distintas: la malla describe el tamiz físico y la tinta describe opacidad, base blanca, camisas permitidas, LPI máximo por malla y punto mínimo. Elegimos separarlos porque un mismo trabajo combina cualquier malla con cualquier tinta, y cada una cambia reglas distintas; agruparlos obligaría a duplicar perfiles por combinación o a mezclar conceptos que evolucionan de forma independiente.

Considered Options: un perfil único por combinación malla-tinta (descartado: combinatoria y reglas mezcladas), un solo perfil de malla con parámetros de tinta (descartado: la reactiva y la descarga no encajan).

Consequences: el semitono y los avisos consultan ambas entidades; las restricciones de descarga y camisas permitidas viven en la tinta, no en la malla.
