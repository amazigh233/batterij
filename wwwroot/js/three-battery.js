import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

let scene, camera, renderer, battery, animationId;

export function initBatteryScene(canvasId) {
    const container = document.getElementById(canvasId);
    if (!container) return;

    // Scene
    scene = new THREE.Scene();

    // Camera
    camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 0.5, 4);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(3, 5, 4);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const greenLight = new THREE.PointLight(0x10B981, 2, 10);
    greenLight.position.set(-2, 1, 3);
    scene.add(greenLight);

    const blueLight = new THREE.PointLight(0x3b82f6, 1.5, 10);
    blueLight.position.set(2, -1, 2);
    scene.add(blueLight);

    // Create procedural battery model (Tesla Powerwall-inspired)
    createBatteryModel();

    // Glowing particles
    createParticles();

    // Handle resize
    window.addEventListener('resize', onWindowResize);

    // Mouse interaction
    let mouseX = 0, mouseY = 0;
    container.addEventListener('mousemove', (event) => {
        const rect = container.getBoundingClientRect();
        mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    });

    // Animation loop
    function animate() {
        animationId = requestAnimationFrame(animate);

        if (battery) {
            // Floating animation
            battery.position.y = Math.sin(Date.now() * 0.001) * 0.1;
            // Slow auto-rotation
            battery.rotation.y += 0.003;
            // Mouse interaction - subtle tilt
            battery.rotation.x = THREE.MathUtils.lerp(battery.rotation.x, mouseY * 0.1, 0.05);
            battery.rotation.z = THREE.MathUtils.lerp(battery.rotation.z, -mouseX * 0.05, 0.05);
        }

        // Animate particles
        const particles = scene.getObjectByName('particles');
        if (particles) {
            particles.rotation.y += 0.0005;
            const positions = particles.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] += Math.sin(Date.now() * 0.001 + i) * 0.001;
            }
            particles.geometry.attributes.position.needsUpdate = true;
        }

        renderer.render(scene, camera);
    }

    animate();
}

function createBatteryModel() {
    battery = new THREE.Group();

    // Main body - tall rounded rectangle (Powerwall-like)
    const bodyGeometry = new THREE.BoxGeometry(1.6, 2.2, 0.35, 4, 4, 4);
    // Round the edges
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x1a1a2e,
        metalness: 0.7,
        roughness: 0.2,
        clearcoat: 0.8,
        clearcoatRoughness: 0.1,
        reflectivity: 0.5,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    battery.add(body);

    // Front panel (slightly inset, lighter color)
    const panelGeometry = new THREE.BoxGeometry(1.4, 2.0, 0.02);
    const panelMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x2d2d44,
        metalness: 0.5,
        roughness: 0.3,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
    });
    const panel = new THREE.Mesh(panelGeometry, panelMaterial);
    panel.position.z = 0.18;
    battery.add(panel);

    // LED indicator strip (glowing green)
    const ledGeometry = new THREE.BoxGeometry(0.8, 0.04, 0.01);
    const ledMaterial = new THREE.MeshBasicMaterial({
        color: 0x10B981,
        transparent: true,
        opacity: 0.9,
    });
    const led = new THREE.Mesh(ledGeometry, ledMaterial);
    led.position.set(0, -0.7, 0.2);
    battery.add(led);

    // LED glow
    const glowGeometry = new THREE.BoxGeometry(0.85, 0.08, 0.01);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x10B981,
        transparent: true,
        opacity: 0.3,
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.set(0, -0.7, 0.21);
    battery.add(glow);

    // Logo area (subtle label)
    const logoGeometry = new THREE.PlaneGeometry(0.6, 0.15);
    const logoMaterial = new THREE.MeshBasicMaterial({
        color: 0x10B981,
        transparent: true,
        opacity: 0.6,
    });
    const logo = new THREE.Mesh(logoGeometry, logoMaterial);
    logo.position.set(0, 0.5, 0.2);
    battery.add(logo);

    // Side accents
    const accentGeometry = new THREE.BoxGeometry(0.02, 2.2, 0.35);
    const accentMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x10B981,
        metalness: 0.8,
        roughness: 0.2,
        emissive: 0x10B981,
        emissiveIntensity: 0.2,
    });
    const leftAccent = new THREE.Mesh(accentGeometry, accentMaterial);
    leftAccent.position.x = -0.81;
    battery.add(leftAccent);

    const rightAccent = leftAccent.clone();
    rightAccent.position.x = 0.81;
    battery.add(rightAccent);

    // Cable connectors at bottom
    const connectorGeometry = new THREE.CylinderGeometry(0.04, 0.04, 0.15, 8);
    const connectorMaterial = new THREE.MeshPhysicalMaterial({
        color: 0x555555,
        metalness: 0.9,
        roughness: 0.2,
    });
    const connector1 = new THREE.Mesh(connectorGeometry, connectorMaterial);
    connector1.position.set(-0.3, -1.17, 0);
    battery.add(connector1);

    const connector2 = connector1.clone();
    connector2.position.x = 0.3;
    battery.add(connector2);

    battery.rotation.y = -0.3;
    scene.add(battery);
}

function createParticles() {
    const particleCount = 100;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 8;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
        color: 0x10B981,
        size: 0.03,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    particles.name = 'particles';
    scene.add(particles);
}

function onWindowResize() {
    const container = renderer.domElement.parentElement;
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

export function disposeBatteryScene() {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    if (renderer) {
        renderer.dispose();
    }
    window.removeEventListener('resize', onWindowResize);
}
