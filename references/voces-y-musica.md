# Voces y música

## El flujo de voces

1. `npm run voces:temp` genera una voz por escena con `say` de macOS (`public/voces/<id>.wav`) y escribe `locucion.csv` (`id,archivo,texto`).
2. Con las temporales ya se puede revisar todo el video: el ritmo, la duración total y si alguna escena queda larga. Arregla eso **antes** de pedir las voces finales, porque cada voz IA que se regenera cuesta.
3. El usuario genera las voces finales en su herramienta (ElevenLabs u otra) a partir de `locucion.csv`, sin cambiar el texto, y nombra cada archivo como indica la columna `archivo`.
4. `npm run voces:importar -- <carpeta>` copia las finales a `public/voces/`, borra la temporal de cada escena reemplazada y vuelve a medir `src/voces.json`. Las escenas que no venían en la carpeta conservan su voz temporal; el script avisa cuáles faltan.

Si el usuario dejó los archivos directo en `public/voces/`, basta con `npm run voces:medir`.

Si los nombres no calzan con los `id` (exportó `voz_1.mp3`, `Toma 3.wav`...), no adivines el orden por el nombre: compara las duraciones con las temporales o pregúntale.

Si el usuario tiene una API de TTS y prefiere que generes tú las voces finales, escribe un script aparte que lea `guion.json` y deje `public/voces/<id>.mp3`, y luego corre `voces:medir`. La API key va solo por variable de entorno.

## Por qué la escena dura lo que su voz

`src/tiempos.ts` calcula la duración de cada escena como 0,4 s de corte antes de que hable la voz + la duración de la voz + 0,6 s de respiro. Si la escena tiene `segundos`, ese valor es el mínimo. Gracias a eso el video se acomoda solo cuando cambian las voces y nunca corta una frase a la mitad. Si ajustas esos márgenes, cambia las constantes de `tiempos.ts` y corre `npm test`.

## Música

- Una sola pista en `public/musica.mp3` (sirve cualquier formato que lea el navegador; ajusta `musica.archivo`). Se repite sola si es corta.
- `volumen` (0,22 por defecto) es el nivel cuando no hay voz; `bajoVoz` (0,07) es el nivel mientras se habla. La bajada empieza 0,25 s antes de cada voz y vuelve a subir en 0,5 s cuando termina.
- Entra en 1 s y sale en 2 s.
- Para comprobar los niveles sin escuchar, compara el `mean_volume` de un tramo con voz y uno sin voz:
  `ffmpeg -hide_banner -ss 10 -to 11 -i out/video.mp4 -af volumedetect -f null - 2>&1 | grep mean_volume`
  La voz debería quedar unos 15 dB o más por encima de la música.
- La licencia de la pista es responsabilidad del usuario. Si no hay pista, usa `"musica": null`.
