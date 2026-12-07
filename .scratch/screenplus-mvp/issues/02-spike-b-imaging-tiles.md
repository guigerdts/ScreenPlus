# 02: Spike B — rendimiento de imaging por teselas

**What to build:** Evidencia manual del tamaño de tesela viable para `imaging.getPixels`/`putPixels` en archivos grandes, siguiendo `docs/spikes/B-imaging-tiles.md`.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent (ejecución manual del usuario)

- [ ] Protocolo ejecutado con 256, 512 y 1024 px de tesela sobre el mismo documento.
- [ ] Tabla de tiempos y memoria por tamaño registrada.
- [ ] Hash de píxeles idéntico antes y después; sin costuras visibles.
- [ ] Historial agrupado en un solo estado comprobado.
- [ ] Decisión sobre tesela por defecto documentada con evidencia; si no hay evidencia, el ticket sigue pendiente.
