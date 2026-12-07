# Núcleo puro con adaptadores de salida por proceso

La separación, el semitono y la calibración viven en `core` sin dependencias de Photoshop; serigrafía y DTF son adaptadores que consumen el mismo resultado. Elegimos esta frontera porque ambas ramas comparten la matemática pero difieren en salida (películas positivas frente a PNG con capa blanca), y porque el núcleo debe poder probarse sin Photoshop.

Considered Options: un adaptador por proceso con su propia separación (descartado: duplicación de la misma lógica), núcleo que llame directamente a `batchPlay` (descartado: acopla la lógica a la API de Photoshop y la vuelve no testeable).

Consequences: conversión CMYK nativa, exportación y procesado por teselas quedan en los adaptadores; el núcleo se cubre con tests puros y la salida se valida por adaptador.
