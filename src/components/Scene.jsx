import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';

const Scene = ({ mediaFile }) => {
  const mountRef = useRef(null);
  const [audio, setAudio] = useState(null);

  useEffect(() => {
    if (mediaFile) {
      const newAudio = new Audio(URL.createObjectURL(mediaFile));
      setAudio(newAudio);
    }
  }, [mediaFile]);

  useEffect(() => {
    const currentMount = mountRef.current;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.z = 40;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    currentMount.appendChild(renderer.domElement);

    // Audio
    let analyser;
    if (audio) {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      analyser.fftSize = 256;
      audio.play();
    }

    // Geometry
    const geometry = new THREE.IcosahedronGeometry(15, 64);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAudio: { value: 0 },
      },
      vertexShader: `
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
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying float vDisp;
        uniform float uTime;
        void main() {
          vec3 c = mix(vec3(0.0, 0.9, 1.0), vec3(0.7, 0.0, 1.0), vDisp + 0.5);
          gl_FragColor = vec4(c, 0.8);
        }
      `,
      wireframe: true,
      transparent: true,
    });

    const singularity = new THREE.Mesh(geometry, material);
    scene.add(singularity);

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      const time = clock.getElapsedTime();
      let audioLevel = 0;

      if (analyser) {
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(dataArray);
        audioLevel = dataArray.reduce((a, b) => a + b) / dataArray.length / 128;
      }

      singularity.material.uniforms.uTime.value = time;
      singularity.material.uniforms.uAudio.value = audioLevel;
      singularity.rotation.y += 0.005 + (audioLevel * 0.05);

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      currentMount.removeChild(renderer.domElement);
      if (audio) {
        audio.pause();
      }
    };
  }, [audio]);

  return <div ref={mountRef} style={{ width: '100%', height: '100vh', position: 'absolute', top: 0, left: 0, zIndex: -1 }} />;
};

export default Scene;
