import { initScene } from './scene.js';

document.addEventListener('DOMContentLoaded', () => {
  const sceneContainer = document.getElementById('scene-container');
  if (sceneContainer) {
    initScene(sceneContainer);
  }
});
