import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

import MediaUploader from './components/MediaUploader';
import SceneContent from './components/SceneContent';
import GenerativeArt from './components/GenerativeArt';
import Effects from './components/Effects';
import { Physics, RigidBody } from '@react-three/rapier';

import './App.css';

function App() {
  const [mediaFile, setMediaFile] = useState(null);
  const [audio, setAudio] = useState(null);
  const [analyser, setAnalyser] = useState(null);

  const handleMediaUpload = (file) => {
    setMediaFile(file);
  };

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
    <div className="App">
      <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 1 }}>
        <MediaUploader onMediaUpload={handleMediaUpload} />
      </div>
      <Canvas>
        <ambientLight />
        <pointLight position={[10, 10, 10]} />
        <Physics>
          {/* SceneContent and GenerativeArt are visual and don't need physics bodies themselves */}
          <SceneContent audioAnalyser={analyser} />
          <GenerativeArt audioAnalyser={analyser} />

          {/* Physics Objects */}
          <RigidBody colliders="ball">
            <mesh position={[0, 10, 0]}>
              <sphereGeometry args={[1, 16, 16]} />
              <meshStandardMaterial color="red" />
            </mesh>
          </RigidBody>
          <RigidBody type="fixed">
            <mesh position={[0, -10, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[100, 100]} />
              <meshStandardMaterial color="green" />
            </mesh>
          </RigidBody>
        </Physics>
        <OrbitControls />
        <Effects audioAnalyser={analyser} />
      </Canvas>
    </div>
  );
}

export default App;
