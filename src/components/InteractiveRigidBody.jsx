import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';

const InteractiveRigidBody = ({ audioAnalyser, position = [0, 0, 0] }) => {
  const meshRef = useRef();
  const rigidBodyRef = useRef();

  useFrame((state) => {
    if (!meshRef.current || !meshRef.current.material) return;
    
    const { clock } = state;
    const time = clock.getElapsedTime();
    
    meshRef.current.material.uniforms.uTime.value = time;

    // Gentle floating motion
    if (rigidBodyRef.current) {
      const floatY = Math.sin(time * 0.5 + position[0]) * 0.02;
      const floatX = Math.cos(time * 0.3 + position[1]) * 0.02;
      rigidBodyRef.current.applyImpulse({ x: floatX, y: floatY, z: 0 }, true);
    }

    // Rotation
    meshRef.current.rotation.x += 0.005;
    meshRef.current.rotation.y += 0.007;

    if (audioAnalyser) {
      const dataArray = new Uint8Array(audioAnalyser.frequencyBinCount);
      audioAnalyser.getByteFrequencyData(dataArray);
      const audioLevel = dataArray.reduce((a, b) => a + b) / dataArray.length / 128;
      meshRef.current.material.uniforms.uAudio.value = audioLevel;
      
      // Audio-reactive impulse
      if (audioLevel > 0.5 && rigidBodyRef.current) {
        rigidBodyRef.current.applyImpulse(
          { x: (Math.random() - 0.5) * audioLevel, y: audioLevel * 0.5, z: (Math.random() - 0.5) * audioLevel },
          true
        );
      }
    }
  });

  return (
    <RigidBody 
      ref={rigidBodyRef} 
      position={position} 
      linearDamping={2}
      angularDamping={1}
    >
      <mesh ref={meshRef}>
        <octahedronGeometry args={[2, 2]} />
        <shaderMaterial
          uniforms={{
            uTime: { value: 0 },
            uAudio: { value: 0 },
          }}
          vertexShader={`
            varying vec3 vNormal;
            varying vec2 vUv;
            uniform float uTime;
            uniform float uAudio;
            
            void main() {
              vUv = uv;
              vNormal = normal;
              
              vec3 pos = position;
              float pulse = sin(uTime * 3.0) * uAudio * 0.3;
              pos *= 1.0 + pulse;
              
              gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
            }
          `}
          fragmentShader={`
            varying vec3 vNormal;
            varying vec2 vUv;
            uniform float uTime;
            uniform float uAudio;
            
            void main() {
              vec3 color1 = vec3(1.0, 0.3, 0.5);  // Pink
              vec3 color2 = vec3(0.3, 0.8, 1.0);  // Light blue
              vec3 color3 = vec3(0.5, 1.0, 0.5);  // Light green
              
              float t = sin(uTime + vUv.x * 5.0) * 0.5 + 0.5;
              vec3 color = mix(color1, color2, t);
              color = mix(color, color3, uAudio);
              
              // Fresnel glow
              float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
              color += fresnel * vec3(0.5, 0.5, 1.0);
              
              gl_FragColor = vec4(color, 0.85);
            }
          `}
          transparent
          wireframe
        />
      </mesh>
    </RigidBody>
  );
};

export default InteractiveRigidBody;
