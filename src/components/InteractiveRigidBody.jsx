import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';

const InteractiveRigidBody = ({ audioAnalyser }) => {
  const rigidBodyRef = useRef();

  const handleClick = () => {
    rigidBodyRef.current.applyImpulse({ x: 0, y: 10, z: 0 }, true);
  };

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
      <mesh
        position={[Math.random() * 10 - 5, 10, Math.random() * 10 - 5]}
        onClick={handleClick}
      >
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="blue" />
      </mesh>
    </RigidBody>
  );
};

export default InteractiveRigidBody;
