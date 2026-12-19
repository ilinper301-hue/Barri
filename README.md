# Barri: mates con barras

App web educativa para niños de 6 a 12 años: resolver problemas con el **modelo de barras de Singapur**, paso a paso (Leer → Dibujar → Calcular → Comprobar). Funciona en móvil, tableta (también en horizontal) y ordenador, se puede instalar como app y funciona sin conexión.

**Abrir la app:** https://ilinper301-hue.github.io/barri/

## Qué incluye
- **7 mundos:** Suma y resta, Comparación, Fracciones, Multiplicar y dividir, Retos (varios pasos), Avanzado (5.º y 6.º: antes y después, fracción del resto, razones y porcentajes) y Extremo. 363 problemas en 4 niveles, del modelo casi hecho a dibujar las barras desde cero.
- **Método Singapur:** fase con objetos antes de las barras, elegir el modelo, barras proporcionales, «1 parte = …» en fracciones, estimar antes de calcular y responder con frase completa.
- **Apoyos por alumno:** lectura en voz alta con resaltado (para quien empieza a leer), colores para daltonismo y dificultad que se adapta.
- **Para el aula:** fichas imprimibles con soluciones, perfiles de alumnos, Modo Docente (todo abierto, sin guardar), modo proyector con «problema del día», informe de errores típicos, competencias y resumen para las familias. La Zona del tutor tiene PIN.
- **Cuenta docente (opcional):** con tu cuenta de Google y tu propio proyecto de Firebase, el aula se sincroniza entre dispositivos.
- **Privacidad:** sin cuenta, los datos se guardan solo en el dispositivo; hay copia de seguridad con un toque. Con cuenta, se guardan en tu Firebase y solo tú puedes leerlos.

## Mi misión de hoy
La tarjeta morada del inicio propone cinco problemas por defecto. Combina repasos pendientes con práctica y, según los resultados recientes, uno o dos retos. El primer recorrido de suma y resta incluye un ejemplo. Si se interrumpe la misión, **Continuar** recupera el ejercicio en el mismo dispositivo durante ese día. Al terminar se puede seguir practicando libremente.

En **Zona del tutor → Alumno → Mi misión de hoy** se pueden elegir 3, 5 o 7 problemas, fijar un tiempo orientativo de 5, 10 o 15 minutos, elegir el mundo, quitar el reto o desactivar la misión. El tiempo es un recordatorio de descanso. El borrador del ejercicio en curso se guarda solo en el dispositivo.

## Repaso personalizado
Si un alumno usa pistas o comete un error, el problema queda disponible en **Repasar**. Cada tanda incluye hasta cinco ejercicios, empezando por los más atrasados. Al resolverlos sin ayuda se programan repasos a intervalos de 1, 3, 7 y 14 días. Un nuevo error o pista reinicia el ciclo. Practicar antes de la fecha prevista sin ayuda mantiene la fecha.

En **Zona del tutor → Progreso** se indica el motivo de los repasos pendientes o cuándo toca el siguiente. El calendario se reconstruye con los últimos 500 intentos del perfil y el banco de problemas activo.

## Archivos
| Archivo | Para qué sirve |
|---|---|
| `index.html` | La app completa (estilos, código y banco de problemas incluidos) |
| `sw.js` | Funcionamiento sin conexión y actualizaciones |
| `manifest.webmanifest` | Datos para instalarla como app |
| `icon-192.png`, `icon-512.png` | Iconos |
| `fonts/` | Fuentes Fredoka, Nunito e Inter (licencia OFL) |

## Editar los problemas
Desde la app: **Zona del tutor → Ajustes → Banco de problemas → Descargar Excel**. Edita enunciados, números y pistas y vuelve a importarlo. Cada fila necesita su ID (`M1-N1-01`…): el mundo y el tipo de problema salen del ID.

## Desarrollo
El código fuente está en este mismo repositorio: `src/` (código), `data/` (banco de problemas en Excel), `tools/` (compilación) y `tests/` (pruebas). Los archivos de la raíz (`index.html`, `sw.js`…) son el resultado compilado y no se editan a mano.

1. `python3 tools/build.py` compila `src/` y el Excel en `dist/`.
2. `bash tests/run_all.sh` pasa las pruebas (necesita python3 con openpyxl, node y Playwright con Chromium).
3. `python3 tools/publish.py` copia `dist/` a la raíz; GitHub Pages sirve la rama `main`.

Documentación: `TRASPASO.md` (guía técnica resumida), `CONTEXT.md` (diseño y decisiones), `CODEMAP.md` (índice del código), `ESTADO.md` (trabajo en curso) y `PLAN-BARRI.md` (plan de mejoras).
