import * as THREE from 'three';
import { CONFIG } from './config.js';
import { lerp, clamp } from './utils/math.js';
import { createF16 } from './models/createF16.js';
import { createPostProcessing } from './effects/postprocessing.js';
import { createWindStreaks } from './effects/windStreaks.js';
import { createCloudSystem } from './effects/cloudSystem.js';
import { createBulletSystem } from './effects/bulletSystem.js';
import { createTargetSystem } from './effects/targetSystem.js';
import { createExplosionSystem } from './effects/explosionSystem.js';
import { createBattleshipSystem } from './effects/battleshipSystem.js';
import { createHitParticleSystem } from './effects/hitParticleSystem.js';
import { createHitMarkerSystem } from './effects/hitMarkerSystem.js';

// Create THREE objects from config
const cameraOffset = new THREE.Vector3(...CONFIG.cameraOffset);

// Input tracking
const keys = {
  w: false,
  a: false,
  s: false,
  d: false,
  shift: false,
  space: false,
};

// Setup scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(CONFIG.environment.skyColor); // Sky blue - daytime
scene.fog = new THREE.FogExp2(CONFIG.environment.fogColor, CONFIG.environment.fogDensity); // Light blue-white fog

// Setup camera
const camera = new THREE.PerspectiveCamera(CONFIG.baseFov, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 100, 50);

// Setup renderer
const canvas = document.querySelector('#app') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Lighting - Daytime theme
const ambientLight = new THREE.AmbientLight(CONFIG.environment.ambientColor, CONFIG.environment.ambientIntensity); // Cool white ambient
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(CONFIG.environment.sunColor, CONFIG.environment.sunIntensity); // Bright sunlight
sunLight.position.set(100, 100, 50); // High noon angle (was 20, now 100)
sunLight.castShadow = false; // No shadows for clean aesthetic
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight(CONFIG.environment.rimColor, CONFIG.environment.rimIntensity); // White rim light
rimLight.position.set(-50, 80, -100); // Slightly higher for better angle
scene.add(rimLight);

// Post-processing (bloom for dreamy glow)
const postProcessing = createPostProcessing(renderer, scene, camera);

// Create F-16 fighter jet
const jet = createF16();
jet.position.set(0, CONFIG.spawnHeight, 0);
scene.add(jet);

// Create ocean (large vibrant blue plane)
const oceanGeometry = new THREE.PlaneGeometry(10000, 10000);
const oceanMaterial = new THREE.MeshLambertMaterial({
  color: CONFIG.environment.oceanColor, // Dodger blue - vibrant sunlit
  emissive: 0x004488, // Stronger glow for daylight
  emissiveIntensity: 0.3,
  side: THREE.DoubleSide
});
const ocean = new THREE.Mesh(oceanGeometry, oceanMaterial);
ocean.rotation.x = -Math.PI / 2; // Flat on ground
ocean.position.y = CONFIG.oceanHeight;
scene.add(ocean);

// Flight state
const flightState = {
  pitch: 0,                  // Accumulating pitch angle (radians)
  yaw: 0,                    // Accumulating yaw angle (radians)
  roll: 0,                   // Accumulating roll angle (radians) - auto-banks during turns
  currentPitchSpeed: 0,      // Current pitch rotation speed
  currentYawSpeed: 0,        // Current yaw rotation speed
  currentRollSpeed: 0,       // Current roll rotation speed
  speed: CONFIG.baseSpeed,
  velocity: new THREE.Vector3(0, 0, 0),
};

// Camera state for elastic lag
const cameraState = {
  position: new THREE.Vector3(0, 100, 50),
  quaternion: new THREE.Quaternion(), // Track camera rotation smoothly with quaternions
};

// Cloud system with improved visual quality
const cloudSystem = createCloudSystem(scene);

// Initialize clouds around spawn point
function initializeClouds() {
  for (let i = 0; i < CONFIG.clouds.count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = 200 + Math.random() * 800;
    const height = CONFIG.clouds.minHeight + Math.random() * (CONFIG.clouds.maxHeight - CONFIG.clouds.minHeight);

    const pos = new THREE.Vector3(
      Math.cos(angle) * distance,
      height,
      Math.sin(angle) * distance
    );
    cloudSystem.spawn(pos);
  }
}

initializeClouds();

// Wind streaks for afterburner visual feedback
const windStreaks = createWindStreaks(scene);

// Weapon systems
const bulletSystem = createBulletSystem(scene);
const targetSystem = createTargetSystem(scene);
const explosionSystem = createExplosionSystem(scene);

// Battleship boss enemy
const hitParticleSystem = createHitParticleSystem(scene);
const battleshipSystem = createBattleshipSystem(scene);

// Hit marker system for visual feedback
const hitMarkerSystem = createHitMarkerSystem(scene, camera);

// Crosshair for dynamic aiming
const crosshair = document.getElementById('crosshair');
if (!crosshair) {
  console.error('Crosshair element not found');
}

// Shooting cooldown
let lastShotTime = 0;
const SHOT_COOLDOWN = CONFIG.weapons.bullets.cooldown;

// Initialize targets and battleship around spawn point
const initialJetDirection = new THREE.Vector3(0, 0, 1);
targetSystem.initialize(jet.position, initialJetDirection);
battleshipSystem.initialize(jet.position, initialJetDirection);

// Input handlers
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key in keys) {
    (keys as any)[key] = true;
  }
  if (key === 'shift') keys.shift = true;
  if (key === ' ') keys.space = true;
});

window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  if (key in keys) {
    (keys as any)[key] = false;
  }
  if (key === 'shift') keys.shift = false;
  if (key === ' ') keys.space = false;
});

// Handle window resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Game loop
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.1); // Cap delta to prevent huge jumps

  // ===== STAGE 1: INPUT PROCESSING =====
  // Set target rotation speeds based on input (binary, but will be smoothed)
  let rawTargetPitchSpeed = 0;
  let rawTargetYawSpeed = 0;

  // Pitch control (nose up/down)
  if (keys.w) {
    rawTargetPitchSpeed = -1;  // Normalized input (-1 to 1)
  } else if (keys.s) {
    rawTargetPitchSpeed = 1;
  }

  // Yaw control (turn left/right)
  if (keys.a) {
    rawTargetYawSpeed = 1;     // Normalized input (-1 to 1)
  } else if (keys.d) {
    rawTargetYawSpeed = -1;
  }

  // ===== STAGE 2: VELOCITY-BASED SCALING =====
  // Calculate agility multiplier based on current speed
  // Low speed = more agile (1.3x), High speed = more stable (0.7x)
  let velocityMultiplier = 1.0;
  if (CONFIG.velocityScaling.enabled) {
    const speedRatio = (flightState.speed - CONFIG.velocityScaling.lowSpeedThreshold) /
                       (CONFIG.velocityScaling.highSpeedThreshold - CONFIG.velocityScaling.lowSpeedThreshold);
    velocityMultiplier = lerp(
      CONFIG.velocityScaling.minAgilityMultiplier,
      CONFIG.velocityScaling.maxStabilityMultiplier,
      clamp(speedRatio, 0, 1)
    );
  }

  // Apply afterburner rotation multiplier when Shift is held
  if (keys.shift) {
    velocityMultiplier *= CONFIG.afterburnerRotationMultiplier;
  }

  // Apply precision mode rotation multiplier when Spacebar is held (shooting)
  if (keys.space && CONFIG.precisionMode.enabled) {
    velocityMultiplier *= CONFIG.precisionMode.multiplier;
  }

  // ===== STAGE 3: ACCELERATION CURVE APPLICATION =====
  // Apply exponential acceleration curve for snappy yet smooth feel
  function applyAccelerationCurve(
    currentSpeed: number,
    targetInput: number,  // -1 to 1
    config: typeof CONFIG.acceleration.pitch,
    delta: number,
    velocityMultiplier: number
  ): number {

    // Determine target rotation speed (scaled by input and velocity)
    const targetSpeed = targetInput * config.maxRotationSpeed * velocityMultiplier;

    // Calculate the difference
    const difference = targetSpeed - currentSpeed;

    // Apply exponential curve to the difference
    // Formula: sign(diff) * abs(diff)^sharpness
    const curvedDifference = Math.sign(difference) * Math.pow(Math.abs(difference), config.curveSharpness);

    // Scale by acceleration rate and delta time
    const acceleration = (targetInput !== 0 ? config.accelerationRate : config.decelerationRate);

    // Apply acceleration with curve
    const newSpeed = currentSpeed + curvedDifference * acceleration * delta;

    // Clamp to max rotation speed
    return clamp(newSpeed, -config.maxRotationSpeed * velocityMultiplier, config.maxRotationSpeed * velocityMultiplier);
  }

  // Update rotation speeds with acceleration curves
  flightState.currentPitchSpeed = applyAccelerationCurve(
    flightState.currentPitchSpeed,
    rawTargetPitchSpeed,
    CONFIG.acceleration.pitch,
    delta,
    velocityMultiplier
  );

  flightState.currentYawSpeed = applyAccelerationCurve(
    flightState.currentYawSpeed,
    rawTargetYawSpeed,
    CONFIG.acceleration.yaw,
    delta,
    velocityMultiplier
  );

  // ===== STAGE 4: ANGLE ACCUMULATION =====
  // Accumulate pitch and yaw angles
  flightState.pitch += flightState.currentPitchSpeed * delta;
  flightState.yaw += flightState.currentYawSpeed * delta;

  // ===== STAGE 5: AUTO-BANKING =====
  // Automatically bank (roll) the plane when turning left/right
  // This creates coordinated turns like a real aircraft
  if (CONFIG.autoBank.enabled) {
    // Calculate target bank angle based on yaw speed (negative = left turn, positive = right turn)
    // Left turn (positive yaw speed) → bank left (negative roll)
    // Right turn (negative yaw speed) → bank right (positive roll)
    const targetBankAngle = -flightState.currentYawSpeed * CONFIG.autoBank.bankStrength;

    // Clamp to maximum bank angle
    const clampedTargetBankAngle = clamp(
      targetBankAngle,
      -CONFIG.autoBank.maxBankAngle,
      CONFIG.autoBank.maxBankAngle
    );

    // Smoothly interpolate current roll toward target bank angle
    // Using simple lerp for quick, snappy banking response
    const rollDifference = clampedTargetBankAngle - flightState.roll;
    flightState.roll += rollDifference * CONFIG.autoBank.levelOutSpeed * delta;
  }

  // ===== STAGE 6: AUTO-STABILIZATION =====
  // Automatically stabilize the plane to steady level flight when no input
  // This prevents the plane from drifting due to accumulated pitch/yaw angles
  if (CONFIG.autoStabilize.enabled) {
    // Check if any pitch input is active
    const hasPitchInput = keys.w || keys.s;
    // Check if any yaw input is active
    const hasYawInput = keys.a || keys.d;

    // Stabilize pitch: gradually return to level (0) when no input
    if (!hasPitchInput) {
      flightState.pitch = lerp(
        flightState.pitch,
        0,
        CONFIG.autoStabilize.pitchStabilizationSpeed * delta
      );
    }

    // Stabilize roll: gradually return to level (0) when no input
    if (!hasYawInput) {
      flightState.roll = lerp(
        flightState.roll,
        0,
        CONFIG.autoStabilize.rollStabilizationSpeed * delta
      );
    }

    // Note: We don't stabilize yaw (heading) - let the plane keep its direction
    // This feels more natural and allows the plane to "coast" in its current direction
  }

  // Afterburner
  const targetSpeed = keys.shift ? CONFIG.afterburnerSpeed : CONFIG.baseSpeed;
  flightState.speed = lerp(flightState.speed, targetSpeed, CONFIG.lerpFactor);

  // Dynamic FOV on afterburner
  const targetFov = keys.shift ? CONFIG.afterburnerFov : CONFIG.baseFov;
  camera.fov = lerp(camera.fov, targetFov, CONFIG.lerpFactor);
  camera.updateProjectionMatrix();

  // Compute jet orientation from accumulated pitch, yaw, and roll angles
  // Using YXZ rotation order: yaw (Y), then pitch (X), then roll (Z)
  // This creates coordinated climbing/diving turns with banking
  const orientation = new THREE.Quaternion();
  orientation.setFromEuler(new THREE.Euler(
    flightState.pitch,  // X-axis rotation (nose up/down)
    flightState.yaw,    // Y-axis rotation (turn left/right)
    flightState.roll,   // Z-axis rotation (bank left/right)
    'YXZ'               // Rotation order: Y → X → Z
  ));

  jet.quaternion.copy(orientation);

  // Calculate velocity based on jet's forward direction
  const forward = new THREE.Vector3(0, 0, 1);
  forward.applyQuaternion(jet.quaternion);
  flightState.velocity.copy(forward).multiplyScalar(flightState.speed);

  // Move jet
  jet.position.add(flightState.velocity.clone().multiplyScalar(delta));

  // Ocean collision detection (skip-stone bounce)
  if (jet.position.y <= CONFIG.oceanHeight + 1) {
    // Bounce up with damped velocity
    jet.position.y = CONFIG.oceanHeight + 1;
    flightState.velocity.y = Math.abs(flightState.velocity.y) * 0.5; // Bounce with 50% energy
  }

  // Make ocean follow player horizontally (infinite ocean illusion)
  ocean.position.x = jet.position.x;
  ocean.position.z = jet.position.z;

  // Cloud recycling system
  cloudSystem.update(delta, jet.position, jet.quaternion);

  // Update wind streaks (afterburner visual feedback)
  windStreaks.update(delta, camera, keys.shift);

  // Shooting system - handle Spacebar input
  if (keys.space) {
    const currentTime = performance.now() / 1000;
    if (currentTime - lastShotTime >= SHOT_COOLDOWN) {
      lastShotTime = currentTime;

      // Calculate bullet spawn position at nose of plane
      const forward = new THREE.Vector3(0, 0, 1);
      forward.applyQuaternion(jet.quaternion);

      const noseOffset = 10; // Bullets spawn 10 units ahead of plane center
      const spawnPos = jet.position.clone();
      spawnPos.add(forward.clone().multiplyScalar(noseOffset));

      // Fire bullet
      bulletSystem.spawn(spawnPos, forward);
    }
  }

  // Update bullet system and get active bullet positions
  const bulletPositions = bulletSystem.update(delta);

  // Update target system with collision detection
  const jetForward = new THREE.Vector3(0, 0, 1);
  jetForward.applyQuaternion(jet.quaternion);
  const result = targetSystem.update(delta, jet.position, jetForward, bulletPositions);

  // Trigger explosions at hit positions
  if (result.hits > 0) {
    for (const hitPos of result.hitPositions) {
      explosionSystem.explode(hitPos);
      hitMarkerSystem.spawn(hitPos, 0xFF4444); // Red markers for targets
    }
  }

  // Update explosion effects
  explosionSystem.update(delta);

  // Update hit markers
  hitMarkerSystem.update(delta);

  // Update battleship system
  const battleshipResult = battleshipSystem.update(
    delta,
    jet.position,
    jetForward,
    bulletPositions
  );

  // Handle hits (small orange particles at impact points)
  if (battleshipResult.hits > 0) {
    for (const hitPos of battleshipResult.hitPositions) {
      hitParticleSystem.spawn(hitPos);
      hitMarkerSystem.spawn(hitPos, 0x00AAFF); // Cyan markers for ship
    }
  }

  // Handle destruction (massive explosion)
  if (battleshipResult.destroyed && battleshipResult.destroyPosition) {
    // Central explosion
    explosionSystem.explode(battleshipResult.destroyPosition);

    // Additional explosions for dramatic effect
    for (let i = 0; i < 5; i++) {
      const offset = new THREE.Vector3(
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20
      );
      explosionSystem.explode(battleshipResult.destroyPosition.clone().add(offset));
    }
  }

  // Update hit particles
  hitParticleSystem.update(delta);

  // Handle ship bullets hitting player
  if (battleshipResult.shipBulletPositions.length > 0) {
    for (const bulletPos of battleshipResult.shipBulletPositions) {
      const distance = jet.position.distanceTo(bulletPos);
      if (distance < 5) {  // Player hit radius (5 units)
        // Player hit! Camera shake for visual feedback
        cameraState.position.y += 2;
        // TODO: Add player health system
      }
    }
  }

  // Floating origin system (reset coordinates to prevent precision jitter)
  const distanceFromOrigin = jet.position.length();
  if (distanceFromOrigin > CONFIG.originResetDistance) {
    // Calculate offset
    const offset = jet.position.clone();

    // Reset jet position
    jet.position.set(0, jet.position.y, 0);

    // Reset camera position
    cameraState.position.sub(offset);

    // Reset ocean position
    ocean.position.x = 0;
    ocean.position.z = 0;

    // Reset cloud system with gradual respawn
    cloudSystem.resetAll(jet.position, jet.quaternion);

    // Reset bullet, target, explosion, and battleship systems
    bulletSystem.resetAll();
    targetSystem.resetAll();
    explosionSystem.resetAll();
    battleshipSystem.resetAll();
    hitParticleSystem.resetAll();
  }

  // Calculate camera target position (behind and above jet)
  // Camera is rigidly attached to plane's local space
  const targetCameraPosition = jet.position.clone();
  targetCameraPosition.add(cameraOffset.clone().applyQuaternion(jet.quaternion));

  // Apply elastic lag to camera position
  cameraState.position.lerp(targetCameraPosition, CONFIG.cameraLerpFactor);
  camera.position.copy(cameraState.position);

  // Smoothly interpolate camera rotation using spherical linear interpolation
  // This eliminates jitter and creates smooth rotation transitions during maneuvers
  // Important: Plane moves in +Z direction, but Three.js cameras look down -Z by default
  // We need to rotate the camera 180° around Y to face forward (same direction as plane's nose)
  const targetQuaternion = jet.quaternion.clone();
  const yawFix = new THREE.Quaternion();
  yawFix.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI); // 180° rotation around Y
  targetQuaternion.multiply(yawFix);
  camera.quaternion.slerp(targetQuaternion, CONFIG.cameraRotationLerpFactor);

  // Update crosshair position to match bullet trajectory at distance
  if (crosshair) {
    // Aim point: 200 units ahead of jet (where bullets will be)
    const aimDistance = 200;
    const aimOffset = new THREE.Vector3(0, 0, aimDistance);
    aimOffset.applyQuaternion(jet.quaternion);
    const aimWorld = jet.position.clone().add(aimOffset);

    const screenPosition = aimWorld.clone().project(camera);

    const x = (screenPosition.x * 0.5 + 0.5) * 100;
    const y = (-(screenPosition.y * 0.5) + 0.5) * 100;

    crosshair.style.left = `${x}%`;
    crosshair.style.top = `${y}%`;

    // Hide if behind camera
    crosshair.style.display = screenPosition.z > 1 ? 'none' : 'block';
  }

  // Render with post-processing (bloom)
  postProcessing.composer.render();
}

animate();
