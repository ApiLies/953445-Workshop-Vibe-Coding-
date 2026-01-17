import * as THREE from 'three';

interface HitMarkerInstance {
  mesh: THREE.Mesh;
  active: boolean;
  position: THREE.Vector3;
  lifetime: number;
  maxLifetime: number;
}

/**
 * Hit marker system - shows visual feedback when bullets hit targets
 */
export function createHitMarkerSystem(scene: THREE.Scene, camera: THREE.Camera) {
  const MARKER_COUNT = 50;  // Maximum simultaneous hit markers
  const markers: HitMarkerInstance[] = [];

  // Hit marker geometry (small expanding ring)
  const geometry = new THREE.RingGeometry(0.5, 1.5, 16);
  const material = new THREE.MeshBasicMaterial({
    color: 0xFFFFFF,
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide
  });

  // Pre-warm object pool
  for (let i = 0; i < MARKER_COUNT; i++) {
    const markerMesh = new THREE.Mesh(geometry, material.clone());
    markerMesh.visible = false;
    scene.add(markerMesh);

    markers.push({
      mesh: markerMesh,
      active: false,
      position: new THREE.Vector3(),
      lifetime: 0,
      maxLifetime: 0
    });
  }

  return {
    /**
     * Spawn hit marker at position
     * @param position - Hit location in world space
     * @param color - Marker color (hex number)
     */
    spawn(position: THREE.Vector3, color: number = 0xFFFFFF) {
      // Find inactive marker
      for (let i = 0; i < MARKER_COUNT; i++) {
        if (!markers[i].active) {
          markers[i].active = true;
          markers[i].position.copy(position);
          markers[i].mesh.position.copy(position);
          markers[i].mesh.visible = true;
          markers[i].mesh.material.color.setHex(color);
          markers[i].mesh.material.opacity = 0.8;
          markers[i].lifetime = 0;
          markers[i].maxLifetime = 0.3; // 300ms duration
          return;
        }
      }
    },

    /**
     * Update all hit markers
     */
    update(delta: number) {
      for (let i = 0; i < MARKER_COUNT; i++) {
        if (!markers[i].active) continue;

        markers[i].lifetime += delta;

        // Fade out and expand
        const progress = markers[i].lifetime / markers[i].maxLifetime;
        markers[i].mesh.material.opacity = 0.8 * (1 - progress);
        const scale = 1 + progress * 2; // Expand to 3x size
        markers[i].mesh.scale.set(scale, scale, 1);

        // Face camera
        markers[i].mesh.lookAt(camera.position);

        // Despawn when lifetime expires
        if (markers[i].lifetime >= markers[i].maxLifetime) {
          markers[i].active = false;
          markers[i].mesh.visible = false;
          markers[i].mesh.scale.set(1, 1, 1);
        }
      }
    }
  };
}
