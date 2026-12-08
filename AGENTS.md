# ScreenPlus
Panel UXP para Photoshop: separaciones de serigrafía y DTF.

## Stack
- Photoshop UXP (manifest v5), JavaScript ES modules, sin frameworks pesados
- Control de Photoshop vía `batchPlay`; píxeles vía `imaging` API
- Tests con Vitest sobre el núcleo puro

## Arquitectura
- `src/core/`  lógica pura, sin APIs de Photoshop (halftone, ángulos, choke, ppp). 100% testeable
- `src/ps/`    adaptadores a Photoshop (batchPlay, imaging, canales)
- `src/ui/`    panel
- Regla: `core` nunca importa `ps` ni `ui`

## Reglas de código
- Las sondas descartables en `spikes/**` pueden usar CommonJS y lógica de diagnóstico sin test; no se promueven a `src/` y no modifican las reglas de `src/`.
- Todo cálculo de semitono/ppp/choke vive en `core` y tiene test
- Operaciones sobre pixeles: siempre en lotes, nunca píxel a píxel con batchPlay
- Toda acción en Photoshop dentro de `executeAsModal` y con un solo history state
- Sin red ni binarios nativos; el upscaling IA es un servicio opcional y aislado
- Nunca modificar el documento original: trabajar en copia o capas nuevas
- Unidades explícitas en nombres: `lpi`, `dpi`, `mm`, `px`

## Dominio
Ver GLOSSARY.md. Usar esos términos en código, commits y tickets.

## Commits
Convencionales (feat/fix/test/refactor). Un commit = un comportamiento.
