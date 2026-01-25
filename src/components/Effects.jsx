import React from 'react';
import { EffectComposer, Bloom } from '@react-three/postprocessing';

const Effects = () => {
  return (
    <EffectComposer>
      <Bloom intensity={0.5} luminanceThreshold={0.1} luminanceSmoothing={0.9} />
    </EffectComposer>
  );
};

export default Effects;
