import {test} from 'node:test';
import assert from 'node:assert/strict';
import {planificar, duracionTotal, volumenMusica, MINIMO} from './tiempos.ts';

const cerca = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

const escenas = [
  {id: 'a', tipo: 'logo' as const, texto: 'hola'},
  {id: 'b', texto: 'sin voz todavía'},
  {id: 'c', tipo: 'logo' as const, segundos: 3},
];

test('una escena dura su voz más márgenes; sin voz, su mínimo', () => {
  const plan = planificar(escenas, {a: {archivo: 'voces/a.wav', segundos: 4}}, 30);
  assert.equal(plan[0].dur, 150); // 0.4 + 4 + 0.6 = 5 s
  assert.equal(plan[0].voz?.desde, 12);
  assert.equal(plan[1].dur, MINIMO * 30);
  assert.equal(plan[1].desde, 150);
  assert.equal(plan[2].dur, 90);
  assert.equal(duracionTotal(plan), 150 + 75 + 90);
});

test('una voz corta no acorta una escena con `segundos` explícitos', () => {
  const plan = planificar([{id: 'x', segundos: 6}], {x: {archivo: 'voces/x.wav', segundos: 1}}, 30);
  assert.equal(plan[0].dur, 180);
});

test('la música baja bajo la voz y hace fundido en ambos extremos', () => {
  const plan = planificar(escenas, {a: {archivo: 'voces/a.wav', segundos: 4}}, 30);
  cerca(volumenMusica(0, plan, 30, 0.2, 0.05), 0); // el fundido de entrada parte en 0
  cerca(volumenMusica(60, plan, 30, 0.2, 0.05), 0.05); // durante la voz
  cerca(volumenMusica(200, plan, 30, 0.2, 0.05), 0.2); // sin voz
  cerca(volumenMusica(duracionTotal(plan), plan, 30, 0.2, 0.05), 0); // el fundido de salida termina en 0
});
