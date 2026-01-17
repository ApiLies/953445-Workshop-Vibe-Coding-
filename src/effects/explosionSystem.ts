import * as THREE from 'three';
import { CONFIG } from '../config.js';

interface ShardInstance {
  mesh: THREE.Mesh;
  active: boolean;
  velocity: THREE.Vector3;
  lifetime: number;
  maxLifetime: number;
  initialScale: THREE.Vector3;
}

/**
 * Explosion system for target destruction effects
 * Creates geometric shatter explosions with radial burst physics
 */
export function createExplosionSystem(scene: THREE.Scene) {
  const SHARD_COUNT = CONFIG.effects.explosions.shardCount;
  const SPARKLE_COUNT = CONFIG.effects.explosions.sparkleCount;
  const TOTAL_PARTICLES = SHARD_COUNT + SPARKLE_COUNT;

  const shards: ShardInstance[] = [];

  // Create materials for different particle types
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: CONFIG.effects.explosions.coreColor,
    emissive: CONFIG.effects.explosions.outerColor,
    emissiveIntensity: 0.8,
    transparent: true,
    opacity: 1
  });

  const outerMaterial = new THREE.MeshBasicMaterial({
    color: CONFIG.effects.explosions.outerColor,
    emissive: 0xFF2200,
    emissiveIntensity: 0.6,
    transparent: true,
    opacity: 1
  });

  const sparkleMaterial = new THREE.MeshBasicMaterial({
    color: CONFIG.effects.explosions.sparkleColor,
    emissive: 0xFFFF00,
    emissiveIntensity: 1.0,
    transparent: true,
    opacity: 1
  });

  // Create particle pool
  for (let i = 0; i < TOTAL_PARTICLES; i++) {
    let geometry: THREE.BufferGeometry;
    let material: THREE.Material;
    let scale: THREE.Vector3;

    if (i < SHARD_COUNT) {
      // Core shards (first 15) and outer shards (remaining 10)
      const isCore = i < 15;
      geometry = new THREE.TetrahedronGeometry(isCore ? 1.5 : 1.2);
      material = isCore ? coreMaterial : outerMaterial;
      scale = new THREE.Vector3(isCore ? 1.5 : 1.2, isCore ? 1.5 : 1.2, isCore ? 1.5 : 1.2);
    } else {
      // Sparkles (small, bright particles)
      geometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);
      material = sparkleMaterial;
      scale = new THREE.Vector3(0.3, 0.3, 0.3);
    }

    const shardMesh = new THREE.Mesh(geometry, material);
    shardMesh.visible = false;
    scene.add(shardMesh);

    shards.push({
      mesh: shardMesh,
      active: false,
      velocity: new THREE.Vector3(),
      lifetime: 0,
      maxLifetime: 0,
      initialScale: scale.clone()
    });
  }

  /**
   * Create radial burst velocity in random direction
   */
  function createRadialVelocity(): THREE.Vector3 {
    // Random direction on unit sphere
    const theta = Math.random() * Math.PI * 2;  // Azimuthal angle
    const phi = Math.acos(2 * Math.random() - 1);  // Polar angle

    const direction = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.sin(phi) * Math.sin(theta),
      Math.cos(phi)
    );

    // Speed variation
    const speed = CONFIG.effects.explosions.minSpeed +
                  Math.random() * (CONFIG.effects.explosions.maxSpeed -
                                   CONFIG.effects.explosions.minSpeed);

    return direction.multiplyScalar(speed);
  }

  return {
    /**
     * Trigger explosion at given position
     * @param position - World position for explosion center
     */
    explode(position: THREE.Vector3) {
      let spawned = 0;

      // Activate particles for explosion
      for (let i = 0; i < TOTAL_PARTICLES && spawned < TOTAL_PARTICLES; i++) {
        if (!shards[i].active) {
          shards[i].active = true;
          shards[i].mesh.position.copy(position);
          shards[i].velocity.copy(createRadialVelocity());
          shards[i].mesh.visible = true;

          // Random lifetime between min and max
          shards[i].maxLifetime = CONFIG.effects.explosions.minLifetime +
                                   Math.random() * (CONFIG.effects.explosions.maxLifetime -
                                                    CONFIG.effects.explosions.minLifetime);
          shards[i].lifetime = shards[i].maxLifetime;

          // Reset scale
          shards[i].mesh.scale.copy(shards[i].initialScale);

          // Random rotation for visual variety
          shards[i].mesh.rotation.set(
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2
          );

          spawned++;
        }
      }
    },

    /**
     * Update all active explosion particles
     * @param delta - Time since last frame
     */
    update(delta: number) {
      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        if (!shards[i].active) continue;

        // Move particle
        shards[i].mesh.position.add(shards[i].velocity.clone().multiplyScalar(delta));

        // Rotate particle for visual interest
        shards[i].mesh.rotation.x += delta * 2;
        shards[i].mesh.rotation.y += delta * 3;

        // Decrease lifetime
        shards[i].lifetime -= delta;

        // Update opacity based on lifetime progress
        const lifeProgress = shards[i].lifetime / shards[i].maxLifetime;

        // Fade out
        if (shards[i].mesh.material instanceof THREE.MeshBasicMaterial) {
          shards[i].mesh.material.opacity = lifeProgress;
        }

        // Scale down slightly as it fades
        shards[i].mesh.scale.copy(shards[i].initialScale).multiplyScalar(lifeProgress);

        // Despawn if lifetime expired
        if (shards[i].lifetime <= 0) {
          shards[i].active = false;
          shards[i].mesh.visible = false;
        }
      }
    },

    /**
     * Reset all particles (for floating origin system)
     */
    resetAll() {
      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        shards[i].mesh.visible = false;
        shards[i].active = false;
      }
    }
  };
}
