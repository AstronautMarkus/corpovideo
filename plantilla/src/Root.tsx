import {Composition} from 'remotion';
import guion from '../guion.json';
import voces from './voces.json';
import {Video} from './Video';
import {planificar, duracionTotal, type Escena} from './tiempos';

export const Root = () => {
  const plan = planificar(guion.escenas as Escena[], voces, guion.fps);
  return (
    <Composition
      id="Video"
      component={Video}
      durationInFrames={duracionTotal(plan)}
      fps={guion.fps}
      width={guion.ancho}
      height={guion.alto}
      defaultProps={{guion, plan}}
    />
  );
};
