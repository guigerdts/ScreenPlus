# PPP de película separado del PPP de origen

Se modelan dos resoluciones distintas: el **PPP de película** es la resolución de salida (300 dpi por defecto, editable) y el **PPP de origen** es el requisito de la imagen fuente (dos veces el LPI en serigrafía, con mínimo absoluto de 1,5 veces; 300 en DTF). Elegimos separarlos porque responden a fallos distintos: la película ajusta al dispositivo de exposición o impresión, mientras que el origen decide si existe información suficiente; un único valor haría creer que subir la resolución de salida repara una imagen pobre.

Considered Options: un único PPP para entrada y salida (descartado: confunde calidad de fuente con resolución de dispositivo), derivar el PPP de origen solo del LPI sin mínimo absoluto (descartado: LPI bajos dejarían pasar imágenes insuficientes).

Consequences: el diagnóstico compara el PPP efectivo contra el objetivo del proceso y avisa cuando no alcanza; el upscaling IA queda fuera del MVP.
