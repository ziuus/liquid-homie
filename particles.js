import * as THREE from './three.js?v=1';

// Initialize Scene, Camera, and Renderer
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Create a container for the canvas to sit behind the UI
const container = document.createElement('div');
container.id = 'three-canvas-container';
Object.assign(container.style, {
  position: 'fixed',
  top: '0',
  left: '0',
  width: '100%',
  height: '100%',
  zIndex: '-1',
  pointerEvents: 'none',
});
document.body.appendChild(container);
container.appendChild(renderer.domElement);

// Generate 4000 random vertices for our "spatial nebula"
const count = 4000;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(count * 3);
const colors = new Float32Array(count * 3);

// Antigravity Brand Colors (Deep purples, neon blues, vibrant cyans, emerald)
const colorOptions = [
  new THREE.Color("#4a00e0"), // Deep purple
  new THREE.Color("#8e2de2"), // Vibrant violet
  new THREE.Color("#00d2ff"), // Cyan
  new THREE.Color("#68BA7F"), // Emerald Glow
];

for (let i = 0; i < count; i++) {
  const r = 25 * Math.cbrt(Math.random()); 
  const theta = Math.random() * 2 * Math.PI;
  const phi = Math.acos(2 * Math.random() - 1);

  positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = r * Math.cos(phi);

  const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
  colors[i * 3] = color.r;
  colors[i * 3 + 1] = color.g;
  colors[i * 3 + 2] = color.b;
}

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const material = new THREE.PointsMaterial({
  size: 0.05,
  vertexColors: true,
  transparent: true,
  opacity: 0.6,
  sizeAttenuation: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);

// Mouse parallax effect
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (event) => {
  mouseX = (event.clientX / window.innerWidth) - 0.5;
  mouseY = (event.clientY / window.innerHeight) - 0.5;
});

// Animation Loop
const clock = new THREE.Clock();
let isVisible = true;

document.addEventListener('visibilitychange', () => {
  isVisible = !document.hidden;
});

function animate() {
  requestAnimationFrame(animate);
  if (!isVisible) return;

  const elapsedTime = clock.getElapsedTime();

  particles.rotation.y += 0.0003;
  particles.rotation.z += 0.0001;
  
  // Smooth mouse parallax
  particles.position.x += (mouseX * 2.0 - particles.position.x) * 0.05;
  particles.position.y += (-mouseY * 2.0 - particles.position.y) * 0.05;
  
  // Bobbing
  particles.position.z = Math.sin(elapsedTime * 0.3) * 0.5;

  renderer.render(scene, camera);
}

// Handle Window Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
