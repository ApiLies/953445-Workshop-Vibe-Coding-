import * as THREE from 'three';
import { CONFIG } from '../config.js';

interface HitParticleInstance {
  mesh: THREE.Mesh;
  active: boolean;
  velocity: THREE.Vector3;
  lifetime: number;
  maxLifetime: number;
  initialScale: THREE.Vector3;
}

/**
 * Hit particle system for small impact bursts
 * Creates 8 orange sparks at bullet impact points
 */
export function createHitParticleSystem(scene: THREE.Scene) {
  const PARTICLE_COUNT = CONFIG.hitParticles.count;
  const particles: HitParticleInstance[] = [];

  // Single material (all orange sparks)
  const material = new THREE.MeshBasicMaterial({
    color: CONFIG.hitParticles.color,
    emissive: CONFIG.hitParticles.emissiveColor,
    emissiveIntensity: CONFIG.hitParticles.emissiveIntensity,
    transparent: true,
    opacity: 1
  });

  // Pre-warm object pool
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const geometry = new THREE.BoxGeometry(
      CONFIG.hitParticles.size,
      CONFIG.hitParticles.size,
      CONFIG.hitParticles.size
    );
    const mesh = new THREE.Mesh(geometry, material);
    mesh.visible = false;
    scene.add(mesh);

    particles.push({
      mesh,
      active: false,
      velocity: new THREE.Vector3(),
      lifetime: 0,
      maxLifetime: 0,
      initialScale: new THREE.Vector3(
        CONFIG.hitParticles.size,
        CONFIG.hitParticles.size,
        CONFIG.hitParticles.size
      )
    });
  }

  /**
   * Create radial burst velocity (same as explosionSystem)
   */
  function createRadialVelocity(): THREE.Vector3 {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    const direction = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.sin(phi) * Math.sin(theta),
      Math.cos(phi)
    );

    const speed = CONFIG.hitParticles.minSpeed +
                  Math.random() * (CONFIG.hitParticles.maxSpeed -
                                   CONFIG.hitParticles.minSpeed);

    return direction.multiplyScalar(speed);
  }

  return {
    /**
     * Spawn hit particles at given position
     * @param position - Impact point
     */
    spawn(position: THREE.Vector3) {
      let spawned = 0;
      const toSpawn = CONFIG.hitParticles.particlesPerHit;

      for (let i = 0; i < PARTICLE_COUNT && spawned < toSpawn; i++) {
        if (!particles[i].active) {
          particles[i].active = true;
          particles[i].mesh.position.copy(position);
          particles[i].velocity.copy(createRadialVelocity());
          particles[i].mesh.visible = true;

          // Short lifetime (0.3-0.5s)
          particles[i].maxLifetime = CONFIG.hitParticles.minLifetime +
                                   Math.random() * (CONFIG.hitParticles.maxLifetime -
                                                    CONFIG.hitParticles.minLifetime);
          particles[i].lifetime = particles[i].maxLifetime;

          // Reset scale
          particles[i].mesh.scale.copy(particles[i].initialScale);

          // Random rotation
          particles[i].mesh.rotation.set(
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2
          );

          spawned++;
        }
      }
    },

    /**
     * Update all active hit particles
     * @param delta - Time since last frame
     */
    update(delta: number) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        if (!particles[i].active) continue;

        // Move particle
        particles[i].mesh.position.add(particles[i].velocity.clone().multiplyScalar(delta));

        // Rotate particle
        particles[i].mesh.rotation.x += delta * 2;
        particles[i].mesh.rotation.y += delta * 3;

        // Decrease lifetime
        particles[i].lifetime -= delta;

        // Update opacity based on lifetime progress
        const lifeProgress = particles[i].lifetime / particles[i].maxLifetime;

        // Fade out
        if (particles[i].mesh.material instanceof THREE.MeshBasicMaterial) {
          particles[i].mesh.material.opacity = lifeProgress;
        }

        // Scale down as it fades
        particles[i].mesh.scale.copy(particles[i].initialScale).multiplyScalar(lifeProgress);

        // Despawn if lifetime expired
        if (particles[i].lifetime <= 0) {
          particles[i].active = false;
          particles[i].mesh.visible = false;
        }
      }
    },

    /**
     * Reset all particles (for floating origin system)
     */
    resetAll() {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles[i].mesh.visible = false;
        particles[i].active = false;
      }
    }
  };
}
