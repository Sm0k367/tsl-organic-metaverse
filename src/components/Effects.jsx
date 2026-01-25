import React from 'react';
import { EffectComposer, Bloom, GodRays } from '@react-three/postprocessing';
import { useControls } from 'leva';

const Effects = ({ audioAnalyser }) => {
  const { bloomIntensity, bloomLuminanceThreshold, bloomLuminanceSmoothing } = useControls('Bloom', {
    bloomIntensity: { value: 0.5, min: 0, max: 2 },
    bloomLuminanceThreshold: { value: 0.1, min: 0, max: 1 },
    bloomLuminanceSmoothing: { value: 0.9, min: 0, max: 1 },
  });

  const { godRaysDensity, godRaysWeight, godRaysDecay } = useControls('God Rays', {
    godRaysDensity: { value: 0.96, min: 0, max: 1 },
    godRaysWeight: { value: 0.4, min: 0, max: 1 },
    godRaysDecay: { value: 0.9, min: 0, max: 1 },
  });

  let godRaysIntensity = 0;
  if (audioAnalyser) {
    const dataArray = new Uint8Array(audioAnalyser.frequencyBinCount);
    audioAnalyser.getByteFrequencyData(dataArray);
    const audioLevel = dataArray.reduce((a, b) => a + b) / dataArray.length / 128;
    godRaysIntensity = audioLevel;
  }

  return (
    <EffectComposer>
      <Bloom
        intensity={bloomIntensity}
        luminanceThreshold={bloomLuminanceThreshold}
        luminanceSmoothing={bloomLuminanceSmoothing}
      />
      <GodRays
        sun={null}
        density={godRaysDensity}
        weight={godRaysWeight}
        decay={godRaysDecay}
        exposure={godRaysIntensity}
      />
    </EffectComposer>
  );
};

export default Effects;
