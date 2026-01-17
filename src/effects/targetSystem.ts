import * as THREE from 'three';
import { CONFIG } from '../config.js';

interface TargetInstance {
  mesh: THREE.Mesh;
  active: boolean;
  position: THREE.Vector3;
  rotationSpeed: number;
}

/**
 * Target system for destructible flying targets
 * Spawns red floating targets that can be destroyed by bullets
 */
export function createTargetSystem(scene: THREE.Scene) {
  const TARGET_COUNT = CONFIG.weapons.targets.count;
  const targets: TargetInstance[] = [];

  // Target material (bright red with glow)
  const geometry = new THREE.OctahedronGeometry(CONFIG.weapons.targets.size);
  const material = new THREE.MeshBasicMaterial({
    color: CONFIG.weapons.targets.color,
    emissive: 0xFF0000,
    emissiveIntensity: 0.5,
    wireframe: false
  });

  // Pre-warm object pool
  for (let i = 0; i < TARGET_COUNT; i++) {
    const targetMesh = new THREE.Mesh(geometry, material);
    targetMesh.visible = false;
    scene.add(targetMesh);

    targets.push({
      mesh: targetMesh,
      active: false,
      position: new THREE.Vector3(),
      rotationSpeed: 0.5 + Math.random() * 1.0 // Random rotation speed
    });
  }

  /**
   * Spawn a target at a random position in the sky ahead of player
   * @param playerPosition - Current player position
   * @param playerDirection - Direction player is facing
   */
  function spawnTarget(playerPosition: THREE.Vector3, playerDirection: THREE.Vector3) {
    // Find inactive target
    for (let i = 0; i < TARGET_COUNT; i++) {
      if (!targets[i].active) {
        // Calculate spawn position ahead of player
        const distance = CONFIG.weapons.targets.spawnDistance + Math.random() * 200;
        const height = CONFIG.weapons.targets.minHeight + Math.random() * (CONFIG.weapons.targets.maxHeight - CONFIG.weapons.targets.minHeight);
        const lateralOffset = (Math.random() - 0.5) * CONFIG.weapons.targets.lateralSpread;

        // Base position ahead of player
        const spawnPos = playerPosition.clone();
        spawnPos.add(playerDirection.clone().multiplyScalar(distance));

        // Add lateral offset (perpendicular to forward direction)
        const right = new THREE.Vector3();
        right.crossVectors(playerDirection, new THREE.Vector3(0, 1, 0)).normalize();
        spawnPos.add(right.multiplyScalar(lateralOffset));

        // Set height
        spawnPos.y = height;

        targets[i].active = true;
        targets[i].position.copy(spawnPos);
        targets[i].mesh.position.copy(spawnPos);
        targets[i].mesh.visible = true;

        return;
      }
    }
  }

  return {
    /**
     * Initialize targets around the player
     * @param playerPosition - Current player position
     * @param playerDirection - Direction player is facing
     */
    initialize(playerPosition: THREE.Vector3, playerDirection: THREE.Vector3) {
      for (let i = 0; i < TARGET_COUNT; i++) {
        spawnTarget(playerPosition, playerDirection);
      }
    },

    /**
     * Update targets and check for collisions with bullets
     * @param delta - Time since last frame
     * @param playerPosition - Current player position
     * @param playerDirection - Direction player is facing
     * @param bulletPositions - Array of active bullet positions
     * @returns Object with hit count and hit positions for explosion effects
     */
    update(
      delta: number,
      playerPosition: THREE.Vector3,
      playerDirection: THREE.Vector3,
      bulletPositions: THREE.Vector3[]
    ): { hits: number; hitPositions: THREE.Vector3[] } {
      let hits = 0;
      const hitPositions: THREE.Vector3[] = [];

      // Rotate targets
      for (let i = 0; i < TARGET_COUNT; i++) {
        if (!targets[i].active) continue;

        // Rotate target for visual interest
        targets[i].mesh.rotation.y += targets[i].rotationSpeed * delta;
        targets[i].mesh.rotation.x += targets[i].rotationSpeed * 0.5 * delta;

        // Check collisions with bullets
        for (const bulletPos of bulletPositions) {
          const distance = targets[i].position.distanceTo(bulletPos);
          const hitThreshold = CONFIG.weapons.targets.size + 2; // Target size + bullet size

          if (distance < hitThreshold) {
            // Target hit!
            hitPositions.push(targets[i].position.clone());  // Record hit position for explosion

            targets[i].active = false;
            targets[i].mesh.visible = false;
            hits++;

            // Spawn new target to maintain count
            setTimeout(() => {
              spawnTarget(playerPosition, playerDirection);
            }, 1000); // Respawn after 1 second

            break; // This target is destroyed, move to next target
          }
        }
      }

      return { hits, hitPositions };
    },

    /**
     * Reset all targets (for floating origin system)
     */
    resetAll() {
      for (let i = 0; i < TARGET_COUNT; i++) {
        targets[i].mesh.visible = false;
        targets[i].active = false;
      }
    }
  };
}
