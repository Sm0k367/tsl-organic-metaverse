import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';

const AudioReactiveRigidBody = ({ audioAnalyser }) => {
  const rigidBodyRef = useRef();

  useFrame(() => {
    if (audioAnalyser && rigidBodyRef.current) {
      const dataArray = new Uint8Array(audioAnalyser.frequencyBinCount);
      audioAnalyser.getByteFrequencyData(dataArray);
      const audioLevel = dataArray.reduce((a, b) => a + b) / dataArray.length / 128;

      rigidBodyRef.current.applyImpulse({ x: 0, y: audioLevel * 5, z: 0 }, true);
    }
  });

  return (
    <RigidBody ref={rigidBodyRef} colliders="ball">
      <mesh position={[Math.random() * 10 - 5, 10, Math.random() * 10 - 5]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="red" />
      </mesh>
    </RigidBody>
  );
};

export default AudioReactiveRigidBody;
