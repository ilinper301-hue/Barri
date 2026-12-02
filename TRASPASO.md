# TRASPASO · Guía técnica de Barri (v1.33.0, 2 dic 2026)

Resumen para quien continúe el proyecto (persona o IA). El detalle completo está en `CONTEXT.md`
(decisiones por versión), `CODEMAP.md` (índice de funciones con líneas) y `ECOSISTEMA.md` (contrato
con las otras apps).

## 1. Qué es
PWA educativa en español para niños de 6 a 12 años: resolver problemas con el **modelo de barras de
Singapur** en 4 pasos (Leer → Dibujar → Calcular → Comprobar). 7 mundos × 4 niveles, 354 problemas.
Modo alumno, Modo Docente, Zona del tutor con PIN, varios alumnos por dispositivo, fichas
imprimibles, proyector, cuenta docente opcional con Google + Firebase.

**Stack:** HTML + CSS + JavaScript *vanilla* (sin frameworks, sin módulos, sin npm en la app).
Un único `index.html` compilado + `sw.js` + `manifest.webmanifest` + iconos + `fonts/`.
Python solo para compilar; Node + Playwright solo para las pruebas.

## 2. Arquitectura
```
src/index.template.html   plantilla con {{CSS}} {{DATA_JS}} {{GAME_JS}} {{APP_JS}}
src/css/styles.css        todo el CSS (tokens claro/oscuro, componentes LH/LST/ROW/NOTE)
src/js/game.js            motor del juego de 4 pasos, arrastrar/tocar (Pointer Events)
src/js/app.js             pantallas, perfiles, progreso, tutor, Excel, copias, Firebase, PWA
src/js/data.generated.js  banco compilado (lo genera build.py; NO editar)
src/pwa/                  manifest, sw.js, iconos PNG
src/fonts/                Fredoka, Nunito, Inter (woff recortadas, licencia OFL)
src/assets/               SVG de logo y mascota Bloquito + referencias originales
data/banco_problemas.xlsx banco de problemas = FUENTE de los datos
tools/build.py            src + Excel -> dist/   (python3 tools/build.py)
tools/publish.py          copia dist/ a la raíz del repo (lo que sirve GitHub Pages)
tools/ck.py               anota pasos en ESTADO.md; map.py regenera CODEMAP.md
tools/shots.js, gshots.js capturas de pantalla para revisar diseño
tests/run_all.sh          batería de pruebas (Node + Playwright + Chromium)
RAÍZ: index.html, sw.js, manifest.webmanifest, icon-*.png, fonts/, banco_problemas.xlsx
      = APP PUBLICADA (salida compilada; no se edita a mano)
```
Orden de carga de scripts (globales): DATA → game.js → app.js.

### Piezas clave de app.js / game.js
- `st` = estado del alumno activo (localStorage `barri.v1`). `DEF()` da el estado inicial; `save()` guarda.
- Varios alumnos: los inactivos viven en `st.profs{id:…}`, `st.cur` = activo; `swStu/addStu/delStu/asStu/roster`.
- Modo Docente: `st.cur="md"` (perfil virtual que no guarda).
- Navegación: `go(pantalla, ctx)` + `show()`; clics por delegación con atributos `data-go`, `data-act`, `data-play`…
- Juego: estado `S` en game.js; `startGame`, `render`, `chkM/chkF/chkD` (modelo), `chkO` (operación), `chkA` (respuesta).
- Problema: `{id:"M{w}-N{l}-{nn}", rows, tot, fr, ans, ops, h:[pistas]}`. El tipo sale del ID: `((nn-1)//3)%4`.
- `convert()` (build.py) y `mkProb()` (app.js) deben dar lo MISMO (lo vigila `tests/mkprob.js`).
- Versión: `VER` al principio de `src/js/app.js`; caché `barri-pwa-N` en `src/pwa/sw.js` (hoy 1.33.0 y 40).

## 3. Cómo se guardan los datos
1. **En el dispositivo (siempre):** `localStorage`, clave `barri.v1` (todo: alumnos, progreso, ajustes,
   banco importado, PIN). Otras claves propias: `barri.bk` (fecha de última copia), `barri.fb`
   (config de Firebase pegada por el docente), `barri.sync.*` (estado de sincronización).
   Todo con prefijo `barri.`.
2. **Copia de seguridad:** archivo `barri-copia-AAAA-MM-DD.json` con formato `{v:2, d, st}`. Al
   restaurar se sanea con `cleanAll/cleanStu` (todo campo nuevo de alumno debe añadirse ahí).
3. **En la nube (opcional, cuenta docente):** Firebase Auth (Google) + Firestore, colección `barri`,
   documento = uid del docente, subcolección `stu` (un documento por alumno). Fusión por campos y
   lectura incremental (fase 1, `tests/sync2.js`).
4. **Banco de problemas:** `data/banco_problemas.xlsx` (hoja «Problemas», columnas A–O: ID, mundo,
   nivel, edad, tipo, enunciado, datos 1-3, respuesta, operación, modelo, pistas, error típico).
   El docente puede descargarlo/importarlo desde la app (se guarda en `st.bank`).

## 4. Servicios externos
- **GitHub** — repo `ilinper301-hue/Barri`, rama `main`. **GitHub Pages** sirve la raíz de main:
  https://ilinper301-hue.github.io/Barri/
- **Firebase** — proyecto **`mis-apps-educativas`** (compartido con Lectori, Calculi, Tabula, Charta, Fori).
  Auth con Google + Firestore (colección `barri`). SDK compat 10.12.2 cargado desde el CDN de Google
  solo si el docente activa la cuenta. Config en `FB_CFG` (src/js/app.js; la apiKey web es pública
  por diseño). **Las reglas de seguridad de Firestore están en el repo de Tabula
  (`tabula/firestore.rules`)**, no en este. Dominio autorizado en Auth: `ilinper301-hue.github.io`.
- Sin otros servicios: fuentes autoalojadas, sin analítica, sin servidor propio.

## 5. Flujo para modificar
1. Editar solo `src/` y `data/banco_problemas.xlsx`.
2. `python3 tools/build.py` → genera `dist/` (no se sube; está en .gitignore).
3. `export NODE_PATH=$(npm root -g); bash tests/run_all.sh` (requiere `pip install openpyxl`,
   `npm i -g playwright` y `npx playwright install chromium`).
4. Subir `VER` (app.js) y `barri-pwa-N` (sw.js) en cada versión.
5. `python3 tools/publish.py` → copia dist/ a la raíz. Commit con la versión y push a `main`.
6. Si se edita el Excel con openpyxl, recalcular con LibreOffice (`soffice --convert-to xlsx`) y
   comprobar con `tests/mkprob.js`.

## 6. Reglas que no se rompen
- **Mismo dominio que las otras 5 apps** (comparten localStorage y caché):
  manifest `id:"barri-mates-app"`, `scope:"./"`, `start_url:"./"`; claves solo `barri.*`; el service
  worker solo borra cachés `barri-pwa-*`. **Nunca aconsejar «borrar datos del sitio»** (borra las demás apps).
- **Privacidad (RGPD):** solo nombre de pila o alias; nada de datos de menores en la nube sin decisión
  del docente; escapar nombres con `esc()`; sanear en `cleanStu/cleanAll`.
- **Táctil:** Pointer Events; tocar ≠ arrastrar (umbral 10/14 px); no repintar durante el arrastre
  (CONTEXT.md §7).
- **Pedagogía:** premiar proceso (errores superados, pistas, constancia); sin rankings ni velocidad.
- **Interfaz:** controles ≥ 44 px (`tests/tap44.js`), textos sin cortes, probar en móvil vertical,
  tableta horizontal, claro y oscuro.
- **Diseño:** estilo de Lectori (listas, cabeceras en mayúsculas, Fredoka fina); colores propios de
  Barri: morado `#7C3AED` y naranja; mascota Bloquito (cuerpo morado, un ojo). theme-color = fondo.
- **Ecosistema:** cada app funciona sola; solo se escriben claves propias (ECOSISTEMA.md).

## 7. Estado y pendiente
- Publicado: **v1.33.0** (18 nov 2026), caché `barri-pwa-40`. Fases 0–6 de `PLAN-BARRI.md` hechas.
- Pendiente: probar la sincronización real con Firebase y el piloto con alumnos (`PILOTO.md`);
  compactar el paso Calcular en problemas de varios pasos en tableta; resumen `barri.tabula` para
  Tabula (ECOSISTEMA.md §4); fase 7 opcional (estado por alumno sin intercambio).
- Ideas: modo «primeros cursos», audios grabados, asignar tareas, cierre de sesión motivador,
  fuente para dislexia, panel común con Lectori y Tabula.
