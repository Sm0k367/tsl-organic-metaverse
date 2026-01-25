import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Effects from './Effects';

const Scene = ({ mediaFile }) => {
  const [audio, setAudio] = useState(null);
  const [analyser, setAnalyser] = useState(null);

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
    <Canvas style={{ position: 'absolute', top: 0, left: 0, zIndex: -1 }}>
      <ambientLight />
      <pointLight position={[10, 10, 10]} />
      <SceneContent audioAnalyser={analyser} />
      <OrbitControls />
      <Effects audioAnalyser={analyser} />
    </Canvas>
  );
};

const SceneContent = ({ audioAnalyser }) => {
  const meshRef = useRef();

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[15, 64]} />
      <shaderMaterial
        uniforms={{
          uTime: { value: 0 },
          uAudio: { value: 0 },
        }}
        vertexShader={`
          varying vec2 vUv;
          varying float vDisp;
          uniform float uTime;
          uniform float uAudio;
          void main() {
            vUv = uv;
            vDisp = sin(position.x * 0.5 + uTime) * uAudio * 0.5;
            vec3 p = position + normal * vDisp;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          varying float vDisp;
          uniform float uTime;
          void main() {
            vec3 c = mix(vec3(0.0, 0.9, 1.0), vec3(0.7, 0.0, 1.0), vDisp + 0.5);
            gl_FragColor = vec4(c, 0.8);
          }
        `}
        wireframe
        transparent
      />
    </mesh>
  );
};

export default Scene;
