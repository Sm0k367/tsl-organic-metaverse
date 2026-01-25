import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';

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
    if (!meshRef.current || !meshRef.current.material) return;
    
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
    <RigidBody type="fixed" colliders={false}>
      <mesh ref={meshRef} position={[0, 0, -40]} rotation={[0, 0, 0]}>
        <planeGeometry args={[120, 80, 128, 128]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={`
            uniform float u_time;
            uniform float u_audio;
            varying vec2 vUv;
            varying float vElevation;

            void main() {
              vUv = uv;
              vec3 pos = position;
              
              // Create wave patterns
              float audio = u_audio * 8.0;
              float wave1 = sin(pos.x * 0.05 + u_time * 0.5 + audio) * 3.0;
              float wave2 = cos(pos.y * 0.05 + u_time * 0.3 + audio) * 3.0;
              float wave3 = sin((pos.x + pos.y) * 0.03 + u_time * 0.7) * 2.0;
              
              pos.z += wave1 + wave2 + wave3;
              vElevation = pos.z;
              
              gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
          `}
          fragmentShader={`
            uniform float u_time;
            uniform float u_audio;
            varying vec2 vUv;
            varying float vElevation;

            void main() {
              // Create flowing color gradients
              float audioBoost = u_audio * 2.0;
              
              vec3 deepBlue = vec3(0.0, 0.05, 0.15);
              vec3 cyan = vec3(0.0, 0.5, 0.8);
              vec3 purple = vec3(0.4, 0.0, 0.6);
              vec3 pink = vec3(0.8, 0.2, 0.5);
              
              float t1 = sin(vUv.x * 5.0 + u_time * 0.3 + audioBoost) * 0.5 + 0.5;
              float t2 = cos(vUv.y * 5.0 + u_time * 0.4 + audioBoost) * 0.5 + 0.5;
              float t3 = sin((vUv.x + vUv.y) * 3.0 + u_time * 0.5) * 0.5 + 0.5;
              
              vec3 color = mix(deepBlue, cyan, t1);
              color = mix(color, purple, t2 * 0.5);
              color = mix(color, pink, t3 * 0.3 * audioBoost);
              
              // Add elevation-based brightness
              color += vec3(0.1, 0.2, 0.3) * (vElevation * 0.05 + 0.5);
              
              gl_FragColor = vec4(color, 1.0);
            }
          `}
        />
      </mesh>
    </RigidBody>
  );
};

export default GenerativeArt;
