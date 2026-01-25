import React, { useState, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera } from '@react-three/drei';
import { Physics } from '@react-three/rapier';

import MediaUploader from './components/MediaUploader';
import SceneContent from './components/SceneContent';
import GenerativeArt from './components/GenerativeArt';
import Effects from './components/Effects';
import InteractiveRigidBody from './components/InteractiveRigidBody';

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
      {/* Media uploader overlay */}
      <div className="media-uploader">
        <MediaUploader onMediaUpload={handleMediaUpload} />
      </div>

      {/* Full-screen 3D Canvas */}
      <Canvas
        gl={{ 
          antialias: true, 
          alpha: false,
          powerPreference: "high-performance"
        }}
        dpr={[1, 2]}
        style={{ background: '#000205' }}
      >
        {/* Custom camera positioned to see the scene properly */}
        <PerspectiveCamera makeDefault position={[0, 0, 50]} fov={60} />
        
        {/* Lighting */}
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#00ffff" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff00ff" />
        
        {/* Background stars */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        <Suspense fallback={null}>
          {/* Main audio-reactive icosahedron */}
          <SceneContent audioAnalyser={analyser} />

          {/* Physics-enabled elements */}
          <Physics gravity={[0, 0, 0]}>
            {/* Generative art background plane */}
            <GenerativeArt audioAnalyser={analyser} />
            
            {/* Interactive floating objects */}
            <InteractiveRigidBody audioAnalyser={analyser} position={[-8, 5, 0]} />
            <InteractiveRigidBody audioAnalyser={analyser} position={[8, -5, 0]} />
            <InteractiveRigidBody audioAnalyser={analyser} position={[0, 8, -5]} />
          </Physics>

          {/* Post-processing effects */}
          <Effects audioAnalyser={analyser} />
        </Suspense>

        {/* Camera controls */}
        <OrbitControls 
          enableDamping 
          dampingFactor={0.05}
          minDistance={20}
          maxDistance={100}
        />
      </Canvas>
    </div>
  );
}

export default App;
