import * as THREE from 'three';
import { CONFIG } from '../config.js';

interface CloudInstance {
  mesh: THREE.Mesh;
  active: boolean;
  position: THREE.Vector3;
}

/**
 * Simple box-based cloud system
 * Each cloud is a single white box with transparency
 */
export function createCloudSystem(scene: THREE.Scene) {
  const CLOUD_COUNT = CONFIG.clouds.count;
  const clouds: CloudInstance[] = [];

  // NEW: Runtime state for rate limiting and gradual respawn
  let spawnAccumulator = 0;    // Time-based spawn budget
  let frameCounter = 0;        // For frame-skipped checks and stratified sampling
  let respawnQueue: number[] = [];  // Indices of clouds to respawn
  let respawnTimer = 0;        // Time accumulator for respawning
  let isRespawning = false;    // Flag for gradual respawn mode

  // Cloud material
  const cloudMaterial = new THREE.MeshLambertMaterial({
    color: 0xFFFFFF,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide
  });

  // Create a large clustered cloud (multiple boxes)
  function createCloudMesh(): THREE.Mesh {
    const group = new THREE.Group();

    // Main large body
    const mainGeometry = new THREE.BoxGeometry(80, 40, 60);
    const mainCloud = new THREE.Mesh(mainGeometry, cloudMaterial);
    group.add(mainCloud);

    // Add clustered boxes around the main body
    const clusterCount = 3 + Math.floor(Math.random() * 3); // 3-5 clusters
    for (let i = 0; i < clusterCount; i++) {
      const size = 30 + Math.random() * 40; // 30-70 units
      const clusterGeometry = new THREE.BoxGeometry(size, size * 0.5, size * 0.7);
      const cluster = new THREE.Mesh(clusterGeometry, cloudMaterial);

      // Position cluster randomly around main body
      const offsetX = (Math.random() - 0.5) * 100;
      const offsetY = (Math.random() - 0.5) * 30;
      const offsetZ = (Math.random() - 0.5) * 80;
      cluster.position.set(offsetX, offsetY, offsetZ);

      group.add(cluster);
    }

    return group as any;
  }

  // Pre-warm object pool
  for (let i = 0; i < CLOUD_COUNT; i++) {
    const cloudMesh = createCloudMesh();
    cloudMesh.visible = false;
    scene.add(cloudMesh);

    clouds.push({
      mesh: cloudMesh,
      active: false,
      position: new THREE.Vector3()
    });
  }

  // NEW: Stratified sampling helper for even cloud distribution
  function calculateStratifiedSpawnPosition(jetPosition: THREE.Vector3, jetQuaternion: THREE.Quaternion): THREE.Vector3 {
    const GRID_SECTORS = 8;  // 8 radial sectors (45° each)
    const SPAWN_RINGS = 3;   // 3 distance rings (800, 1200, 1600 units)

    const sectorIndex = frameCounter % GRID_SECTORS;
    const ringIndex = Math.floor(frameCounter / GRID_SECTORS) % SPAWN_RINGS;

    // Calculate angle with jitter for variety
    const baseAngle = (sectorIndex / GRID_SECTORS) * Math.PI * 2;
    const angleJitter = (Math.random() - 0.5) * (Math.PI * 2 / GRID_SECTORS);
    const finalAngle = baseAngle + angleJitter;

    // Calculate distance with jitter
    const baseDistance = CONFIG.clouds.spawnDistance + (ringIndex * 400);
    const distanceJitter = (Math.random() - 0.5) * 200;
    const finalDistance = baseDistance + distanceJitter;

    // Convert polar to cartesian
    return new THREE.Vector3(
      jetPosition.x + Math.cos(finalAngle) * finalDistance,
      CONFIG.clouds.minHeight + Math.random() * (CONFIG.clouds.maxHeight - CONFIG.clouds.minHeight),
      jetPosition.z + Math.sin(finalAngle) * finalDistance
    );
  }

  // NEW: Gradual respawn helper
  function respawnBatch(jetPosition: THREE.Vector3, jetQuaternion: THREE.Quaternion, count: number) {
    const forward = new THREE.Vector3(0, 0, 1);
    forward.applyQuaternion(jetQuaternion);

    let spawned = 0;
    for (let i = 0; i < CLOUD_COUNT && spawned < count; i++) {
      if (!clouds[i].active && respawnQueue.length > 0) {
        const spawnPos = jetPosition.clone();
        const distance = CONFIG.clouds.spawnDistance + Math.random() * 200;
        spawnPos.add(forward.clone().multiplyScalar(distance));
        spawnPos.y = CONFIG.clouds.minHeight + Math.random() * (CONFIG.clouds.maxHeight - CONFIG.clouds.minHeight);

        // Spread in circle around player
        const angle = (spawned / count) * Math.PI * 2;
        spawnPos.x += Math.cos(angle) * 500;
        spawnPos.z += Math.sin(angle) * 500;

        // Spawn the cloud
        for (let j = 0; j < CLOUD_COUNT; j++) {
          if (!clouds[j].active) {
            clouds[j].active = true;
            clouds[j].position.copy(spawnPos);
            clouds[j].mesh.position.copy(spawnPos);
            clouds[j].mesh.visible = true;

            // Random rotation for variety
            clouds[j].mesh.rotation.y = Math.random() * Math.PI * 2;
            clouds[j].mesh.rotation.x = (Math.random() - 0.5) * 0.3;
            break;
          }
        }

        respawnQueue.shift();
        spawned++;
      }
    }
  }

  return {
    spawn(position: THREE.Vector3) {
      // Find inactive cloud
      for (let i = 0; i < CLOUD_COUNT; i++) {
        if (!clouds[i].active) {
          clouds[i].active = true;
          clouds[i].position.copy(position);
          clouds[i].mesh.position.copy(position);
          clouds[i].mesh.visible = true;

          // Random rotation for variety
          clouds[i].mesh.rotation.y = Math.random() * Math.PI * 2;
          clouds[i].mesh.rotation.x = (Math.random() - 0.5) * 0.3; // Slight tilt
          return;
        }
      }
    },

    update(delta: number, jetPosition: THREE.Vector3, jetQuaternion: THREE.Quaternion) {
      const DESPAWN_DISTANCE = CONFIG.clouds.despawnDistance;

      // Despawn clouds that are too far behind
      for (let i = 0; i < CLOUD_COUNT; i++) {
        if (!clouds[i].active) continue;

        const distanceToCloud = jetPosition.distanceTo(clouds[i].position);

        if (distanceToCloud > DESPAWN_DISTANCE) {
          clouds[i].mesh.visible = false;
          clouds[i].active = false;
        }
      }

      // Handle gradual respawn
      if (isRespawning && respawnQueue.length > 0) {
        respawnTimer += delta;
        if (respawnTimer >= (CONFIG.clouds as any).respawnInterval) {
          respawnTimer = 0;
          respawnBatch(jetPosition, jetQuaternion, (CONFIG.clouds as any).respawnBatchSize);
          if (respawnQueue.length === 0) {
            isRespawning = false;
          }
        }
      }

      // Rate-limited spawning
      spawnAccumulator += delta;
      frameCounter++;

      // Only check every N frames
      if (frameCounter % (CONFIG.clouds as any).spawnCheckInterval !== 0) {
        return;
      }

      // Enforce maximum spawn rate
      const spawnsAllowed = Math.floor(spawnAccumulator * (CONFIG.clouds as any).maxSpawnsPerSecond);
      if (spawnsAllowed < 1) {
        return;
      }

      // Find first inactive cloud and spawn it
      const spawnBudget = Math.min(spawnsAllowed, (CONFIG.clouds as any).maxSpawnsPerCheck);
      let spawnedThisCheck = 0;

      const spawnPos = calculateStratifiedSpawnPosition(jetPosition, jetQuaternion);

      for (let i = 0; i < CLOUD_COUNT && spawnedThisCheck < spawnBudget; i++) {
        if (!clouds[i].active) {
          clouds[i].active = true;
          clouds[i].position.copy(spawnPos);
          clouds[i].mesh.position.copy(spawnPos);
          clouds[i].mesh.visible = true;

          // Random rotation for variety
          clouds[i].mesh.rotation.y = Math.random() * Math.PI * 2;
          clouds[i].mesh.rotation.x = (Math.random() - 0.5) * 0.3; // Slight tilt

          spawnAccumulator -= (1 / (CONFIG.clouds as any).maxSpawnsPerSecond);
          spawnedThisCheck++;
          break;
        }
      }
    },

    resetAll(jetPosition?: THREE.Vector3, jetQuaternion?: THREE.Quaternion) {
      // Build respawn queue
      respawnQueue = [];
      for (let i = 0; i < CLOUD_COUNT; i++) {
        if (clouds[i].active) {
          respawnQueue.push(i);
        }
      }

      // Deactivate all
      for (let i = 0; i < CLOUD_COUNT; i++) {
        clouds[i].mesh.visible = false;
        clouds[i].active = false;
      }

      // If position and quaternion provided, start gradual respawn
      if (jetPosition && jetQuaternion) {
        // Immediate batch respawn
        respawnBatch(jetPosition, jetQuaternion, (CONFIG.clouds as any).respawnBatchSize);

        // Enable gradual respawn
        isRespawning = true;
        respawnTimer = 0;
      }
    }
  };
}
