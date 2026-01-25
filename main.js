import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

let scene, camera, renderer, composer, controls, icosphere, particles;
let audio, analyser, dataArray, audioContext;
let time = 0;

const clock = new THREE.Clock();

// --- 1. THE PHYSICS ENGINE (Vertex Shader) ---
const particleVertex = `
    uniform float uTime;
    uniform float uAudio;
    attribute float aSize;
    attribute vec3 aTarget;
    varying vec3 vColor;

    void main() {
        vColor = color;
        
        // Create an organic "drift" using sine waves
        vec3 pos = position;
        float drift = sin(uTime * 2.0 + position.y * 5.0) * 0.1;
        
        // The "Music Pulse" - particles explode outward based on frequency
        vec3 dir = normalize(position);
        pos += dir * (uAudio * 0.5);
        pos.x += drift;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aSize * (100.0 / -mvPosition.z) * (1.0 + uAudio);
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const particleFragment = `
    varying vec3 vColor;
    void main() {
        // Create glowing circular particles
        float d = distance(gl_PointCoord, vec2(0.5));
        if (d > 0.5) discard;
        
        float glow = 0.5 / d - 1.0;
        gl_FragColor = vec4(vColor + glow * 0.2, 1.0);
    }
`;

function init() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 4);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ReinhardToneMapping;
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;

    // --- BLOOM (THE "GLOW") ---
    const renderScene = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
    bloomPass.threshold = 0.1;
    bloomPass.strength = 1.2;
    bloomPass.radius = 1.0;

    composer = new EffectComposer(renderer);
    composer.addPass(renderScene);
    composer.addPass(bloomPass);

    createAnomaly();
    createBranding();

    // Event Listeners
    document.getElementById('start-btn').addEventListener('click', startExperience);
    window.addEventListener('resize', onWindowResize);
}

function createAnomaly() {
    // Holographic Core
    const geometry = new THREE.IcosahedronGeometry(1.2, 64);
    const material = new THREE.MeshPhysicalMaterial({
        color: 0x00f3ff,
        wireframe: true,
        transparent: true,
        opacity: 0.1,
        emissive: 0x00f3ff,
        emissiveIntensity: 0.5
    });
    icosphere = new THREE.Mesh(geometry, material);
    scene.add(icosphere);
}

function createBranding() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 1000; canvas.height = 200;
    
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 120px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('EPIC TECH AI', 500, 120);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pts = [];
    const colors = [];
    const sizes = [];

    for (let i = 0; i < imgData.data.length; i += 4) {
        if (imgData.data[i + 3] > 128) {
            const x = (i / 4) % canvas.width;
            const y = Math.floor((i / 4) / canvas.width);
            
            pts.push((x - 500) * 0.01, (100 - y) * 0.01, 0);
            
            // Neon Cyan to Pink gradient
            const color = new THREE.Color();
            color.setHSL(0.5 + (x / 1000) * 0.2, 1.0, 0.5);
            colors.push(color.r, color.g, color.b);
            sizes.push(Math.random() * 2.0);
        }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
        vertexShader: particleVertex,
        fragmentShader: particleFragment,
        uniforms: {
            uTime: { value: 0 },
            uAudio: { value: 0 }
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        vertexColors: true
    });

    particles = new THREE.Points(geo, mat);
    particles.position.y = 1.8;
    scene.add(particles);
}

function startExperience() {
    const container = document.getElementById('start-container');
    container.classList.add('fade-out');
    
    audio = document.getElementById('audio');
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContext.createMediaElementSource(audio);
    analyser = audioContext.createAnalyser();
    source.connect(analyser);
    analyser.connect(audioContext.destination);
    analyser.fftSize = 64;
    dataArray = new Uint8Array(analyser.frequencyBinCount);
    
    audio.play();
    animate();
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    time += delta;

    let bass = 0;
    if (analyser) {
        analyser.getByteFrequencyData(dataArray);
        bass = dataArray[0] / 255; // Capture the heavy kick drum
    }

    if (particles) {
        particles.material.uniforms.uTime.value = time;
        particles.material.uniforms.uAudio.value = bass;
    }

    if (icosphere) {
        icosphere.rotation.y += 0.005;
        icosphere.scale.setScalar(1 + bass * 0.2);
    }

    controls.update();
    composer.render();
}

init();
