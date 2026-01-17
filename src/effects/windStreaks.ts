import * as THREE from 'three';
import { CONFIG } from '../config.js';

/**
 * Creates wind streaks particle system for afterburner visual feedback
 * Active only during afterburner (Shift key), creating visible "wind lines"
 */
export function createWindStreaks(scene: THREE.Scene) {
  const STREAK_COUNT = CONFIG.effects.windStreaks.count;
  const streaks: THREE.Mesh[] = [];
  const streakData: { active: boolean; speed: number }[] = [];

  // Streak geometry (long thin lines)
  const geometry = new THREE.BoxGeometry(0.05, 0.05, 5);
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: CONFIG.effects.windStreaks.opacity
  });

  // Pre-warm object pool
  for (let i = 0; i < STREAK_COUNT; i++) {
    const streak = new THREE.Mesh(geometry, material);
    streak.visible = false;
    scene.add(streak);
    streaks.push(streak);
    streakData.push({
      active: false,
      speed: CONFIG.effects.windStreaks.minSpeed + Math.random() *
        (CONFIG.effects.windStreaks.maxSpeed - CONFIG.effects.windStreaks.minSpeed)
    });
  }

  return {
    update(delta: number, camera: THREE.Camera, isAfterburner: boolean) {
      // Only spawn during afterburner
      if (!isAfterburner) {
        // Deactivate all
        streaks.forEach((s, i) => {
          if (streakData[i].active) {
            s.visible = false;
            streakData[i].active = false;
          }
        });
        return;
      }

      // Spawn new streaks
      for (let i = 0; i < STREAK_COUNT; i++) {
        if (!streakData[i].active && Math.random() < 0.1) {
          // Spawn in front of camera
          const cameraDir = new THREE.Vector3();
          camera.getWorldDirection(cameraDir);

          const spawnPos = camera.position.clone();
          spawnPos.add(cameraDir.multiplyScalar(50 + Math.random() * 100));

          // Random spread around center
          const spread = new THREE.Vector3(
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 20
          );
          spawnPos.add(spread);

          streaks[i].position.copy(spawnPos);
          streaks[i].quaternion.copy(camera.quaternion);
          streaks[i].visible = true;
          streakData[i].active = true;
        }

        // Move active streaks backward (simulate forward motion)
        if (streakData[i].active) {
          const backward = new THREE.Vector3(0, 0, 1);
          backward.applyQuaternion(camera.quaternion);

          streaks[i].position.add(backward.multiplyScalar(streakData[i].speed * delta));

          // Despawn if too far behind
          if (streaks[i].position.distanceTo(camera.position) > 150) {
            streaks[i].visible = false;
            streakData[i].active = false;
          }
        }
      }
    }
  };
}
