import {Audio} from '@remotion/media';
import type {ReactNode} from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type guionJson from '../guion.json';
import {volumenMusica, type Tramo} from './tiempos';

type Guion = typeof guionJson;
type Marca = Guion['marca'];

const FUNDIDO = 8; // frames de fundido en cada corte

// Entra y sale por el color de fondo: solo cortes y fundidos, nada animado.
const Fundido = ({children}: {children: ReactNode}) => {
  const frame = useCurrentFrame();
  const {durationInFrames: d} = useVideoConfig();
  const opacity = interpolate(frame, [0, FUNDIDO, d - FUNDIDO, d], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

const Rotulo = ({texto, marca, centrado}: {texto: string; marca: Marca; centrado?: boolean}) => (
  <div
    style={{
      position: centrado ? 'static' : 'absolute',
      left: 64,
      bottom: 64,
      marginTop: centrado ? 48 : 0,
      padding: centrado ? 0 : '14px 28px',
      borderRadius: 12,
      background: centrado ? 'none' : marca.fondo,
      borderLeft: centrado ? 'none' : `6px solid ${marca.acento}`,
      color: marca.texto,
      font: `600 ${centrado ? 56 : 40}px/1.2 system-ui, -apple-system, 'Segoe UI', sans-serif`,
    }}
  >
    {texto}
  </div>
);

const Logo = ({tramo, guion}: {tramo: Tramo; guion: Guion}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', background: guion.marca.fondo}}>
    {guion.marca.logo ? (
      <Img src={staticFile(guion.marca.logo)} style={{maxWidth: '40%', maxHeight: '40%', objectFit: 'contain'}} />
    ) : null}
    {tramo.rotulo ? <Rotulo texto={tramo.rotulo} marca={guion.marca} centrado /> : null}
  </AbsoluteFill>
);

const Captura = ({src, tarjeta, marca}: {src: string; tarjeta: boolean; marca: Marca}) => (
  <AbsoluteFill style={{background: marca.fondo, alignItems: 'center', justifyContent: 'center'}}>
    <Img
      src={staticFile(src)}
      style={
        tarjeta
          ? {maxWidth: '86%', maxHeight: '80%', objectFit: 'contain', borderRadius: 16, boxShadow: '0 30px 80px rgba(0,0,0,.45)'}
          : {width: '100%', height: '100%', objectFit: 'cover'}
      }
    />
  </AbsoluteFill>
);

// Varias capturas en una escena se reparten su duración en partes iguales.
const Capturas = ({tramo, guion}: {tramo: Tramo; guion: Guion}) => {
  const lista = tramo.capturas ?? [];
  const parte = Math.floor(tramo.dur / Math.max(1, lista.length));
  return (
    <AbsoluteFill>
      {lista.map((src, i) => (
        <Sequence key={src} from={i * parte} durationInFrames={i === lista.length - 1 ? tramo.dur - i * parte : parte}>
          <Fundido>
            <Captura src={src} tarjeta={tramo.encuadre === 'tarjeta'} marca={guion.marca} />
          </Fundido>
        </Sequence>
      ))}
      {tramo.rotulo ? <Rotulo texto={tramo.rotulo} marca={guion.marca} /> : null}
    </AbsoluteFill>
  );
};

const Musica = ({guion, plan}: {guion: Guion; plan: Tramo[]}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const m = guion.musica;
  return (
    <Audio
      src={staticFile(m.archivo)}
      loop
      volume={volumenMusica(frame, plan, fps, m.volumen, m.bajoVoz)}
    />
  );
};

export const Video = ({guion, plan}: {guion: Guion; plan: Tramo[]}) => (
  <AbsoluteFill style={{background: guion.marca.fondo}}>
    {plan.map((t) => (
      <Sequence key={t.id} name={t.id} from={t.desde} durationInFrames={t.dur}>
        {t.tipo === 'logo' ? (
          <Fundido>
            <Logo tramo={t} guion={guion} />
          </Fundido>
        ) : (
          <Capturas tramo={t} guion={guion} />
        )}
      </Sequence>
    ))}
    {plan.map((t) =>
      t.voz ? (
        <Sequence key={`voz-${t.id}`} name={`voz ${t.id}`} from={t.voz.desde} durationInFrames={t.voz.dur}>
          <Audio src={staticFile(t.voz.archivo)} />
        </Sequence>
      ) : null,
    )}
    {guion.musica?.archivo ? <Musica guion={guion} plan={plan} /> : null}
  </AbsoluteFill>
);
