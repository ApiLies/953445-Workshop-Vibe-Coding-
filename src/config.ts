// Game configuration constants
export const CONFIG = {
  // Flight
  baseSpeed: 100,
  afterburnerSpeed: 200,
  rotationSpeed: 1.5,
  lerpFactor: 0.1,

  // NEW: Acceleration system for responsive controls
  acceleration: {
    pitch: {
      accelerationRate: 1.8,      // Slightly faster (was 1.5)
      decelerationRate: 2.5,      // Slightly faster (was 2.0)
      maxRotationSpeed: 1.5,      // Increased from 1.2 for better turning
      minRotationSpeed: 0.3,      // Unchanged
      curveSharpness: 1.5,        // Unchanged
    },
    yaw: {
      accelerationRate: 1.5,      // Increased from 1.2
      decelerationRate: 2.2,      // Increased from 1.8
      maxRotationSpeed: 1.0,      // Increased from 0.8 for better turning
      minRotationSpeed: 0.2,      // Unchanged
      curveSharpness: 1.5,        // Unchanged
    },
    roll: {
      accelerationRate: 3.0,      // Unchanged
      decelerationRate: 4.0,      // Unchanged
      maxRotationSpeed: 2.0,      // Unchanged
      minRotationSpeed: 0.3,      // Unchanged
      curveSharpness: 1.5,        // Unchanged
    }
  },

  // NEW: Velocity-based scaling for speed-dependent agility
  velocityScaling: {
    enabled: true,
    lowSpeedThreshold: 80,        // Below this = more agile
    highSpeedThreshold: 180,      // Above this = more stable
    minAgilityMultiplier: 1.3,    // Increased agility for normal flight
    maxStabilityMultiplier: 0.85, // Less severe stability reduction (was 0.7)
  },

  // NEW: Afterburner rotation multiplier
  afterburnerRotationMultiplier: 2.5,  // 2.5x faster rotation when Shift is held

  // NEW: Precision aiming mode - reduces rotation sensitivity when shooting
  precisionMode: {
    enabled: true,
    multiplier: 0.4,              // 60% reduction in pitch/yaw sensitivity (increased from 0.3)
    rollMultiplier: 0.5,          // 50% reduction in roll sensitivity (gentler)
  },

  // NEW: Auto-banking system for coordinated turns
  autoBank: {
    enabled: true,                // Enable automatic banking when turning
    bankStrength: 0.8,            // Gentler banking for smoother turns (was 1.2)
    maxBankAngle: Math.PI / 4,    // Reduced max bank to 45 degrees (was 60)
    levelOutSpeed: 1.5,           // Slower level-out for smoothness (was 2.0)
  },

  // NEW: Auto-stabilization for steady level flight
  autoStabilize: {
    enabled: false,               // Enable automatic stabilization (disabled for free-flight)
    pitchStabilizationSpeed: 1.5, // How fast to level pitch (rad/s)
    yawStabilizationSpeed: 0.5,   // How fast to stop yaw rotation (rad/s)
    rollStabilizationSpeed: 2.0,  // How fast to level roll (rad/s)
  },

  // Camera
  cameraOffset: [0, 8, -35] as [number, number, number],
  cameraLerpFactor: 0.12, // More responsive, reduces disconnection
  cameraRotationLerpFactor: 0.08, // Smooth but responsive rotation
  baseFov: 75,
  afterburnerFov: 90,

  // World
  oceanHeight: 0,
  spawnHeight: 100,

  // Floating origin
  originResetDistance: 10000, // Reset coordinates when player travels 10000 units

  // Visual effects
  postProcessing: {
    bloom: {
      strength: 0.8,      // Crisp daytime glow (reduced from 1.5)
      radius: 0.3,        // Smaller spread for cleaner look
      threshold: 0.9      // Higher threshold for subtle effect
    }
  },

  environment: {
    skyColor: 0x87CEEB,          // Sky blue (classic daytime)
    fogColor: 0x9AD4E6,           // Light blue-white fog
    fogDensity: 0.0006,          // Less dense for clearer visibility
    oceanColor: 0x1E90FF,         // Dodger blue (vibrant sunlit)
    sunColor: 0xFFFFF0,           // Warm white (near pure)
    sunIntensity: 1.5,            // Brighter for daytime
    ambientColor: 0xE0F0FF,       // Cool white ambient
    ambientIntensity: 0.7,        // Much brighter (was 0.4)
    rimColor: 0xFFFFFF,           // Pure white rim light
    rimIntensity: 0.5             // Stronger for definition
  },

  clouds: {
    count: 40,                    // Reduced from 80 for much less density
    spawnDistance: 1500,          // INCREASED from 800 - clouds spawn further ahead (87.5% increase)
    despawnDistance: 2000,        // INCREASED from 1000 - clouds stay visible longer (100% increase)
    minHeight: 150,               // Minimum spawn height
    maxHeight: 350,               // Maximum spawn height
    lateralSpread: 4000,          // Massive spread (was 3000)

    // NEW: Spawn rate limiting
    maxSpawnsPerSecond: 2,        // Maximum 2 clouds per second
    spawnCheckInterval: 3,        // Check for spawn every 3 frames (~20 FPS)
    maxSpawnsPerCheck: 1,         // Maximum 1 cloud per spawn check

    // NEW: Gradual respawn
    respawnBatchSize: 5,          // Respawn 5 clouds immediately on reset
    respawnInterval: 0.5          // Respawn remaining every 0.5 seconds
  },

  effects: {
    windStreaks: {
      count: 100,
      minSpeed: 50,
      maxSpeed: 150,
      opacity: 0.3
    },
    explosions: {
      shardCount: 25,           // Total shards per explosion (15 core + 10 outer)
      sparkleCount: 8,          // Small sparkles per explosion
      minLifetime: 0.8,         // Minimum particle lifetime (seconds)
      maxLifetime: 1.2,         // Maximum particle lifetime (seconds)
      minSpeed: 100,            // Minimum burst speed
      maxSpeed: 250,            // Maximum burst speed
      coreColor: 0xFFAA00,      // Orange/yellow core shards
      outerColor: 0xFF4400,     // Red/orange outer shards
      sparkleColor: 0xFFFF88    // Yellow/white sparkles
    }
  },

  // Weapons system
  weapons: {
    bullets: {
      count: 50,                  // Object pool size
      speed: 500,                 // Bullet velocity (units/second)
      lifetime: 2,                // Seconds before despawn
      cooldown: 0.1,              // Seconds between shots
      size: [0.5, 0.5, 2] as [number, number, number]  // Bullet dimensions
    },
    targets: {
      count: 8,                   // INCREASED from 3 - more targets for constant engagement
      spawnDistance: 300,         // Distance ahead to spawn targets
      minHeight: 100,             // Minimum spawn height
      maxHeight: 400,             // Maximum spawn height
      lateralSpread: 4000,        // INCREASED from 500 - targets spread across vast area (8x wider)
      size: 8,                    // Target radius
      color: 0xFF4444             // Bright red
    }
  },

  // Battleship boss enemy system
  battleships: {
    count: 1,                        // Single boss encounter
    spawnDistance: 600,              // Further than targets (major objective)
    minHeight: 0,                    // Ocean surface height
    maxHeight: 0,                    // Fixed at water level
    lateralSpread: 2000,             // Can spawn far to sides

    size: {
      length: 80,                    // Hull length
      width: 20,                     // Hull width
      height: 15,                    // Hull height
      towerHeight: 12,               // Bridge tower height
      funnelCount: 2                 // Number of funnels
    },

    health: {
      maxHP: 1000,                   // 1000 hits to destroy (extreme endurance test)
      respawnDelay: 30,              // 30 seconds before respawn (longer for harder boss)
    },

    collision: {
      hitRadius: 22,                 // REDUCED from 40 - requires precise aiming
      damagePerHit: 1                // Each bullet deals 1 damage
    },

    weapons: {
      enabled: true,                 // Ship shoots back
      fireRate: 0.4,                 // Seconds between shots (2x faster - very aggressive)
      bulletSpeed: 200,              // Slower than player bullets (500)
      bulletLifetime: 4,             // Longer lifetime to reach player
      spread: 0.3,                   // Shot spread (radians) - not perfectly accurate
      maxRange: 800,                 // Maximum shooting range (units)
    },

    visual: {
      hullColor: 0x44AA44,           // Bioluminescent green
      deckColor: 0x224444,           // Dark teal organic surface
      towerColor: 0x884488,          // Purple alien structures
      funnelColor: 0xFF8800,         // Glowing orange energy cores
      glowColor: 0x00FF00,           // Green bioluminescence
      glowIntensity: 0.3,            // Subtle glow (increases as damaged)
      damagedGlow: 0.5,              // Glow when damaged (60-30 HP)
      criticalGlow: 0.8              // Intense glow when critical (29-1 HP)
    },

    movement: {
      speed: 15,                     // Slow forward movement
      bobAmplitude: 2,               // Vertical bobbing on waves
      bobFrequency: 0.5              // Bobbing speed
    }
  },

  // Hit particle effects (small bursts at impact points)
  hitParticles: {
    count: 40,                       // Object pool for hit effects
    particlesPerHit: 8,              // Small burst (vs 33 for full explosion)
    minLifetime: 0.3,                // Short-lived (vs 0.8-1.2 for explosions)
    maxLifetime: 0.5,
    minSpeed: 50,                    // Slower than explosion particles (100-250)
    maxSpeed: 120,
    size: 0.8,                       // Smaller than explosion shards (1.2-1.5)
    color: 0xFFAA00,                 // Orange/yellow sparks
    emissiveColor: 0xFF4400,         // Red-orange emissive
    emissiveIntensity: 0.6           // Bright but brief
  }
};
