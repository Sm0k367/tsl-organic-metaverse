import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics, RigidBody } from '@react-three/rapier';

const PhysicsScene = () => {
  return (
    <Canvas style={{ position: 'absolute', top: 0, left: 0, zIndex: -3 }}>
      <Physics>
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
    </Canvas>
  );
};

export default PhysicsScene;
