import * as THREE from 'three';

/**
 * Initializes a minimal Three.js placeholder scene inside the given container.
 * Replace the placeholder mesh with a GLTFLoader call once you add models to
 * `src/assets/models/`.
 *
 * @param {HTMLElement} container
 */
export function initScene(container) {
  const width = container.clientWidth || 640;
  const height = container.clientHeight || 420;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(3, 2.2, 4);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(5, 8, 5);
  scene.add(dirLight);

  // Subtle floor grid
  const grid = new THREE.GridHelper(6, 12, 0x334155, 0x1e293b);
  grid.position.y = -0.8;
  scene.add(grid);

  // Placeholder wireframe/solid block
  const geometry = new THREE.BoxGeometry(1.4, 1.4, 1.4);
  const material = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    roughness: 0.35,
    metalness: 0.15,
  });
  const cube = new THREE.Mesh(geometry, material);
  scene.add(cube);

  const handleResize = () => {
    const newWidth = container.clientWidth;
    const newHeight = container.clientHeight;
    if (!newWidth || !newHeight) return;

    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(newWidth, newHeight);
  };

  window.addEventListener('resize', handleResize);

  const animate = () => {
    requestAnimationFrame(animate);
    cube.rotation.y += 0.008;
    cube.rotation.x += 0.003;
    renderer.render(scene, camera);
  };

  animate();
}
