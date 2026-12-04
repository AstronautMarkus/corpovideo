// Voces del video. Todo sale de guion.json; cada escena con `texto` lleva una voz llamada <id>.<ext>.
//
//   node scripts/voces.mjs temp             locucion.csv + voces temporales con `say` (macOS)
//   node scripts/voces.mjs importar <dir>   copia las voces finales (<id>.mp3, .wav, .m4a...) a public/voces/
//   node scripts/voces.mjs medir            solo vuelve a medir public/voces/
//
// Los tres reescriben src/voces.json (archivo y duración de cada voz), que decide cuánto dura cada escena.
import {copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {basename, extname, join} from 'node:path';
import {ALL_FORMATS, FilePathSource, Input} from 'mediabunny';

const DIR = 'public/voces';
const guion = JSON.parse(readFileSync('guion.json', 'utf8'));
const conVoz = guion.escenas.filter((e) => e.texto?.trim());
const [cmd, origen] = process.argv.slice(2);
mkdirSync(DIR, {recursive: true});

const sinExt = (f) => basename(f, extname(f));
const delId = (id) => readdirSync(DIR).filter((f) => sinExt(f) === id);
const csv = (s) => `"${String(s).replaceAll('"', '""')}"`;

if (cmd === 'temp') {
  // La columna `archivo` le dice a quien genere las voces finales cómo nombrar cada una.
  const filas = conVoz.map((e) => [e.id, `${e.id}.mp3`, e.texto].map(csv).join(','));
  writeFileSync('locucion.csv', ['id,archivo,texto', ...filas].join('\n') + '\n');
  for (const e of conVoz) {
    for (const f of delId(e.id)) rmSync(join(DIR, f));
    execFileSync('say', ['-v', guion.vozTemporal ?? 'Paulina', '--file-format=WAVE', '--data-format=LEI16@44100', '-o', join(DIR, `${e.id}.wav`), e.texto]);
  }
  console.log(`locucion.csv + ${conVoz.length} voces temporales`);
} else if (cmd === 'importar' && origen) {
  const archivos = readdirSync(origen);
  for (const e of conVoz) {
    const f = archivos.find((n) => sinExt(n) === e.id);
    if (!f) continue;
    for (const viejo of delId(e.id)) rmSync(join(DIR, viejo)); // la temporal .wav no debe ganarle a la final
    copyFileSync(join(origen, f), join(DIR, f));
  }
} else if (cmd !== 'medir') {
  console.error('uso: node scripts/voces.mjs temp | importar <carpeta> | medir');
  process.exit(1);
}

const voces = {};
const faltan = [];
for (const e of conVoz) {
  const [f] = delId(e.id);
  if (!f) {
    faltan.push(e.id);
    continue;
  }
  const input = new Input({formats: ALL_FORMATS, source: new FilePathSource(join(DIR, f))});
  voces[e.id] = {archivo: `voces/${f}`, segundos: Number((await input.computeDuration()).toFixed(3))};
  input.dispose();
}
writeFileSync('src/voces.json', JSON.stringify(voces, null, 2) + '\n');
const total = Object.values(voces).reduce((s, v) => s + v.segundos, 0);
console.log(`src/voces.json: ${Object.keys(voces).length} voces, ${total.toFixed(1)} s de locución`);
if (faltan.length) console.warn(`sin voz: ${faltan.join(', ')}`);
