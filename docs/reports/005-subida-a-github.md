# Informe 005 — Subida a GitHub

## Resumen

Se verificó el estado local, se auditó todo el historial en busca de secretos, se configuró el remoto `origin`, se renombró la rama a `main`, se comprobó la sesión de `gh`, se subió el proyecto sin force-push y se publicó una nota para descargar el ZIP y probar los plugins en PC. El remoto quedó sincronizado con el último commit local.

## Archivos y commits

- `54486aa1bc57a3a7bff9dfc86f76e6439fbb1383` — primer push, `main` creado en el remoto.
- `945c181246a4aacea20a84c75d0347ef381aa01c` — `docs: add PC ZIP testing note`, segundo push.
- `docs/PRUEBAS-EN-PC.md` — nota de descarga ZIP y carga de plugins.
- `docs/reports/005-subida-a-github.md` — este informe.

No se subió `.atl/`: sigue sin versionar. No se crearon README ni LICENSE en el remoto.

## Decisiones y razón

- **Renombrar `master` → `main`** con `git branch -m`: la rama pedida es `main`; no reescribe historial.
- **Añadir `origin` con la URL exacta** https://github.com/guigerdts/ScreenPlus.git: destino autorizado por el usuario.
- **Autenticación solo con `gh auth status`**: sesión existente de la cuenta `guigerdts`; no se pidió, guardó ni incrustó ningún token.
- **Sin force-push**: el remoto estaba vacío, así que no hubo que integrar commits ajenos.
- **Auditoría de secretos sobre todo el historial**, no solo el árbol actual: las coincidencias encontradas son la frase «token de archivo UXP» en documentación, no credenciales.
- **Nota de PC separada**: el usuario descargará un ZIP, no clonará el repo; por eso se explica Code → Download ZIP y se remite a la guía UDT.

## Fuentes

### VERIFICADO

- Estado local y commits: salida de `git status --short --branch` y `git log --oneline --decorate -10`.
- Auditoría: comandos y salida reproducidos en la sección de pruebas.
- `.gitignore` contiene `node_modules/` y `.codegraph/`; `git ls-files .atl` devolvió 0 archivos.
- Remoto y autenticación: salida de `git remote -v`, `gh auth status` y `git ls-remote origin`.
- Push y verificación: salida de `git push -u origin main`, segundo `git push origin main` y `git rev-parse main`.
- Guía de carga y APIs UXP: documentación oficial de Adobe citada en `docs/spikes/GUIA-CARGA.md`.

### SUPUESTO

- Que la interfaz de GitHub sigue mostrando **Code → Download ZIP**; puede cambiar de etiqueta.
- Que Photoshop 2025 es el entorno de prueba del usuario; el manifiesto solo exige PS 23.3.0+.

## Pruebas con salida completa

- `git status --short --branch` → `## master` y `?? .atl/`.
- `git log --oneline --decorate -10` → de `54486aa docs: record ticket 05...` a `211d242 docs: record final GGA result...`.
- `cat .gitignore` → `node_modules/`, `.codegraph/`.
- `git ls-files .atl | wc -l` → `0`.

Auditoría de secretos, comando exacto:

```
git log --all --format='%H %an <%ae>' -p | grep -n -i -E 'api[_-]?key|secret|token|password|passwd|BEGIN (RSA|OPENSSH|PRIVATE)|ghp_|gho_|github_pat_|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|https?://[^/@:[:space:]]+:[^/@[:space:]]+@'
git rev-list --all --objects | grep -i -E '\.env|credential|secret|token|id_rsa|\.pem$|\.key$'
find . -name '.env*' -not -path './node_modules/*' -not -path './.git/*'
```

Salida completa:

```
--- contenido de TODO el historial ---
921:-- `document.saveAs` admite PNG y requiere un token de archivo UXP obtenido con almacenamiento; los ejemplos oficiales muestran `psd`, `jpg` y `psb`. [VERIFICADO: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/classes/document.md]
930:+- `app.open(entry)` reabre un archivo desde un File token UXP. [VERIFICADO: https://developer.adobe.com/photoshop/uxp/2022/ps-reference/classes/photoshop]
3979:+- `fs.writeFile` escribe datos en UXP y `storage.localFileSystem` entrega tokens de archivo: https://github.com/adobedocs/uxp/blob/main/src/pages/uxp-api/reference-js/Modules/fs/fs.md y https://github.com/adobedocs/uxp/blob/main/src/pages/uxp-api/reference-js/Modules/uxp/Persistent%20File%20Storage/storage.md
3980:+- `document.saveAs` admite PNG con token UXP; `BitsPerChannelType.ONE` existe: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/classes/document.md y https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/modules/constants.md
4187:+- `document.saveAs` admite PNG y requiere un token de archivo UXP obtenido con almacenamiento; los ejemplos oficiales muestran `psd`, `jpg` y `psb`. [VERIFICADO: https://github.com/adobedocs/uxp-photoshop/blob/main/src/pages/ps-reference/classes/document.md]
--- rutas sensibles en TODO el historial ---
SIN COINCIDENCIAS
--- .env en arbol ---
```

- `git remote -v` antes → vacío; después → `origin https://github.com/guigerdts/ScreenPlus.git` (fetch y push).
- `gh auth status` → `✓ Logged in to github.com account guigerdts`, protocolo `https`, token `gho_****` con scopes `gist`, `read:org`, `repo`, `workflow`.
- `git ls-remote origin` antes del push → sin salida (remoto vacío).
- `git push -u origin main` → `* [new branch] main -> main`, `branch 'main' set up to track 'origin/main'`.
- Verificación tras el primer push → local y remoto `54486aa1bc57a3a7bff9dfc86f76e6439fbb1383`.
- `git push origin main` tras la nota → `54486aa..945c181 main -> main`.
- Verificación final → local y remoto `945c181246a4aacea20a84c75d0347ef381aa01c`.
- `git ls-tree -r --name-only origin/main | grep -i 'licen\|readme'` → `sin LICENSE ni README en el remoto`.
- `git status --short --branch` final → `## main...origin/main`, `?? .atl/`.

## GGA real

El commit de la nota (`945c181`) pasó por el hook GGA real: el hook se ejecutó con proveedor `opencode` y reglas `AGENTS.md`, y terminó con `⚠️ No matching files staged for commit` porque el único archivo era Markdown. No hubo revisión de contenido, pero sí ejecución del hook; los commits de código anteriores ya habían pasado por GGA en entregas previas. No se usó `--no-verify` ni se reescribió historial.

## Riesgos y bloqueos

- Repo público: la auditoría no encontró secretos, pero las coincidencias de «token de archivo UXP» son documentation y podrían volver a activar escáneres automáticos.
- `.atl/` queda fuera del ZIP de GitHub; contiene el registro de skills local, no es necesario para los plugins.
- No hay README ni LICENSE en el remoto; el usuario pidió confirmarlo, no agregarlos.
- Los spikes siguen pendientes de ejecución manual; subirlos no los marca resueltos.

## Registro en Engram

Entradas creadas como evidencia:

- `Auditoría de secretos antes de publicar`
- `ScreenPlus publicado en GitHub`
- `Informe 005 de subida registrado`

## Qué debe hacer el usuario

1. Descargar el ZIP desde **Code → Download ZIP** en https://github.com/guigerdts/ScreenPlus.
2. Seguir `docs/PRUEBAS-EN-PC.md` y `docs/spikes/GUIA-CARGA.md` para cargar los dos plugins en UXP Developer Tool.
3. Pegar la evidencia de los paneles en los tickets 01 y 02; solo entonces se decide si los spikes pasan.
