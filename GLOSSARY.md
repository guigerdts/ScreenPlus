# ScreenPlus — Glosario

Lenguaje del dominio de la serigrafía y el DTF textil que ScreenPlus automatiza: mallas, tintas, prendas, semitonos y salidas. Estos términos son canónicos en documentación, tickets y código del proyecto.

## Malla y tinta

**Perfil de malla**:
Malla física identificada por su número T y su equivalente en hilos por pulgada (33T ≈ 84, 36T ≈ 91, 43T ≈ 109).
_Avoid_: pantalla, mesh, trama.

**Perfil de tinta**:
Conjunto de propiedades de una tinta —opacidad, base blanca, camisas permitidas, LPI máximo por **Perfil de malla** y punto mínimo— que gobierna la separación.
_Avoid_: tinta, formulación, configuración de impresión.

**Plastisol**:
**Perfil de tinta** opaco que requiere **Base blanca** sobre prenda oscura.
_Avoid_: tinta plástica, PVC.

**Pigmento**:
**Perfil de tinta** de base acuosa que requiere **Base blanca** sobre prenda oscura.
_Avoid_: acuosa, base agua, water-based.

**Reactiva**:
**Perfil de tinta** que actúa sobre el tinte de la prenda; sin **Descarga** bloquea las camisas oscuras con aviso.
_Avoid_: tinta química, reactivo.

## Trama y calibración

**Semitono AM**:
Trama de amplitud modulada: tamaño de punto variable a frecuencia fija de **LPI**.
_Avoid_: FM, estocástico, trama digital.

**LPI**:
Líneas por pulgada de la trama **Semitono AM**; se deriva de la malla y se limita según la tinta.
_Avoid_: ppp, dpi, frecuencia de trama.

**Punto mínimo retenible**:
Menor punto que un **Perfil de malla** puede retener con un **Perfil de tinta** dado; por debajo se emite aviso.
_Avoid_: punto mínimo, resolución de malla.

**Offset de malla**:
Desplazamiento aplicado a los ángulos de trama para evitar moiré con la malla; 22,5° por defecto en el **Perfil de malla**, con override por trabajo.
_Avoid_: desfase, rotación de ángulo.

**Límite de tinta**:
Cobertura máxima permitida de CMYK en la técnica **CMYK**.
_Avoid_: TAC, cobertura total.

**Ganancia de punto**:
Crecimiento del punto impreso respecto al punto de la **Película**, medido con la **Carta de calibración**.
_Avoid_: dot gain, engordamiento.

**Carta de calibración**:
Documento de prueba generado por malla, tinta y descarga, en canal K, con pasos de 1, 2, 3, 5, 10…90, 95 y 98 % más marcas de registro, para medir la **Ganancia de punto**.
_Avoid_: test de impresión, muestra, chart.

**Curva de compensación**:
Transformación obtenida de la **Carta de calibración** que corrige la **Ganancia de punto**; sin mediciones usa valores conservadores y guía al usuario para calibrar.
_Avoid_: curva de tono, gamma, curva predeterminada.

## Prenda y descarga

**Modo de camisa**:
Clasificación de la prenda —clara, oscura, negra o descarga— derivada de la luminosidad L* y corregible manualmente.
_Avoid_: color de prenda, tipo de camisa.

**Color residual**:
Color al que queda la prenda tras la **Descarga**; gobierna la vista previa y el **Modo de camisa**.
_Avoid_: color original, color de la prenda.

**Descarga**:
Proceso que elimina el tinte de una prenda oscura dejando un **Color residual**; usa el perfil **Reactiva**, no lleva **Base blanca** y solo aplica a algodón con tinte descargable.
_Avoid_: blanqueo, decoloración.

**Base blanca**:
Capa blanca impresa bajo el color en prenda oscura con **Plastisol** o **Pigmento**; choke de 0,3 mm editable y **Knockout** bajo el color.
_Avoid_: underbase, imprimación, base.

**Choke**:
Reducción de la **Base blanca** respecto al arte, expresada en milímetros; 0,3 por defecto y editable.
_Avoid_: contracción, spread.

**Knockout**:
Recorte de la **Base blanca** donde se imprime el color.
_Avoid_: recorte, máscara interna.

**Blanco de luces**:
**Película** blanca opcional, sólida o en semitono, para luces y mezclas con la prenda.
_Avoid_: blanco de realce, white highlight.

## Salidas

**Técnica de separación**:
Forma de producir **Películas** a partir de la imagen: **Monotono**, **CMYK**, **Spot** o **DTF**; las técnicas son independientes entre sí.
_Avoid_: modo de impresión, flujo de salida.

**Monotono**:
**Técnica de separación** de una película; con **Semitono variable** la tinta se elige o se sugiere a partir de la prenda, sobre cualquier color de prenda.
_Avoid_: un color, grabado, duotono.

**CMYK**:
**Técnica de separación** de cuatro películas —cian, magenta, amarillo y negro— con ángulos propios y **Offset de malla**; usa **Límite de tinta**, sin perfil ICC ni GCR en el MVP.
_Avoid_: modo simple, CMYK nativo, proceso de cuatro colores.

**Spot**:
**Técnica de separación** de hasta nueve **Colores planos**, con paleta manual o extraída en Lab.
_Avoid_: modo spot, color directo.

**DTF**:
**Técnica de separación** que produce color más **Capa blanca (DTF)**.
_Avoid_: impresión directa sobre film, transfer.

**Película**:
Salida positiva de un canal para exponer la malla; opaco equivale a tinta.
_Avoid_: film, negativo.

**Capa blanca (DTF)**:
Máscara de opacidad que define dónde se deposita la tinta blanca en DTF; admite variantes sólida, semitono blanco y degradado, con choke opcional y umbral de opacidad ajustable.
_Avoid_: underbase DTF, alpha, blanco.

**PPP de película**:
Resolución de la salida para exponer o imprimir, 300 dpi por defecto y editable.
_Avoid_: DPI de impresora, resolución de exportación.

**PPP de origen**:
Resolución mínima exigible a la imagen fuente: dos veces el **LPI** en serigrafía (mínimo absoluto 1,5 veces) y 300 en DTF.
_Avoid_: PPP de película, resolución nominal.

**PPP efectivo**:
Resolución real de la imagen fuente en píxeles por pulgada al tamaño físico de impresión; se compara contra el objetivo del proceso antes de exportar.
_Avoid_: resolución, DPI nominal.

## Color plano y estrategias

**Paleta spot**:
Conjunto de hasta nueve **Colores planos** en la técnica **Spot**; el límite es de producto, no cuenta la **Base blanca** —que se muestra aparte en el desglose— y se revisará en el futuro.
_Avoid_: paleta de tintas, separación plana.

**Color plano**:
Tinta separada que se imprime en su propia película, con **Perfil de tinta**, ángulo y **LPI** propios; sólida por defecto, con semitono opcional.
_Avoid_: spot, Pantone, color directo.

**Lab D65**:
Espacio Lab calculado desde sRGB contra el blanco D65; la interfaz etiqueta así sus valores para distinguirlos del Lab D50 que expone Photoshop.
_Avoid_: Lab de Photoshop, Lab sin etiqueta, Lab D50.

**Extracción de paleta en Lab**:
Selección automática de **Colores planos** en espacio Lab, con fusión de colores cercanos hasta el límite del modelo; opera solo en la técnica **Spot**.
_Avoid_: cuantización de color, paleta RGB.

**Semitono variable**:
**Semitono** que adapta su tinta al color de la prenda: la prenda actúa como tono claro —0 % de cobertura— y los tonos del diseño se convierten en cobertura de punto entre la prenda y la tinta, elegida por el usuario o sugerida con el mismo tono y menor L* en Lab.
_Avoid_: semitono adaptable, trama adaptativa, tinta fija.

**Previsualización sustractiva**:
Vista previa que compone la tinta del **Semitono variable** sobre el color de la prenda.
_Avoid_: vista previa aditiva, composición por capas.

**Contraste de luminosidad**:
Diferencia de L* en **Lab D65** entre la tinta del **Semitono variable** y la prenda; por debajo del umbral editable se emite aviso.
_Avoid_: contraste, delta L.

**Semitono híbrido por rango tonal**:
**Semitono** con LPI, forma de punto y ángulo configurables por **Película** y por rango tonal —luces, medios y sombras—, con AM, FM o híbrido y transición suave entre zonas.
_Avoid_: semitono variable, trama adaptativa.

**Estación de prensa**:
Posición necesaria en la prensa para imprimir una **Película**; se declara opcionalmente y no tiene valor por defecto.
_Avoid_: estación, puesto de impresión.

**Proceso simulado**:
Separación que representa una imagen de tono continuo mediante **Colores planos**.
_Avoid_: CMYK simulado, simulated process.

**Separación indexada**:
Separación que asigna cada píxel a un color de una paleta finita de **Colores planos**.
_Avoid_: posterización, cuantización.

## Tramas adicionales

**Semitono FM**:
Trama estocástica de punto de tamaño fijo y frecuencia variable.
_Avoid_: estocástico, trama digital.

**Tramado híbrido**:
Combinación de **Semitono AM** y **Semitono FM** para mallas gruesas y reducción de moiré.
_Avoid_: trama mixta, híbrido.

**Difusión de error**:
Tramado sin ángulos que reparte el error de cuantización entre píxeles vecinos.
_Avoid_: dithering, tramado estocástico.

**Tramado ordenado**:
Tramado sin ángulos basado en una matriz umbral periódica.
_Avoid_: Bayer, dither ordenado.

## Tono y entrecruce

**Duotono**:
Separación de dos tintas con curvas por color.
_Avoid_: dos colores, bicromo.

**Tritono**:
Separación de tres tintas con curvas por color.
_Avoid_: tres colores, tricromo.

**Sobreimpresión**:
Impresión de una tinta sobre otra sin recortar la tinta inferior.
_Avoid_: overprint.

**Solapamiento**:
Ajuste local del contorno entre **Colores planos** vecinos para compensar desregistro.
_Avoid_: trapping, trapeo.
