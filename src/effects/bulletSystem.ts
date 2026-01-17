import * as THREE from 'three';
import { CONFIG } from '../config.js';

interface BulletInstance {
  mesh: THREE.Mesh;
  active: boolean;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  lifetime: number;
}

/**
 * Bullet system for shooting mechanics
 * Spacebar fires bullets from plane's nose in forward direction
 */
export function createBulletSystem(scene: THREE.Scene) {
  const BULLET_COUNT = CONFIG.weapons.bullets.count;
  const BULLET_SPEED = CONFIG.weapons.bullets.speed;
  const BULLET_LIFETIME = CONFIG.weapons.bullets.lifetime;
  const bullets: BulletInstance[] = [];

  // Bullet material (glowing orange/yellow)
  const geometry = new THREE.BoxGeometry(...CONFIG.weapons.bullets.size);
  const material = new THREE.MeshBasicMaterial({
    color: 0xFFAA00,
    emissive: 0xFF4400,
    emissiveIntensity: 1
  });

  // Pre-warm object pool
  for (let i = 0; i < BULLET_COUNT; i++) {
    const bulletMesh = new THREE.Mesh(geometry, material);
    bulletMesh.visible = false;
    scene.add(bulletMesh);

    bullets.push({
      mesh: bulletMesh,
      active: false,
      position: new THREE.Vector3(),
      velocity: new THREE.Vector3(),
      lifetime: 0
    });
  }

  return {
    /**
     * Spawn a bullet at the given position with the given direction
     * @param position - Starting position (typically plane's nose)
     * @param direction - Forward direction of the plane
     */
    spawn(position: THREE.Vector3, direction: THREE.Vector3) {
      // Find inactive bullet
      for (let i = 0; i < BULLET_COUNT; i++) {
        if (!bullets[i].active) {
          bullets[i].active = true;
          bullets[i].position.copy(position);
          bullets[i].velocity.copy(direction).multiplyScalar(BULLET_SPEED);
          bullets[i].lifetime = BULLET_LIFETIME;
          bullets[i].mesh.position.copy(position);
          bullets[i].mesh.visible = true;

          // Orient bullet to face its direction
          const lookAt = position.clone().add(direction);
          bullets[i].mesh.lookAt(lookAt);

          return;
        }
      }
    },

    /**
     * Update all active bullets
     * @param delta - Time since last frame
     * @returns Array of active bullet positions for collision detection
     */
    update(delta: number): THREE.Vector3[] {
      const activePositions: THREE.Vector3[] = [];

      for (let i = 0; i < BULLET_COUNT; i++) {
        if (!bullets[i].active) continue;

        // Update position
        bullets[i].position.add(bullets[i].velocity.clone().multiplyScalar(delta));
        bullets[i].mesh.position.copy(bullets[i].position);

        // Update lifetime
        bullets[i].lifetime -= delta;

        // Despawn if lifetime expired
        if (bullets[i].lifetime <= 0) {
          bullets[i].active = false;
          bullets[i].mesh.visible = false;
          continue;
        }

        // Add to active positions for collision detection
        activePositions.push(bullets[i].position.clone());
      }

      return activePositions;
    },

    /**
     * Deactivate a bullet (for when it hits a target)
     * @param position - Position of bullet to deactivate
     */
    destroyBullet(position: THREE.Vector3) {
      for (let i = 0; i < BULLET_COUNT; i++) {
        if (bullets[i].active && bullets[i].position.distanceTo(position) < 1) {
          bullets[i].active = false;
          bullets[i].mesh.visible = false;
          return;
        }
      }
    },

    /**
     * Reset all bullets (for floating origin system)
     */
    resetAll() {
      for (let i = 0; i < BULLET_COUNT; i++) {
        bullets[i].mesh.visible = false;
        bullets[i].active = false;
      }
    }
  };
}
