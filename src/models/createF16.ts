import * as THREE from 'three';

/**
 * Creates a detailed low-poly F-16 fighter jet model.
 * Uses 14 geometric shapes for a recognizable F-16 silhouette.
 *
 * @returns THREE.Group containing all F-16 components
 */
export function createF16(): THREE.Group {
  const f16 = new THREE.Group();

  // Materials - Alien theme
  const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x8844AA }); // Metallic purple
  const cockpitMaterial = new THREE.MeshLambertMaterial({
    color: 0x00FF88, // Neon green
    transparent: true,
    opacity: 0.7
  });
  const darkMaterial = new THREE.MeshLambertMaterial({ color: 0x220033 }); // Deep purple
  const mediumMaterial = new THREE.MeshLambertMaterial({ color: 0x44AAFF }); // Cyan energy
  const missileMaterial = new THREE.MeshLambertMaterial({ color: 0xFF00AA }); // Magenta plasma
  const engineMaterial = new THREE.MeshLambertMaterial({
    color: 0x00FFFF, // Cyan ion drive
    emissive: 0x00FFFF,
    emissiveIntensity: 0.5
  });

  // === FUSELAGE (Main Body) ===
  const fuselageGeometry = new THREE.BoxGeometry(2, 1.5, 12);
  const fuselage = new THREE.Mesh(fuselageGeometry, bodyMaterial);
  fuselage.position.set(0, 0, 0);
  f16.add(fuselage);

  // === NOSE CONE ===
  const noseGeometry = new THREE.ConeGeometry(0.7, 3, 4);
  const nose = new THREE.Mesh(noseGeometry, bodyMaterial);
  nose.rotation.x = -Math.PI / 2; // Point forward
  nose.position.set(0, 0, 7.5);
  f16.add(nose);

  // === COCKPIT ===
  const cockpitGeometry = new THREE.BoxGeometry(1.2, 0.6, 1.5);
  const cockpit = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
  cockpit.position.set(0, 0.9, 2);
  f16.add(cockpit);

  // === CANOPY FRAME ===
  const frameGeometry = new THREE.BoxGeometry(1.3, 0.1, 1.6);
  const frame = new THREE.Mesh(frameGeometry, mediumMaterial);
  frame.position.set(0, 1.2, 2);
  f16.add(frame);

  // === WINGS ===
  const wingGeometry = new THREE.BoxGeometry(4, 0.2, 3);

  const leftWing = new THREE.Mesh(wingGeometry, bodyMaterial);
  leftWing.position.set(-3.5, 0, -1);
  leftWing.rotation.y = Math.PI * 0.1; // Slight sweep back
  f16.add(leftWing);

  const rightWing = new THREE.Mesh(wingGeometry, bodyMaterial);
  rightWing.position.set(3.5, 0, -1);
  rightWing.rotation.y = -Math.PI * 0.1; // Slight sweep back
  f16.add(rightWing);

  // === WING TIP MISSILES ===
  const missileGeometry = new THREE.CylinderGeometry(0.12, 0.12, 1.5, 6);
  const leftMissile = new THREE.Mesh(missileGeometry, missileMaterial);
  leftMissile.rotation.x = Math.PI / 2;
  leftMissile.position.set(-5, 0.2, -1);
  f16.add(leftMissile);

  const rightMissile = new THREE.Mesh(missileGeometry, missileMaterial);
  rightMissile.rotation.x = Math.PI / 2;
  rightMissile.position.set(5, 0.2, -1);
  f16.add(rightMissile);

  // === HORIZONTAL STABILIZERS ===
  const stabilizerGeometry = new THREE.BoxGeometry(2, 0.15, 1.5);

  const leftStabilizer = new THREE.Mesh(stabilizerGeometry, bodyMaterial);
  leftStabilizer.position.set(-1.2, 0.3, -6.5);
  leftStabilizer.rotation.y = Math.PI * 0.15; // Swept back
  f16.add(leftStabilizer);

  const rightStabilizer = new THREE.Mesh(stabilizerGeometry, bodyMaterial);
  rightStabilizer.position.set(1.2, 0.3, -6.5);
  rightStabilizer.rotation.y = -Math.PI * 0.15; // Swept back
  f16.add(rightStabilizer);

  // === VERTICAL STABILIZER (Tail Fin) ===
  const tailGeometry = new THREE.BoxGeometry(0.2, 2, 2);
  const tail = new THREE.Mesh(tailGeometry, bodyMaterial);
  tail.position.set(0, 1.5, -6);
  f16.add(tail);

  // === AIR INTAKES ===
  const intakeGeometry = new THREE.BoxGeometry(0.8, 0.7, 2);

  const leftIntake = new THREE.Mesh(intakeGeometry, mediumMaterial);
  leftIntake.position.set(-1.1, -0.2, 0);
  f16.add(leftIntake);

  const rightIntake = new THREE.Mesh(intakeGeometry, mediumMaterial);
  rightIntake.position.set(1.1, -0.2, 0);
  f16.add(rightIntake);

  // === ENGINE EXHAUST ===
  const exhaustGeometry = new THREE.CylinderGeometry(0.6, 0.8, 2, 8);
  const exhaust = new THREE.Mesh(exhaustGeometry, engineMaterial);
  exhaust.rotation.x = Math.PI / 2; // Orient backward
  exhaust.position.set(0, 0, -7);
  f16.add(exhaust);

  // === BELLY DETAIL ===
  const bellyGeometry = new THREE.BoxGeometry(0.3, 0.1, 6);
  const belly = new THREE.Mesh(bellyGeometry, mediumMaterial);
  belly.position.set(0, -0.8, 0);
  f16.add(belly);

  return f16;
}
