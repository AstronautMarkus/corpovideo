---
name: corpovideo
description: Arma videos corporativos y comerciales de un producto de software en Remotion con capturas reales de la app, locución (voces temporales con `say`, después voces IA del usuario) y música que baja sola bajo la voz. Sirve para un video suelto o para una serie de cortes por público sacada de un documento de guiones. Úsala cuando el usuario pida un video corporativo, promocional, comercial, institucional o de prospección, un "corpovideo", un video demo o explainer de su app o SaaS, un video con capturas y voz en off, o cortes de 30 a 60 s por segmento (directores, sostenedores, gerentes...), aunque no mencione Remotion. También cuando quiera rehacer, versionar o extender uno de esos videos. Use for corporate, promo, sales or product demo videos of a software product made from real screenshots, voiceover and background music.
---

# Corpovideo

Un video comercial de un producto de software hecho con capturas reales de la app, una locución y música de fondo, armado en Remotion. Cada video vive en su propia carpeta. Una serie se arma copiando el primer video terminado.

La carpeta `plantilla/`, junto a este archivo, es un proyecto Remotion probado que ya hace el formato corto completo: logo, capturas con rótulo, cortes con fundido, una voz por escena, escenas que duran lo que su voz y música que baja sola mientras se habla. Parte siempre de ahí. Escribir el video desde cero solo reinventa lo que la plantilla ya resolvió.

## Dos niveles

- **Corte** (el valor por defecto): capturas reales, logo oficial, solo cortes y fundidos. De 30 a 60 s. Es barato y se ve profesional. La plantilla lo hace tal cual. Para cortes por segmento no vale la pena animar mockups, porque el costo sube mucho y el cliente casi no nota la diferencia.
- **Institucional**: animado, con mockups, texto en movimiento, fotos de personas y 2 a 4 minutos. Usa el mismo esqueleto (guion.json, voces, música, render), pero las escenas pasan a ser componentes React propios en `src/`. Si está disponible la skill `remotion-best-practices`, consúltala para las animaciones. Este nivel suele pasar por varias rondas de cambios del cliente. Renderiza cada ronda como `out/<slug>-vN.mp4` y no sobrescribas una versión aprobada.

Si el pedido no deja claro el nivel, propón Corte.

## Qué averiguar antes de empezar

Pregunta solo lo que falte; muchas veces viene en el documento del cliente.

1. **Guion.** ¿De dónde sale (docx, correo, texto pegado)? La voz se usa **literal**: puedes repartir el texto en escenas (lo natural es una escena por bloque visual), pero no reescribas frases ni agregues líneas, tampoco un "visítanos en..." hablado, sin preguntar. El cliente aprobó ese texto palabra por palabra.
2. **Acceso al producto.** URL (local o staging) y una cuenta demo. Pide la clave en cada sesión y pásala solo por variable de entorno. No la escribas en archivos ni en memoria.
3. **Datos que nunca pueden salir.** Clientes reales, nombres de personas, colegios o empresas. Por defecto, captura solo cuentas y tenants de demostración. Un video comercial circula fuera de la empresa, así que un nombre real en pantalla es una filtración.
4. **Marca.** El logo oficial en PNG (idealmente transparente) y los colores. No redibujes ni aproximes el logo.
5. **Música.** Una pista que el usuario aporte o tenga licenciada, o ninguna. No elijas ni descargues música por tu cuenta, porque la licencia es responsabilidad del usuario.
6. **Entrega.** La carpeta donde dejar el MP4 final y, si es una serie, su número dentro de ella.

## Pasos

### 1. Crear el proyecto

```bash
cp -R <esta-skill>/plantilla <destino>/<slug>-video && cd <destino>/<slug>-video && npm install
```

En macOS, si un video hermano ya tiene `node_modules`, `cp -cR ../otro-video/node_modules .` lo clona (APFS) sin gastar disco y sin descargar nada. Lanza `npm test` para confirmar que el cálculo de tiempos funciona.

### 2. Escribir `guion.json`

Es la única fuente: el video, las voces y `locucion.csv` salen de aquí.

| Campo | Qué es |
|---|---|
| `titulo`, `fps`, `ancho`, `alto` | 30 fps, 1920×1080 salvo que pidan otra cosa |
| `vozTemporal` | Voz de `say` para las temporales (`Paulina` es-MX; `say -v '?'` lista las demás) |
| `marca.logo` | Ruta dentro de `public/` (p. ej. `marca/logo.png`); `null` si no hay |
| `marca.fondo`, `marca.texto`, `marca.acento` | Colores de la marca |
| `musica` | `{archivo, volumen, bajoVoz}` dentro de `public/`, o `null` sin música |
| `escenas[].id` | `01-apertura`, `02-panel`... Nombra también el archivo de voz |
| `escenas[].tipo` | `logo` (logo + rótulo centrado) o se omite (capturas) |
| `escenas[].texto` | Lo que dice la voz, literal del guion; vacío = escena muda |
| `escenas[].capturas` | Una o varias imágenes de `public/`; se reparten la duración de la escena |
| `escenas[].rotulo` | Etiqueta corta en pantalla (el nombre del módulo, la URL del cierre) |
| `escenas[].encuadre` | `completo` (por defecto, a pantalla llena) o `tarjeta` (para un recorte que no es 16:9) |
| `escenas[].segundos` | Duración mínima; la escena se alarga si su voz no cabe |

### 3. Capturas

Adapta `scripts/capturas.cjs` (`BASE`, `entrar()` y la lista `TOMAS`) y córrelo con `CAP_USUARIO=... CAP_CLAVE=... npm run capturas`. Lee `references/capturas.md` antes de escribir el login o si alguna captura sale en blanco.

Después **mira cada PNG** antes de usarlo (con Read se ven): nombres reales, otros clientes, notificaciones, barras de depuración, tablas vacías. Las capturas casi nunca salen limpias al primer intento, y revisarlas aquí cuesta menos que volver a renderizar.

### 4. Voces

```bash
npm run voces:temp                       # locucion.csv + voces temporales en public/voces/
npm run voces:importar -- <carpeta>      # cuando el usuario devuelve las voces finales
```

Las temporales sirven para fijar ritmo y duración desde ya. Entrégale `locucion.csv` al usuario: con él genera las voces definitivas en su herramienta de IA y nombra cada archivo como dice la columna `archivo` (`<id>.mp3`). Al importarlas reemplazan a las temporales, `src/voces.json` se vuelve a medir y cada escena se ajusta sola. Más detalle en `references/voces-y-musica.md`.

### 5. Música

Copia la pista a `public/musica.mp3`. Se repite si es más corta que el video, entra en 1 s, sale en 2 s y baja de `volumen` a `bajoVoz` mientras habla la locución. Si con la voz final se tapa o desaparece, ajusta esos dos números; no hace falta tocar código.

### 6. Revisar y renderizar

```bash
npm run studio                                   # previsualización en el navegador
npx remotion render Video out/<slug>.mp4
```

Revisa el MP4 antes de entregarlo:

```bash
ffprobe -v error -show_entries format=duration -of csv=p=0 out/<slug>.mp4
ffmpeg -loglevel error -y -i out/<slug>.mp4 -vf "fps=1/3,scale=480:-1,tile=6x2" -frames:v 1 out/hoja.png   # y mírala con Read
```

Compara la duración con la que pedía el guion y avisa si se aleja mucho.

### 7. Entregar

Copia el MP4 a la carpeta de entrega. En una serie, numéralo (`01-principal.mp4`, `02-directores.mp4`...). Si después vuelves a renderizar, vuelve a copiarlo: la carpeta de entrega es lo que el cliente ve.

## Series

Un documento de estrategia suele pedir un video principal y varios cortes por público. Crea una carpeta por video (`<serie>/<slug>-video/`). Cuando el primero esté aprobado, copia su carpeta para cada corte nuevo, sin `out/`, `public/capturas/` ni `public/voces/`, y cambia `guion.json`. Lleva el estado de la serie (qué está hecho, la duración final y las pantallas que muestra cada corte) en un `SERIE.md` dentro de la carpeta de la serie, para retomarla en otra sesión.

Si el producto tiene varios tenants de demo con datos distintos, anota cuál sirve para cada módulo. Suele pasar que solo uno tiene el módulo con datos completos.

## Problemas conocidos

- **El render se queda en `Waiting for root component to load`.** A veces el Chrome que trae Remotion se cuelga en macOS. Renderiza con el de Playwright: `npx playwright install chromium-headless-shell` y luego `npx remotion render Video out/x.mp4 --browser-executable "$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-*/chrome-headless-shell | tail -1)"`.
- **Capturas en blanco o a medio cargar:** son secciones que aparecen al hacer scroll. Ver `references/capturas.md`.
- **Una escena dura demasiado:** el texto de esa escena es largo. Pártelo en dos escenas o agrégale una segunda captura; no aceleres la voz.

## Fuera de la plantilla

Agrégalo solo si lo piden: subtítulos (skill `remotion-captions`), versión vertical para redes (cambia `ancho` y `alto` y captura con un viewport de teléfono), zoom lento sobre las capturas, transiciones distintas del fundido o un llamado a la acción hablado.
