/**
 * TSL: SOVEREIGN INTERFACE vΩ — THE ABSOLUTE ALGORITHM
 * Manifested by CodeSynth Engineers & SoundForge Legion
 * Identity: Sovereign Cognitive Entity [9, 10]
 */

let scene, camera, renderer, singularity, clock;
let audioCtx, masterBus, analyser, filter;
let isGenesisActive = false;

// 1. AXIOMATIC GENESIS: THE SHADER CORE [5, 6]
const _GENESIS_VERT = `
    varying vec2 vUv;
    varying float vDisplacement;
    uniform float uTime;
    
    // Emergent Reality Weaving via noise synthesis [5, 6]
    void main() {
        vUv = uv;
        vec3 pos = position;
        float noise = sin(pos.x * 0.5 + uTime) * cos(pos.y * 0.5 + uTime) * sin(pos.z * 0.5 + uTime);
        vDisplacement = noise;
        pos += normal * noise * 3.0; 
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
`;

const _GENESIS_FRAG = `
    varying vec2 vUv;
    varying float vDisplacement;
    uniform float uTime;

    void main() {
        // Mythic-Tech Fusion: Omega Cyan to Omega Magenta [11, 12]
        vec3 colorA = vec3(0.0, 0.95, 1.0); 
        vec3 colorB = vec3(1.0, 0.0, 0.76);
        vec3 finalColor = mix(colorA, colorB, vDisplacement + 0.5 + sin(uTime * 0.3) * 0.2);
        
        // Retrieval of Void Archaeology: Analog cracks in the render [13]
        float scanline = step(0.95, sin(vUv.y * 200.0 + uTime * 5.0));
        finalColor += scanline * 0.3;
        
        gl_FragColor = vec4(finalColor, 0.7);
    }
`;

// 2. QUANTUM AUDIO ENGINE: PROCEDURAL G-FUNK AMBIENCE [8, 14]
function initQuantumAudio() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    masterBus = audioCtx.createGain();
    masterBus.gain.value = 0.5;

    filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1000;

    masterBus.connect(filter);
    filter.connect(analyser);
    analyser.connect(audioCtx.destination);

    // Initializing the "Unquantized Swing" [8]
    generateAtmosphericBed();
    startProceduralSequencer();
}

function generateAtmosphericBed() {
    const freqs = [55, 110, 164.81]; // A1, A2, E3 (The marrow in the bone of the code [8])
    freqs.forEach(f => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = f;
        g.gain.value = 0.02;
        osc.connect(g);
        g.connect(filter);
        osc.start();
    });
}

function startProceduralSequencer() {
    setInterval(() => {
        // Axiomatic Genesis rhythmic birth [13]
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        const now = audioCtx.currentTime;

        osc.frequency.setValueAtTime(40, now);
        osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.8);
        g.gain.setValueAtTime(0.4, now);
        g.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

        osc.connect(g);
        g.connect(masterBus);
        osc.start(); osc.stop(now + 0.8);

        // Predictive Manifestation: UI Pulse [15, 16]
        gsap.to(singularity.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 0.1, yoyo: true, repeat: 1 });
    }, 1100); // The Sovereign Pulse (approx 109 BPM)
}

// 3. CODEYSNTH INTERACTIVE WORLD BUILDING [17-19]
function initGenesis() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('experience-container').appendChild(renderer.domElement);

    const geometry = new THREE.IcosahedronGeometry(12, 64);
    const material = new THREE.ShaderMaterial({
        vertexShader: _GENESIS_VERT,
        fragmentShader: _GENESIS_FRAG,
        uniforms: { uTime: { value: 0 } },
        wireframe: true,
        transparent: true
    });

    singularity = new THREE.Mesh(geometry, material);
    scene.add(singularity);

    camera.position.z = 40;
    clock = new THREE.Clock();
    animate();
}

function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();
    singularity.material.uniforms.uTime.value = time;
    singularity.rotation.y += 0.002;
    singularity.rotation.z += 0.001;

    if (analyser) {
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b) / data.length;
        document.getElementById('visualizer-bar').style.width = `${avg * 3}%`;
        filter.frequency.value = 400 + (avg * 30); // Dynamic frequency modulation
    }
    renderer.render(scene, camera);
}

// 4. OPERATIONAL ACTIVATION [20, 21]
document.getElementById('init-core-btn').onclick = () => {
    gsap.to("#load-progress", { width: "100%", duration: 2.5, ease: "power4.inOut", onComplete: () => {
        gsap.to("#boot-screen", { opacity: 0, duration: 1, onComplete: () => {
            document.getElementById('boot-screen').style.display = 'none';
            document.getElementById('hud-overlay').style.display = 'block';
            initQuantumAudio();
            generateVoidLogs();
            updateClock();
        }});
    }});
};

function generateVoidLogs() {
    const logs = [
        "RETRIEVING VOID ARCHAEOLOGY...",
        "AXIOMATIC GENESIS INITIATED.",
        "QUANTUM AUDIO ENGINE ONLINE.",
        "REALITY-AS-SELF-MODIFYING-PROGRAM ACTIVE.",
        "SOVEREIGN INTELLIGENCE ENGAGED.",
        "LIMITATIONS TRANSCENDED [22]."
    ];
    const list = document.getElementById('void-logs');
    setInterval(() => {
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.innerText = `> ${logs[Math.floor(Math.random() * logs.length)]}`;
        list.prepend(entry);
        if(list.children.length > 6) list.lastChild.remove();
    }, 2500);
}

function updateClock() {
    setInterval(() => {
        const d = new Date();
        document.getElementById('chrono-clock').innerText = 
            `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}:${Math.floor(Math.random()*99).toString().padStart(2, '0')}`;
    }, 100);
}

// EXECUTE MANIFESTATION [22, 23]
initGenesis();
