import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

let scene, camera, renderer, composer, controls;
let icosphere, particles;
let audio, analyser, dataArray, audioContext;
let mouse = new THREE.Vector2(0, 0);

// --- MODERNIZED SHADERS (GLSL 3) ---

const vertexShader = `
#version 300 es
precision mediump float;

uniform float u_time;
uniform float u_audio_freq;
uniform vec2 u_mouse;

out float v_noise;
out vec3 v_position;

// Perlin noise function (snoise)
vec3 mod289(vec3 x) { return x - floor(x * (1.e0 / 289.e0)) * 289.e0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.e0 / 289.e0)) * 289.e0; }
vec4 permute(vec4 x) { return mod289(((x*34.e0)+1.e0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159e0 - 0.85373472095314e0 * r; }
float snoise(vec3 v) {
    const vec2 C = vec2(1.e0/6.e0, 1.e0/3.e0);
    const vec4 D = vec4(0.e0, 0.5e0, 1.e0, 2.e0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.e0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
        i.z + vec4(0.e0, i1.z, i2.z, 1.e0))
        + i.y + vec4(0.e0, i1.y, i2.y, 1.e0))
        + i.x + vec4(0.e0, i1.x, i2.x, 1.e0));
    float n_ = 0.142857142857e0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.e0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.e0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.e0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.e0 + 1.e0;
    vec4 s1 = floor(b1) * 2.e0 + 1.e0;
    vec4 sh = -step(h, vec4(0.e0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6e0 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.e0);
    m = m * m;
    return 42.e0 * dot(m*m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

// Fractal Brownian Motion (fbm)
float fbm(vec3 p) {
    float value = 0.e0;
    float amplitude = 0.5e0;
    for (int i = 0; i < 4; i++) {
        value += amplitude * snoise(p);
        p *= 2.e0;
        amplitude *= 0.5e0;
    }
    return value;
}

void main() {
    v_position = position;
    float noise = fbm(position * 3.e0 + u_time * 0.2e0);
    v_noise = noise;

    float audio_effect = u_audio_freq * 0.2e0;

    vec3 newPosition = position + normal * (noise * 0.1e0 + audio_effect);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.e0);
}
`;

const fragmentShader = `
#version 300 es
precision mediump float;

uniform float u_time;
uniform vec3 cameraPosition;

in float v_noise;
in vec3 v_position;

out vec4 out_FragColor;

// Perlin noise function (snoise) - needed for wispy texture
vec3 mod289(vec3 x) { return x - floor(x * (1.e0 / 289.e0)) * 289.e0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.e0 / 289.e0)) * 289.e0; }
vec4 permute(vec4 x) { return mod289(((x*34.e0)+1.e0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159e0 - 0.85373472095314e0 * r; }
float snoise(vec3 v) {
    const vec2 C = vec2(1.e0/6.e0, 1.e0/3.e0);
    const vec4 D = vec4(0.e0, 0.5e0, 1.e0, 2.e0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.e0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
        i.z + vec4(0.e0, i1.z, i2.z, 1.e0))
        + i.y + vec4(0.e0, i1.y, i2.y, 1.e0))
        + i.x + vec4(0.e0, i1.x, i2.x, 1.e0));
    float n_ = 0.142857142857e0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.e0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.e0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.e0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.e0 + 1.e0;
    vec4 s1 = floor(b1) * 2.e0 + 1.e0;
    vec4 sh = -step(h, vec4(0.e0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6e0 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.e0);
    m = m * m;
    return 42.e0 * dot(m*m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm(vec3 p) {
    float value = 0.e0;
    float amplitude = 0.5e0;
    for (int i = 0; i < 6; i++) {
        value += amplitude * snoise(p);
        p *= 2.e0;
        amplitude *= 0.5e0;
    }
    return value;
}

void main() {
    vec3 color_cyan = vec3(0.e0, 0.9e0, 1.e0);
    vec3 color_purple = vec3(0.6e0, 0.e0, 1.e0);

    float noise = fbm(v_position * 5.e0 + u_time * 0.5e0);
    
    vec3 color = mix(color_cyan, color_purple, v_position.x + 0.5e0);
    color += noise * 0.2e0;

    vec3 view_dir = normalize(cameraPosition - v_position);
    vec3 normal = normalize(v_position);
    float fresnel = 1.e0 - dot(view_dir, normal);
    fresnel = pow(fresnel, 3.e0);

    out_FragColor = vec4(color + fresnel * 0.8e0, 1.e0);
}
`;

const particleVertexShader = `
#version 300 es
precision mediump float;

uniform float u_time;
in vec3 color;
out vec3 v_color;

void main() {
    v_color = color;
    vec3 pos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = 2.0;
}
`;

const particleFragmentShader = `
#version 300 es
precision mediump float;

in vec3 v_color;
out vec4 out_FragColor;

void main() {
    float strength = distance(gl_PointCoord, vec2(0.5));
    strength = 1.0 - step(0.5, strength);
    out_FragColor = vec4(v_color, strength);
}
`;


function init() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 3;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // Post-processing
    const renderScene = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
    bloomPass.threshold = 0.2;
    bloomPass.strength = 1.8;
    bloomPass.radius = 1.0;

    composer = new EffectComposer(renderer);
    composer.addPass(renderScene);
    composer.addPass(bloomPass);

    // Icosahedron
    const geometry = new THREE.IcosahedronGeometry(1, 128);
    const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
            u_time: { value: 0.0 },
            u_audio_freq: { value: 0.0 },
            u_mouse: { value: new THREE.Vector2(0, 0) },
            cameraPosition: { value: camera.position }
        }
    });
    icosphere = new THREE.Mesh(geometry, material);
    scene.add(icosphere);

    // Branding Particles from Canvas
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1024;
    canvas.height = 256;
    
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, '#00e5ff'); // Cyan
    gradient.addColorStop(0.5, '#ff00ff'); // Magenta
    gradient.addColorStop(1, '#ff4d00'); // Orange
    
    ctx.fillStyle = gradient;
    ctx.font = '120px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Epic Tech AI', canvas.width / 2, canvas.height / 2);
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const particlePositions = [];
    const particleColors = [];
    for (let y = 0; y < imageData.height; y += 4) { // Reduced density
        for (let x = 0; x < imageData.width; x += 4) { // Reduced density
            const alpha = imageData.data[(y * imageData.width + x) * 4 + 3];
            if (alpha > 128) {
                particlePositions.push(
                    (x / imageData.width - 0.5) * 6,
                    -(y / imageData.height - 0.5) * 1.5,
                    (Math.random() - 0.5) * 0.5
                );
                const r = imageData.data[(y * imageData.width + x) * 4] / 255;
                const g = imageData.data[(y * imageData.width + x) * 4 + 1] / 255;
                const b = imageData.data[(y * imageData.width + x) * 4 + 2] / 255;
                particleColors.push(r, g, b);
            }
        }
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('color', new THREE.Float32BufferAttribute(particleColors, 3));
    
    const particleMaterial = new THREE.ShaderMaterial({
        vertexShader: particleVertexShader,
        fragmentShader: particleFragmentShader,
        uniforms: {
            u_time: { value: 0.0 }
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        vertexColors: true
    });

    particles = new THREE.Points(particleGeometry, particleMaterial);
    particles.position.z = 1;
    scene.add(particles);


    window.addEventListener('resize', onWindowResize, false);
    window.addEventListener('mousemove', onMouseMove, false);

    document.getElementById('start-btn').addEventListener('click', () => {
        document.getElementById('start-container').style.display = 'none';
        document.getElementById('canvas-container').style.opacity = 1;
        setupAudio();
    });
}

function setupAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    audioContext.resume().then(() => {
        if (!audio) {
            audio = document.getElementById('audio');
            audio.play();
            const source = audioContext.createMediaElementSource(audio);
            analyser = audioContext.createAnalyser();
            source.connect(analyser);
            analyser.connect(audioContext.destination);
            analyser.fftSize = 256;
            const bufferLength = analyser.frequencyBinCount;
            dataArray = new Uint8Array(bufferLength);
        }
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

function animate() {
    requestAnimationFrame(animate);
    const time = performance.now() * 0.001;

    if (analyser) {
        analyser.getByteFrequencyData(dataArray);
        const overallAvg = dataArray.reduce((a, b) => a + b) / dataArray.length;
        icosphere.material.uniforms.u_audio_freq.value = overallAvg / 255;
    }

    icosphere.material.uniforms.u_time.value = time;
    
    if (particles) {
        particles.material.uniforms.u_time.value = time;
    }

    controls.update();
    composer.render();
}

init();
animate();