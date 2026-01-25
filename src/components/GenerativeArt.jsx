import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const GenerativeArt = ({ audioAnalyser }) => {
  const meshRef = useRef();

  const uniforms = useMemo(
    () => ({
      u_time: { value: 0 },
      u_audio: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    const { clock } = state;
    meshRef.current.material.uniforms.u_time.value = clock.getElapsedTime();

    if (audioAnalyser) {
      const dataArray = new Uint8Array(audioAnalyser.frequencyBinCount);
      audioAnalyser.getByteFrequencyData(dataArray);
      const audioLevel = dataArray.reduce((a, b) => a + b) / dataArray.length / 128;
      meshRef.current.material.uniforms.u_audio.value = audioLevel;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -20]}>
      <planeGeometry args={[50, 50, 128, 128]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={`
          uniform float u_time;
          uniform float u_audio;
          varying vec2 vUv;

          void main() {
            vUv = uv;
            vec3 pos = position;
            float audio = u_audio * 5.0;
            pos.z += sin(pos.x * 10.0 + u_time + audio) * sin(pos.y * 10.0 + u_time + audio) * 5.0;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `}
        fragmentShader={`
          uniform float u_time;
          uniform float u_audio;
          varying vec2 vUv;

          void main() {
            vec3 color = vec3(
              sin(vUv.x * 10.0 + u_time + u_audio * 5.0),
              cos(vUv.y * 10.0 + u_time + u_audio * 5.0),
              sin(vUv.x * vUv.y * 10.0 + u_time + u_audio * 5.0)
            );
            gl_FragColor = vec4(color, 1.0);
          }
        `}
      />
    </mesh>
  );
};

export default GenerativeArt;
