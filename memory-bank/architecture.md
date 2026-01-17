# Architecture — Project Slipstream

## High-Level System Structure

```
┌─────────────────────────────────────────────────────────────┐
│                         Game Loop                            │
│  (60 FPS target, deltaTime-based updates)                   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Core Systems                            │
├─────────────────┬─────────────────┬─────────────────────────┤
│  Flight System  │  Camera System  │  World Generation       │
│  - Input        │  - Tethering    │  - Procedural Clouds    │
│  - Physics      │  - Elastic Lag  │  - Ocean Rendering      │
│  - Movement     │  - Dynamic FOV  │  - Object Recycling     │
└─────────────────┴─────────────────┴─────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Manager Layer                           │
├─────────────────┬─────────────────┬─────────────────────────┤
│ Object Pool     │ Audio Manager   │ Visual Effects          │
│  - Clouds       │  - Music        │  - Bloom                │
│  - Missiles     │  - Wind Rush    │  - Fog                  │
│  - Particles    │  - Filters      │  - Trails               │
└─────────────────┴─────────────────┴─────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Rendering & Audio                          │
│  - 3D Scene Graph                                           │
│  - Post-Processing Pipeline                                 │
│  - Spatial Audio System                                     │
└─────────────────────────────────────────────────────────────┘
```

---

## Major Components

### 1. Flight System
**Responsibility**: Handle all player input and jet physics

- **Input Controller**
  - Capture keyboard input (W/S/A/D, Shift, Spacebar)
  - Independent key processing (each key affects its axis directly)
  - 4-stage acceleration system for responsive yet smooth controls

- **Orientation Controller**
  - Maintain accumulating pitch and yaw angles (radians)
  - Compute orientation from angles using Euler-to-Quaternion conversion
  - Use YXZ rotation order for coordinated climbing/diving turns
  - Extract forward vector from orientation for movement

- **Physics Controller**
  - Calculate velocity: forwardVector * speed
  - Apply ocean collision (skip-stone bounce)
  - Update position: position += velocity * deltaTime
  - Auto-forward momentum (plane always moves in nose direction)

- **Movement Smoother**
  - Apply exponential acceleration curves for liquid motion
  - Velocity-based rotation scaling (agile at low speed, stable at high speed)
  - Faster deceleration for snappy key release
  - Use deltaTime for frame-rate independence

**Flight State Structure**:
```typescript
flightState = {
  pitch: 0,                  // Accumulating pitch angle (radians)
  yaw: 0,                    // Accumulating yaw angle (radians)
  roll: 0,                   // Accumulating roll angle (radians) - auto-banks during turns
  currentPitchSpeed: 0,      // Current pitch rotation speed
  currentYawSpeed: 0,        // Current yaw rotation speed
  currentRollSpeed: 0,       // Current roll rotation speed
  speed: CONFIG.baseSpeed,
  velocity: new THREE.Vector3(0, 0, 0),
}
```

**Control Scheme**:
- W → increase pitch (nose up)
- S → decrease pitch (nose down)
- A → decrease yaw (turn left) + auto-bank left
- D → increase yaw (turn right) + auto-bank right
- Shift → afterburner (speed boost + FOV)
- Multiple keys work simultaneously (e.g., W + D = climbing right turn with banking)

**Movement Flow**:
1. **Stage 1 - Input Processing**: Normalized input values (-1 to 1) set by key states
2. **Stage 2 - Velocity Scaling**: Agility multiplier calculated based on current speed (1.3x at low speed, 0.85x at high speed)
3. **Stage 2.5 - Afterburner Boost**: If Shift held, multiply velocityMultiplier by 2.5x
4. **Stage 3 - Acceleration Curves**: Exponential curves apply acceleration/deceleration to rotation speeds
5. **Stage 4 - Angle Accumulation**: Pitch, yaw, and roll angles accumulate each frame
6. **Stage 5 - Auto-Banking**: Plane automatically banks (rolls) during turns based on yaw speed
7. **Stage 6 - Auto-Stabilization**: DISABLED - plane maintains orientation for free-flight
8. Orientation computed from angles (YXZ Euler order: yaw → pitch → roll)
9. Forward vector derived from orientation
10. Position updated: `position += forward * speed * deltaTime`

**Acceleration System**:
- Exponential curves replace simple linear interpolation
- Pitch: 1.8 rad/s² acceleration, 2.5 rad/s² deceleration, max 1.5 rad/s (after Session 15 tuning)
- Yaw: 1.5 rad/s² acceleration, 2.2 rad/s² deceleration, max 1.0 rad/s (after Session 15 tuning)
- Roll: 3.0 rad/s² acceleration, 4.0 rad/s² deceleration, max 2.0 rad/s
- Curve sharpness 1.5 for smooth, flowing motion
- Deceleration > acceleration for responsive key release
- Input lag reduced from ~10 frames to ~2-3 frames

**Auto-Banking System**:
- Plane automatically banks (rolls) when turning left/right
- Bank angle proportional to yaw speed for coordinated turns
- Maximum 60° bank angle clamp
- Bank strength: 1.2 (20% extra for dramatic effect)
- Wings level out smoothly when not turning (2.0 rad/s)

**Auto-Stabilization System**:
- Currently DISABLED for free-flight experience (enabled: false)
- When enabled: Pitch stabilizes to level (0) at 1.5 rad/s when no W/S input
- When enabled: Roll stabilizes to level (0) at 2.0 rad/s when no A/D input
- Yaw (heading) NOT stabilized - plane maintains direction for natural "coasting" feel
- Disabled state allows plane to continue indefinitely in nose direction

**Afterburner Agility System**:
- 2.5x rotation multiplier when Shift is held
- Creates two distinct flight modes:
  - Cruising: Smooth, majestic (1.5 rad/s pitch, 1.0 rad/s yaw)
  - Afterburner: Aggressive, highly responsive (3.75 rad/s pitch, 2.5 rad/s yaw, 5.0 rad/s roll)
- Applied after velocity scaling for compound effect
- Smooth transitions between modes

**Model System**:
```typescript
// Procedural F-16 model (src/models/createF16.ts)
const jet = createF16(); // Returns THREE.Group with 14 components
// 14 geometric shapes using Three.js primitives
// 5 material types for visual variety
// No external assets required
```

### 2. Camera System
**Responsibility**: Create the tethered, elastic camera feel

- **Tether Controller**
  - Maintain camera position relative to jet
  - Apply elastic lag on banking and diving
  - Smooth all camera movements

- **Dynamic FOV Controller**
  - Detect afterburner state (Shift key)
  - Subtly increase FOV during boost
  - Smooth FOV transitions

- **Camera Vibration**
  - Add subtle shake at high speeds
  - Increase vibration when "surfing" ocean

### 3. World Generation System
**Responsibility**: Create infinite procedural environment

- **Cloud Manager**
  - Spawn procedural cloud meshes around player
  - Maintain optimal cloud count
  - Recycle clouds as they move behind player

- **Ocean Manager**
  - Render infinite reflective ocean plane
  - Handle ocean material properties
  - Detect proximity to surface

- **Floating Origin Handler**
  - Track player position
  - Detect when coordinate threshold is reached
  - Reposition world around player
  - Reset all coordinate systems

- **Object Pool Manager**
  - Maintain pools of reusable objects (clouds, missiles, particles)
  - Handle object lifecycle (spawn/despawn)
  - Prevent memory leaks and GC spikes

### 4. Audio Manager
**Responsibility**: Create atmospheric, dynamic audio experience

- **Music Controller**
  - Play ambient lo-fi soundtrack
  - Loop seamlessly
  - Handle volume control

- **Wind Sound Controller**
  - Scale wind rush with player speed
  - Apply doppler effect if needed
  - Blend with other audio

- **Cloud Audio Filter**
  - Detect when player is inside cloud
  - Apply low-pass filter to all audio
  - Smooth filter transitions

### 5. Visual Effects System
**Responsibility**: Implement all post-processing and effects

- **Post-Processing Manager**
  - Apply bloom effect (high intensity)
  - Render distance fog (golden hour colors)
  - Handle color grading

- **Trail Renderer**
  - Generate wingtip vapor trails
  - Fade trails over time
  - Recycle trail particles

- **Particle System**
  - Handle kinetic firework explosions
  - Render ocean spray particles
  - Manage wind streak effects
  - Use object pooling for performance

### 6. Weapon System
**Responsibility**: Manage kinetic fireworks

- **Missile Launcher**
  - Spawn missiles on Spacebar press
  - Apply forward velocity to missiles
  - Track active missiles

- **Impact Handler**
  - Detect missile-cloud collisions
  - Trigger particle splash effects
  - Recycle missiles to pool

---

## Data Flow

### Input → Movement Flow
```
User Input (Keyboard)
    ↓ (smoothed)
Input Controller
    ↓
Physics Controller
    ↓ (velocity + rotation)
Jet Transform Update
    ↓
Camera System (follows with lag)
    ↓
Render
```

### World Generation Flow
```
Player Position Update
    ↓
Object Pool Manager (check spawn/despawn zones)
    ↓
Cloud/Ocean Manager (spawn new objects)
    ↓
Floating Origin Handler (check coordinate reset)
    ↓
Render Scene
```

### Audio Flow
```
Player State (speed, position, in-cloud?)
    ↓
Audio Manager
    ├─→ Wind Rush (scaled by speed)
    ├─→ Music (always playing)
    └─→ Cloud Filter (if in cloud)
    ↓
Audio Output
```

---

## Performance Architecture

### Object Pooling Strategy
- **Prewarm**: Create objects at startup
- **Reuse**: Never destroy, always recycle
- **Hierarchical**: Separate pools for clouds, missiles, particles

### Rendering Optimization
- **Instanced Meshes**: Use GPU instancing for clouds
- **LOD System**: Simplify distant objects
- **Frustum Culling**: Only render visible objects
- **Batching**: Group similar draw calls

### Memory Management
- **No Runtime Allocations**: All pools pre-allocated
- **Manual GC Control**: Trigger garbage collection during loading
- **Resource Unloading**: Clean up unused assets

---

## Key Architectural Principles

1. **Component Separation**: Each system has a single, clear responsibility
2. **Data-Driven Design**: Magic numbers stored in configuration, not hardcoded
3. **Event-Based Communication**: Systems communicate through events, not direct coupling
4. **Smoothness First**: All values interpolated, no instant changes
5. **Performance by Design**: Object pooling and instancing from the start
