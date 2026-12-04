# corpovideo

Una base para hacer videos corporativos y comerciales de un producto de software que no parezcan generados por IA.

*A Claude Code skill for corporate and product videos built from real screenshots, a real script and a real voice, edited in Remotion. Instructions are in Spanish.*

La mayoría de los videos "hechos con IA" lo simulan todo: interfaces inventadas, stock genérico y un guion de relleno. Este hace lo contrario. Muestra el producto de verdad (capturas reales de la app), usa el guion que se aprobó tal como está y pone una voz pensada para ese texto. La IA se encarga de lo tedioso: capturar, sincronizar la voz con cada escena, mezclar la música y renderizar. Lo mejor de ambos mundos.

## Qué hace

Le pides a Claude algo como *"hazme un video de 40 s para gerentes con este guion, mostrando el panel y los reportes de nuestra app"* y la skill lo guía por el flujo completo:

1. **Guion** en `guion.json`, con el texto de la voz literal del cliente y repartido en escenas.
2. **Capturas** reales de la app con Playwright: login con 2FA leído desde Mailpit, sesión guardada, banners ocultos y una revisión de confidencialidad antes de usar cada imagen.
3. **Voces temporales** con `say` y un `locucion.csv` para generar las voces definitivas en tu herramienta de IA. Al importarlas, cada escena se ajusta sola a la duración de su voz.
4. **Música** que se repite sola, baja mientras habla la voz y hace fundido al inicio y al final.
5. **Render** en 1080p, revisión automática (duración, hoja de fotogramas, niveles de audio) y entrega.

`skills/corpovideo/plantilla/` es un proyecto Remotion probado que ya hace todo eso; Claude solo adapta el guion, las capturas y la marca. Para videos más elaborados (animados, institucionales), la skill usa el mismo esqueleto con escenas propias.

## Instalar

En Claude Code 2.1.275 o más nuevo:

```
/plugin install corpovideo --marketplace AstronautMarkus/corpovideo
```

En versiones anteriores:

```
/plugin marketplace add AstronautMarkus/corpovideo
/plugin install corpovideo@corpovideo
```

La skill se activa sola cuando le pides a Claude un video corporativo, promocional, comercial o demo de un producto. Las actualizaciones llegan con `/plugin`.

Sin el sistema de plugins, puedes copiar solo la skill:

```bash
git clone https://github.com/AstronautMarkus/corpovideo.git /tmp/corpovideo
cp -R /tmp/corpovideo/skills/corpovideo ~/.claude/skills/
```

## Requisitos

- Node 22.6 o más nuevo
- ffmpeg, para revisar el video renderizado
- macOS para las voces temporales (`say`). En otro sistema, deja tus voces en `public/voces/` y corre `npm run voces:medir`.

## Licencia

MIT: úsala, cámbiala y compártela como quieras. Remotion tiene su propia licencia (gratis para personas y equipos de hasta 3): https://www.remotion.dev/license
