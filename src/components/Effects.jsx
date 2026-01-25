import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

const Effects = ({ audioAnalyser }) => {
  const bloomRef = useRef();
  const chromaticRef = useRef();
  const audioLevelRef = useRef(0);

  useFrame(() => {
    if (audioAnalyser) {
      const dataArray = new Uint8Array(audioAnalyser.frequencyBinCount);
      audioAnalyser.getByteFrequencyData(dataArray);
      const audioLevel = dataArray.reduce((a, b) => a + b) / dataArray.length / 128;
      audioLevelRef.current = audioLevel;

      // Dynamic bloom based on audio
      if (bloomRef.current) {
        bloomRef.current.intensity = 1.0 + audioLevel * 2.0;
      }

      // Dynamic chromatic aberration based on audio
      if (chromaticRef.current) {
        const offset = audioLevel * 0.003;
        chromaticRef.current.offset.x = offset;
        chromaticRef.current.offset.y = offset;
      }
    }
  });

  return (
    <EffectComposer>
      <Bloom
        ref={bloomRef}
        intensity={1.2}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.9}
        blendFunction={BlendFunction.ADD}
      />
      <ChromaticAberration
        ref={chromaticRef}
        blendFunction={BlendFunction.NORMAL}
        offset={[0.001, 0.001]}
      />
      <Vignette
        offset={0.3}
        darkness={0.6}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  );
};

export default Effects;
