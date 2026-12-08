# Punto redondo AM por coordenadas absolutas

El semitono AM de un canal se calcula con una función pura de `(xPx, yPx, tono, {lpi, angleDeg, dpi})` que devuelve 1 bit. Usa coordenadas absolutas de la imagen y un punto redondo inscrito en la celda, con radio derivado del tono para que el área de tinta crezca linealmente con él; la conversión a Bitmap o la compensación de ganancia no viven aquí.

Elegimos esta forma porque el resultado por teselas debe ser idéntico al de la imagen completa y porque la compensación pertenece a la carta de calibración (ticket 15), no al generador de puntos. La alternativa de coordenadas locales por tesela rompe la continuidad de la trama; un punto cuadrado o una trama FM cambian el resultado y son estrategias distintas.

Consequences: la función no tiene estado global y se puede testear con rampas, ángulos y comparación tesela/imagen completa; el radio de punto y la tolerancia de cobertura siguen siendo SUPUESTO hasta validar con mallas reales.
