# corpovideo

Skill de Claude Code para armar videos corporativos y comerciales de un producto de software: capturas reales de la app, locución y música, todo en [Remotion](https://www.remotion.dev/).

- `SKILL.md`: el flujo completo (guion → capturas → voces → música → render → entrega).
- `plantilla/`: un proyecto Remotion probado. Hace logo, capturas con rótulo, cortes con fundido, una voz por escena, escenas que duran lo que su voz y música que baja sola mientras se habla.
- `references/`: el detalle de las capturas (login, 2FA, confidencialidad) y de las voces y la música.

## Instalar

```bash
git clone git@github.com:AstronautMarkus/corpovideo.git ~/.claude/skills/corpovideo
```

Se activa sola cuando le pides a Claude un video corporativo, promocional o de producto.

## Requisitos

Node 22.6 o más nuevo (para `npm test` sobre TypeScript), ffmpeg para revisar el resultado y macOS para las voces temporales (`say`). En otro sistema, las voces se ponen a mano en `public/voces/` y luego se corre `npm run voces:medir`.
