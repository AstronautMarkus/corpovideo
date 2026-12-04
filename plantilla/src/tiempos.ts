// Cálculo de tiempos sin imports de Remotion, para que `node --test` lo pruebe directo.

export type Escena = {
  id: string;
  tipo?: 'logo' | 'capturas';
  texto?: string;
  capturas?: string[];
  rotulo?: string;
  encuadre?: 'completo' | 'tarjeta';
  segundos?: number;
};
export type Voces = Record<string, {archivo: string; segundos: number}>;
export type Tramo = Escena & {desde: number; dur: number; voz?: {archivo: string; desde: number; dur: number}};

export const RETRASO_VOZ = 0.4; // s: se ve el corte antes de que empiece la voz
export const COLA = 0.6; // s: respiro después de la voz, antes del siguiente corte
export const MINIMO = 2.5; // s: escena sin voz ni `segundos`

export const planificar = (escenas: Escena[], voces: Voces, fps: number): Tramo[] => {
  let desde = 0;
  return escenas.map((e) => {
    const v = voces[e.id];
    const seg = Math.max(e.segundos ?? MINIMO, v ? RETRASO_VOZ + v.segundos + COLA : 0);
    const dur = Math.round(seg * fps);
    const tramo: Tramo = {...e, desde, dur};
    if (v) tramo.voz = {archivo: v.archivo, desde: desde + Math.round(RETRASO_VOZ * fps), dur: Math.ceil(v.segundos * fps)};
    desde += dur;
    return tramo;
  });
};

export const duracionTotal = (plan: Tramo[]) => plan.reduce((s, t) => s + t.dur, 0);

// Volumen de la música en el frame absoluto f: baja bajo cada voz y entra (1 s) y sale (2 s) con fundido.
export const volumenMusica = (f: number, plan: Tramo[], fps: number, base: number, bajo: number) => {
  const total = duracionTotal(plan);
  const sube = 0.25 * fps;
  const baja = 0.5 * fps;
  let k = 0;
  for (const t of plan) {
    if (!t.voz) continue;
    const a = t.voz.desde;
    const b = a + t.voz.dur;
    const v = f < a - sube || f > b + baja ? 0 : f < a ? (f - (a - sube)) / sube : f <= b ? 1 : 1 - (f - b) / baja;
    k = Math.max(k, v);
  }
  const fundido = Math.max(0, Math.min(1, f / fps, (total - f) / (2 * fps)));
  return (base - (base - bajo) * k) * fundido;
};
