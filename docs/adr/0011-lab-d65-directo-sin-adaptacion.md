# Lab D65 directo sin adaptación cromática

La conversión de sRGB a Lab usa la matriz sRGB→XYZ de W3C CSS Color 4 y calcula Lab contra el blanco D65, sin adaptar a D50. Elegimos esta forma porque el flujo trabaja con perfiles de tinta y prenda definidos sobre sRGB/D65 y porque introducir Bradford cambiaría todos los valores L* y a*/b* sin beneficio para la clasificación por luminosidad. CSS Color 4 usa D50 para `lab()`, pero esa es una decisión de ese sistema, no una obligación del dominio.

Considered Options: adaptar D65→D50 con Bradford y usar Lab D50 (descartado: cambia la referencia y añade una transformación innecesaria), usar OKLab (descartado: otra escala perceptual con distinto comportamiento de croma y más riesgo para la sugerencia de tinta).

Consequences: los valores L* de umbrales y contraste son comparables dentro del plugin pero no son intercambiables con `lab()` de CSS; la reducción de croma para volver al gamut sRGB conserva tono y L*, siguiendo el principio de croma decreciente de CSS Color 4 §14.1.3. Los umbrales y el descenso de L* siguen siendo SUPUESTO.

Nota de interfaz (VERIFICADO): la UI debe leer muestras sRGB y convertirlas con `srgbToLabD65`, etiquetando el resultado como **Lab D65**. La documentación oficial de Photoshop indica que sus datos Lab usan el perfil «Lab D50» (https://developer.adobe.com/photoshop/uxp/2022/ps-reference/media/imaging). Consecuencia: los L* del plugin no se mezclan con Lab leído desde Photoshop; esta nota no cambia la decisión de usar D65 directo.
