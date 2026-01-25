import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const SceneContent = ({ audioAnalyser }) => {
  const meshRef = useRef();

  useFrame((state) => {
    if (!meshRef.current || !meshRef.current.material) return;
    
    const { clock } = state;
    meshRef.current.material.uniforms.uTime.value = clock.getElapsedTime();

    // Gentle rotation
    meshRef.current.rotation.x += 0.002;
    meshRef.current.rotation.y += 0.003;

    if (audioAnalyser) {
      const dataArray = new Uint8Array(audioAnalyser.frequencyBinCount);
      audioAnalyser.getByteFrequencyData(dataArray);
      const audioLevel = dataArray.reduce((a, b) => a + b) / dataArray.length / 128;
      meshRef.current.material.uniforms.uAudio.value = audioLevel;
    }
  });

  return (
    <mesh ref={meshRef} scale={1}>
      <icosahedronGeometry args={[12, 64]} />
      <shaderMaterial
        uniforms={{
          uTime: { value: 0 },
          uAudio: { value: 0 },
        }}
        vertexShader={`
          varying vec2 vUv;
          varying vec3 vNormal;
          varying float vDisp;
          uniform float uTime;
          uniform float uAudio;
          
          // Simplex noise function
          vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
          vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
          vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
          vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
          
          float snoise(vec3 v) {
            const vec2 C = vec2(1.0/6.0, 1.0/3.0);
            const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
            vec3 i  = floor(v + dot(v, C.yyy));
            vec3 x0 = v - i + dot(i, C.xxx);
            vec3 g = step(x0.yzx, x0.xyz);
            vec3 l = 1.0 - g;
            vec3 i1 = min(g.xyz, l.zxy);
            vec3 i2 = max(g.xyz, l.zxy);
            vec3 x1 = x0 - i1 + C.xxx;
            vec3 x2 = x0 - i2 + C.yyy;
            vec3 x3 = x0 - D.yyy;
            i = mod289(i);
            vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
              + i.y + vec4(0.0, i1.y, i2.y, 1.0))
              + i.x + vec4(0.0, i1.x, i2.x, 1.0));
            float n_ = 0.142857142857;
            vec3 ns = n_ * D.wyz - D.xzx;
            vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
            vec4 x_ = floor(j * ns.z);
            vec4 y_ = floor(j - 7.0 * x_);
            vec4 x = x_ *ns.x + ns.yyyy;
            vec4 y = y_ *ns.x + ns.yyyy;
            vec4 h = 1.0 - abs(x) - abs(y);
            vec4 b0 = vec4(x.xy, y.xy);
            vec4 b1 = vec4(x.zw, y.zw);
            vec4 s0 = floor(b0)*2.0 + 1.0;
            vec4 s1 = floor(b1)*2.0 + 1.0;
            vec4 sh = -step(h, vec4(0.0));
            vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
            vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
            vec3 p0 = vec3(a0.xy, h.x);
            vec3 p1 = vec3(a0.zw, h.y);
            vec3 p2 = vec3(a1.xy, h.z);
            vec3 p3 = vec3(a1.zw, h.w);
            vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
            p0 *= norm.x;
            p1 *= norm.y;
            p2 *= norm.z;
            p3 *= norm.w;
            vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
            m = m * m;
            return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
          }
          
          void main() {
            vUv = uv;
            vNormal = normal;
            
            // Create organic displacement using noise
            float noise1 = snoise(position * 0.15 + uTime * 0.3);
            float noise2 = snoise(position * 0.3 + uTime * 0.5);
            float noise3 = snoise(position * 0.05 + uTime * 0.1);
            
            // Audio-reactive displacement
            float audioBoost = 1.0 + uAudio * 3.0;
            vDisp = (noise1 * 0.5 + noise2 * 0.3 + noise3 * 0.2) * audioBoost;
            
            vec3 p = position + normal * vDisp * 2.0;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          varying vec3 vNormal;
          varying float vDisp;
          uniform float uTime;
          uniform float uAudio;
          
          void main() {
            // Dynamic color based on displacement and time
            vec3 color1 = vec3(0.0, 0.9, 1.0);   // Cyan
            vec3 color2 = vec3(0.7, 0.0, 1.0);   // Purple
            vec3 color3 = vec3(1.0, 0.3, 0.5);   // Pink
            vec3 color4 = vec3(0.0, 1.0, 0.5);   // Green
            
            float t = sin(uTime * 0.5) * 0.5 + 0.5;
            float audioColor = uAudio * 2.0;
            
            vec3 baseColor = mix(color1, color2, vDisp * 0.5 + 0.5);
            baseColor = mix(baseColor, color3, sin(vUv.x * 10.0 + uTime) * 0.3 + audioColor * 0.2);
            baseColor = mix(baseColor, color4, cos(vUv.y * 10.0 + uTime) * 0.2);
            
            // Add glow effect
            float fresnel = pow(1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
            baseColor += fresnel * vec3(0.3, 0.5, 1.0) * (1.0 + uAudio);
            
            gl_FragColor = vec4(baseColor, 0.9);
          }
        `}
        wireframe
        transparent
        side={2}
      />
    </mesh>
  );
};

export default SceneContent;
