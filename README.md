# corpovideo

Skill de Claude Code para hacer videos corporativos y comerciales de un producto de software con capturas reales de la app, locución y música, todo en [Remotion](https://www.remotion.dev/).

*A Claude Code skill for corporate and sales videos of a software product: real screenshots, voiceover and background music, built with Remotion. Instructions are in Spanish.*

Nació de una serie de seis videos comerciales para una plataforma escolar: un video institucional y cinco cortes de 30 a 60 s, uno por público. Aquí queda lo que funcionó, convertido en un flujo reutilizable para cualquier producto.

## Qué hace

Le pides a Claude algo como *"hazme un video de 40 s para gerentes con este guion, mostrando el panel y los reportes de nuestra app"* y la skill lo guía por el flujo completo:

1. **Guion** en `guion.json`, con el texto de la voz literal del cliente y repartido en escenas.
2. **Capturas** reales de la app con Playwright: login con 2FA leído desde Mailpit, sesión guardada, banners ocultos y una revisión de confidencialidad antes de usar cada imagen.
3. **Voces temporales** con `say` y un `locucion.csv` para generar las voces definitivas en tu herramienta de IA. Al importarlas, cada escena se ajusta sola a la duración de su voz.
4. **Música** que se repite sola, baja mientras habla la voz y hace fundido al inicio y al final.
5. **Render** en 1080p, revisión automática (duración, hoja de fotogramas, niveles de audio) y entrega.

`plantilla/` es un proyecto Remotion probado que ya hace todo eso; Claude solo adapta el guion, las capturas y la marca. Para videos más elaborados (animados, institucionales), la skill usa el mismo esqueleto con escenas propias.

## Instalar

```bash
git clone https://github.com/AstronautMarkus/corpovideo.git ~/.claude/skills/corpovideo
```

Se activa sola cuando le pides a Claude un video corporativo, promocional, comercial o demo de un producto. Para actualizarla: `git -C ~/.claude/skills/corpovideo pull`.

## Requisitos

- Node 22.6 o más nuevo
- ffmpeg, para revisar el video renderizado
- macOS para las voces temporales (`say`). En otro sistema, deja tus voces en `public/voces/` y corre `npm run voces:medir`.

## Licencias

El código de esta skill es MIT. **Remotion tiene su propia licencia**: es gratis para personas y empresas de hasta 3 personas, y una empresa más grande necesita una licencia de empresa. Revisa https://www.remotion.dev/license antes de usarla para un cliente. La música y las voces que agregues son responsabilidad de quien las usa.
