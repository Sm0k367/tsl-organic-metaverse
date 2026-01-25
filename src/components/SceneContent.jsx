import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const SceneContent = ({ audioAnalyser }) => {
  const meshRef = useRef();

  useFrame((state) => {
    const { clock } = state;
    meshRef.current.material.uniforms.uTime.value = clock.getElapsedTime();

    if (audioAnalyser) {
      const dataArray = new Uint8Array(audioAnalyser.frequencyBinCount);
      audioAnalyser.getByteFrequencyData(dataArray);
      const audioLevel = dataArray.reduce((a, b) => a + b) / dataArray.length / 128;
      meshRef.current.material.uniforms.uAudio.value = audioLevel;
    }
  });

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

export default SceneContent;
