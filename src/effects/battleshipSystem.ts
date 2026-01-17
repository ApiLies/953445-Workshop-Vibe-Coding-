import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { createBattleship } from '../models/createBattleship.js';
import { createShipBulletSystem } from './shipBulletSystem.js';

interface BattleshipInstance {
  mesh: THREE.Group;
  active: boolean;
  position: THREE.Vector3;
  health: number;
  maxHealth: number;
  phase: 'intact' | 'damaged' | 'critical';
  bobOffset: number;
  spawnTime: number;
}

/**
 * Battleship system for multi-hit boss enemy
 * Single ship with 10 HP, visual damage states, and respawn logic
 */
export function createBattleshipSystem(scene: THREE.Scene) {
  const BATTLESHIP_COUNT = CONFIG.battleships.count;
  const battleships: BattleshipInstance[] = [];

  // Pre-warm object pool
  for (let i = 0; i < BATTLESHIP_COUNT; i++) {
    const shipMesh = createBattleship();
    shipMesh.visible = false;
    scene.add(shipMesh);

    battleships.push({
      mesh: shipMesh,
      active: false,
      position: new THREE.Vector3(),
      health: CONFIG.battleships.health.maxHP,
      maxHealth: CONFIG.battleships.health.maxHP,
      phase: 'intact',
      bobOffset: Math.random() * Math.PI * 2, // Random starting phase
      spawnTime: 0
    });
  }

  // Create ship weapon system
  const shipBulletSystem = createShipBulletSystem(scene);
  let lastWeaponFire = 0;

  /**
   * Update ship visual state based on health
   */
  function updateShipVisuals(ship: BattleshipInstance) {
    const healthPercent = ship.health / ship.maxHealth;
    const config = CONFIG.battleships.visual;

    // Determine damage phase
    if (healthPercent > 0.6) {
      ship.phase = 'intact';
    } else if (healthPercent > 0.3) {
      ship.phase = 'damaged';
    } else {
      ship.phase = 'critical';
    }

    // Update emissive intensity based on phase
    let glowIntensity = config.glowIntensity;
    let emissiveColor = config.glowColor;

    if (ship.phase === 'damaged') {
      glowIntensity = config.damagedGlow;
    } else if (ship.phase === 'critical') {
      glowIntensity = config.criticalGlow;
      emissiveColor = 0xFF4400; // Red warning
    }

    // Apply to all meshes in ship
    ship.mesh.children.forEach(child => {
      if (child.material instanceof THREE.MeshLambertMaterial) {
        child.material.emissiveIntensity = glowIntensity;
        child.material.emissive.setHex(emissiveColor);
      }
    });
  }

  /**
   * Spawn a battleship ahead of player
   */
  function spawnBattleship(playerPosition: THREE.Vector3, playerDirection: THREE.Vector3) {
    for (let i = 0; i < BATTLESHIP_COUNT; i++) {
      if (!battleships[i].active) {
        // Calculate spawn position ahead of player
        const distance = CONFIG.battleships.spawnDistance;
        const lateralOffset = (Math.random() - 0.5) * CONFIG.battleships.lateralSpread;

        // Base position ahead of player
        const spawnPos = playerPosition.clone();
        spawnPos.add(playerDirection.clone().multiplyScalar(distance));

        // Add lateral offset (perpendicular to forward direction)
        const right = new THREE.Vector3();
        right.crossVectors(playerDirection, new THREE.Vector3(0, 1, 0)).normalize();
        spawnPos.add(right.multiplyScalar(lateralOffset));

        // Set height (ocean surface)
        spawnPos.y = CONFIG.battleships.minHeight;

        battleships[i].active = true;
        battleships[i].health = CONFIG.battleships.health.maxHP;
        battleships[i].position.copy(spawnPos);
        battleships[i].mesh.position.copy(spawnPos);
        battleships[i].mesh.visible = true;
        battleships[i].phase = 'intact';
        updateShipVisuals(battleships[i]);

        return;
      }
    }
  }

  return {
    /**
     * Initialize battleship system
     * @param playerPosition - Current player position
     * @param playerDirection - Direction player is facing
     */
    initialize(playerPosition: THREE.Vector3, playerDirection: THREE.Vector3) {
      for (let i = 0; i < BATTLESHIP_COUNT; i++) {
        spawnBattleship(playerPosition, playerDirection);
      }
    },

    /**
     * Update battleships and check for collisions
     * @param delta - Time since last frame
     * @param playerPosition - Current player position
     * @param playerDirection - Direction player is facing
     * @param bulletPositions - Array of active bullet positions
     * @returns Object with hits, hit positions, destruction info, and ship bullets
     */
    update(
      delta: number,
      playerPosition: THREE.Vector3,
      playerDirection: THREE.Vector3,
      bulletPositions: THREE.Vector3[]
    ): {
      hits: number;
      hitPositions: THREE.Vector3[];
      destroyed: boolean;
      destroyPosition?: THREE.Vector3;
      shipBulletPositions: THREE.Vector3[];  // NEW: Ship's bullets for player collision
    } {
      const hitPositions: THREE.Vector3[] = [];
      let destroyed = false;
      let destroyPosition: THREE.Vector3 | undefined;

      // Update ship bullets
      const shipBulletPositions = shipBulletSystem.update(delta);

      for (const ship of battleships) {
        // Handle respawn timer
        if (!ship.active) {
          const now = performance.now() / 1000;
          if (now - ship.spawnTime >= CONFIG.battleships.health.respawnDelay) {
            spawnBattleship(playerPosition, playerDirection);
          }
          continue;
        }

        // Bobbing animation (floating on ocean)
        ship.bobOffset += delta * CONFIG.battleships.movement.bobFrequency;
        const bobY = Math.sin(ship.bobOffset) * CONFIG.battleships.movement.bobAmplitude;
        ship.mesh.position.y = ship.position.y + bobY;

        // Fire weapons at player (only if within range)
        if (CONFIG.battleships.weapons.enabled) {
          const now = performance.now() / 1000;
          const distanceToPlayer = ship.position.distanceTo(playerPosition);

          // Only fire if player is within maximum shooting range
          if (distanceToPlayer <= CONFIG.battleships.weapons.maxRange &&
              now - lastWeaponFire >= CONFIG.battleships.weapons.fireRate) {
            shipBulletSystem.fire(ship.position, playerPosition);
            lastWeaponFire = now;
          }
        }

        // Slow forward movement
        const forward = new THREE.Vector3(0, 0, 1);
        ship.position.add(forward.multiplyScalar(CONFIG.battleships.movement.speed * delta));
        ship.mesh.position.x = ship.position.x;
        ship.mesh.position.z = ship.position.z;

        // Collision detection with bullets
        for (const bulletPos of bulletPositions) {
          const distance = ship.position.distanceTo(bulletPos);

          if (distance < CONFIG.battleships.collision.hitRadius) {
            // Ship hit!
            hitPositions.push(bulletPos.clone());

            // Apply damage
            ship.health -= CONFIG.battleships.collision.damagePerHit;
            updateShipVisuals(ship);

            // Check if destroyed
            if (ship.health <= 0) {
              destroyed = true;
              destroyPosition = ship.position.clone();

              ship.active = false;
              ship.mesh.visible = false;
              ship.spawnTime = performance.now() / 1000;
            }

            break; // Only one hit per frame per bullet
          }
        }

        // Despawn if too far behind
        if (ship.position.distanceTo(playerPosition) > 3000) {
          ship.active = false;
          ship.mesh.visible = false;
        }
      }

      return {
        hits: hitPositions.length,
        hitPositions,
        destroyed,
        destroyPosition,
        shipBulletPositions  // Add ship's bullets
      };
    },

    /**
     * Reset all battleships (for floating origin system)
     */
    resetAll() {
      for (let i = 0; i < BATTLESHIP_COUNT; i++) {
        battleships[i].mesh.visible = false;
        battleships[i].active = false;
      }
      shipBulletSystem.resetAll();
    }
  };
}
