import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { CONFIG } from '../config.js';

/**
 * Creates post-processing effects for dreamy "digital sanctuary" aesthetic
 * Includes bloom for soft glow on bright surfaces
 */
export function createPostProcessing(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera
) {
  const composer = new EffectComposer(renderer);

  // Basic render pass
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  // Bloom pass - dreamy soft glow
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    CONFIG.postProcessing.bloom.strength,
    CONFIG.postProcessing.bloom.radius,
    CONFIG.postProcessing.bloom.threshold
  );

  composer.addPass(bloomPass);

  // Handle window resize
  window.addEventListener('resize', () => {
    composer.setSize(window.innerWidth, window.innerHeight);
    bloomPass.resolution.set(window.innerWidth, window.innerHeight);
  });

  return {
    composer,
    bloomPass
  };
}
