import * as THREE from 'three';
import { CONFIG } from '../config.js';

interface ShipBulletInstance {
  mesh: THREE.Mesh;
  active: boolean;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  lifetime: number;
}

/**
 * Battleship weapon system
 * Fires red projectiles at player's last known position
 */
export function createShipBulletSystem(scene: THREE.Scene) {
  const BULLET_COUNT = 20;  // Ship can have 20 bullets active at once
  const bullets: ShipBulletInstance[] = [];

  // Ship bullets (red, larger than player bullets)
  const geometry = new THREE.SphereGeometry(1.5, 8, 8);
  const material = new THREE.MeshBasicMaterial({
    color: 0xFF3333,              // Red
    emissive: 0xFF0000,           // Red glow
    emissiveIntensity: 0.8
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

  let lastFireTime = 0;

  return {
    /**
     * Fire bullet from ship toward player
     */
    fire(shipPosition: THREE.Vector3, playerPosition: THREE.Vector3) {
      const now = performance.now() / 1000;
      if (now - lastFireTime < CONFIG.battleships.weapons.fireRate) {
        return; // Fire rate cooldown
      }
      lastFireTime = now;

      // Find inactive bullet
      for (let i = 0; i < BULLET_COUNT; i++) {
        if (!bullets[i].active) {
          bullets[i].active = true;
          bullets[i].position.copy(shipPosition);
          bullets[i].position.y += 10; // Fire from deck height
          bullets[i].mesh.position.copy(bullets[i].position);
          bullets[i].mesh.visible = true;
          bullets[i].lifetime = CONFIG.battleships.weapons.bulletLifetime;

          // Calculate direction to player with spread
          const direction = playerPosition.clone().sub(shipPosition).normalize();

          // Add spread (inaccuracy)
          const spread = CONFIG.battleships.weapons.spread;
          const spreadX = (Math.random() - 0.5) * spread;
          const spreadY = (Math.random() - 0.5) * spread;
          const spreadZ = (Math.random() - 0.5) * spread;
          direction.add(new THREE.Vector3(spreadX, spreadY, spreadZ)).normalize();

          bullets[i].velocity.copy(direction).multiplyScalar(CONFIG.battleships.weapons.bulletSpeed);

          return;
        }
      }
    },

    /**
     * Update all ship bullets
     * @returns Array of active bullet positions for player collision detection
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
