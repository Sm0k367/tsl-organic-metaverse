import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Effects from './Effects';
import SceneContent from './SceneContent';

const Scene = ({ mediaFile, setAnalyser }) => {
  const [audio, setAudio] = useState(null);

  useEffect(() => {
    if (mediaFile) {
      const newAudio = new Audio(URL.createObjectURL(mediaFile));
      setAudio(newAudio);
    }
  }, [mediaFile]);

  useEffect(() => {
    if (audio) {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtx.createMediaElementSource(audio);
      const newAnalyser = audioCtx.createAnalyser();
      source.connect(newAnalyser);
      newAnalyser.connect(audioCtx.destination);
      newAnalyser.fftSize = 256;
      setAnalyser(newAnalyser);
      audio.play();
    }

    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, [audio]);

  return (
    <Canvas style={{ position: 'absolute', top: 0, left: 0, zIndex: -2 }}>
      <ambientLight />
      <pointLight position={[10, 10, 10]} />
      <SceneContent audioAnalyser={analyser} />
      <OrbitControls />
      <Effects audioAnalyser={analyser} />
    </Canvas>
  );
};

export default Scene;
