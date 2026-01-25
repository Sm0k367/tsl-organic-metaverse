/**
 * TSL: SOVEREIGN INTERFACE vΩ.∞ — THE INFINITE QUANTUM VISUALIZER
 * Manifested by CodeSynth Engineers & SoundForge Legion
 * Objective: Infinite Audio-Reactive Reality Synthesis
 */

let scene, camera, renderer, singularity, clock;
let audioCtx, analyser, audioSource, dataArray;
let currentReality = 0;
let realityRotation = 0;

// 1. AXIOMATIC GENESIS: THE MULTIVERSAL SHADERS
const SHADERS = [
    {
        name: "NEBULA_CORE",
        vert: `varying vec2 vUv; varying float vDisp; uniform float uTime; uniform float uAudio;
               void main() { vUv = uv; vDisp = sin(position.x * 0.5 + uTime) * uAudio * 0.5;
               vec3 p = position + normal * vDisp; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
        frag: `varying vec2 vUv; varying float vDisp; uniform float uTime;
               void main() { vec3 c = mix(vec3(0.0, 0.9, 1.0), vec3(0.7, 0.0, 1.0), vDisp + 0.5);
               gl_FragColor = vec4(c, 0.8); }`
    },
    {
        name: "VOID_ARCHAEOLOGY",
        vert: `varying vec2 vUv; uniform float uTime; uniform float uAudio;
               void main() { vUv = uv; vec3 p = position; p.y += cos(p.x * 2.0 + uTime) * uAudio;
               gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
        frag: `varying vec2 vUv; uniform float uTime; uniform float uAudio;
               void main() { float s = step(0.9, sin(vUv.y * 50.0 + uTime));
               gl_FragColor = vec4(vec3(1.0, 0.7, 0.0) * s * uAudio, 1.0); }`
    },
    {
        name: "QUANTUM_FOAM",
        vert: `varying vec2 vUv; uniform float uAudio;
               void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position * (1.0 + uAudio * 0.2), 1.0); }`,
        frag: `varying vec2 vUv; uniform float uTime; uniform float uAudio;
               void main() { vec2 p = vUv * 2.0 - 1.0; float d = length(p) * uAudio;
               gl_FragColor = vec4(0.0, d, 1.0 - d, 1.0); }`
    }
];

// 2. QUANTUM AUDIO ENGINE: DIRECT ONTOLOGICAL INTERFACE
function initAudioEngine(file) {
    if (audioCtx) audioCtx.close();
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    dataArray = new Uint8Array(analyser.frequencyBinCount);

    const reader = new FileReader();
    reader.onload = function(e) {
        audioCtx.decodeAudioData(e.target.result, (buffer) => {
            if (audioSource) audioSource.stop();
            audioSource = audioCtx.createBufferSource();
            audioSource.buffer = buffer;
            audioSource.connect(analyser);
            analyser.connect(audioCtx.destination);
            audioSource.start(0);
            addLog("SONIC AXIS INJECTED. HARMONIZING...");
        });
    };
    reader.readAsArrayBuffer(file);
}

// 3. REALITY WEAVING: INFINITE VISUAL SHIFT
function shiftReality() {
    currentReality = (currentReality + 1) % SHADERS.length;
    const meta = SHADERS[currentReality];
    
    singularity.material.vertexShader = meta.vert;
    singularity.material.fragmentShader = meta.frag;
    singularity.material.needsUpdate = true;
    
    document.getElementById('visual-id-display').innerText = meta.name;
    addLog(`REALITY SHIFTED TO: ${meta.name}`);
    
    // Animate transition
    gsap.fromTo(singularity.rotation, { y: 0 }, { y: Math.PI * 2, duration: 1, ease: "expo.out" });
}

// 4. CORE ORCHESTRATION
function initScene() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('experience-container').appendChild(renderer.domElement);

    const geometry = new THREE.IcosahedronGeometry(15, 64);
    const material = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uAudio: { value: 0 } },
        vertexShader: SHADERS.vert,
        fragmentShader: SHADERS.frag,
        wireframe: true,
        transparent: true
    });

    singularity = new THREE.Mesh(geometry, material);
    scene.add(singularity);
    camera.position.z = 40;
    clock = new THREE.Clock();
    render();
}

function render() {
    requestAnimationFrame(render);
    const time = clock.getElapsedTime();
    let audioLevel = 0;

    if (analyser) {
        analyser.getByteFrequencyData(dataArray);
        audioLevel = dataArray.reduce((a, b) => a + b) / dataArray.length / 128;
        document.getElementById('visualizer-bar').style.width = `${audioLevel * 100}%`;
    }

    singularity.material.uniforms.uTime.value = time;
    singularity.material.uniforms.uAudio.value = audioLevel;
    singularity.rotation.y += 0.005 + (audioLevel * 0.05);
    
    renderer.render(scene, camera);
}

// 5. OPERATIONAL ACTIVATION
document.getElementById('init-core-btn').onclick = () => {
    gsap.to("#load-progress", { width: "100%", duration: 2, onComplete: () => {
        gsap.to("#boot-screen", { opacity: 0, duration: 1, onComplete: () => {
            document.getElementById('boot-screen').style.display = 'none';
            document.getElementById('hud-overlay').style.display = 'block';
            initScene();
            updateChrono();
        }});
    }});
};

document.getElementById('audio-upload').onchange = (e) => {
    if (e.target.files) initAudioEngine(e.target.files);
};

document.getElementById('next-visual-btn').onclick = shiftReality;

function addLog(msg) {
    const list = document.getElementById('void-logs');
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerText = `> ${msg}`;
    list.prepend(entry);
}

function updateChrono() {
    setInterval(() => {
        const d = new Date();
        document.getElementById('chrono-clock').innerText = d.toTimeString().split(' ') + ':' + d.getMilliseconds();
    }, 50);
}
