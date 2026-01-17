# Implementation Plan — Project Slipstream

## Development Approach

**Rapid Prototype**: Quick prototype first - Use simple geometries and placeholder audio. Focus on getting core flight feel working before adding polish.

**MVP Scope**: Core flight only - Liquid motion, tethered camera, ocean bounce, procedural clouds. Bloom/fog/audio added later once flight feels right.

**Technology**: Three.js + TypeScript + Vite (decided 2025-01-15)

---

## High-Level Development Phases

### Phase 1: Foundation (Day 1-2)
**Goal**: Get a box flying with basic movement

### Phase 2: Core Flight Feel (Day 3-4)
**Goal**: Liquid motion physics and tethered camera

### Phase 3: World Generation (Day 5-7)
**Goal**: Infinite procedural environment

### Post-MVP Polish (After Core Flight Feels Perfect)
**Goal**: Add bloom, fog, audio, and kinetic features ONLY after Phase 3 feels amazing

---

## Step-by-Step Build Plan (Rapid Prototype)

### Phase 1: Foundation (Day 1-2)
**Goal**: Get a box flying with basic movement

1. **Project Setup** (30 min)
   - `npm create vite@latest` with TypeScript
   - `npm install three`
   - Set up dev server

2. **Basic Scene** (1 hour)
   - Three.js scene, camera, renderer
   - Simple lighting (ambient + directional)
   - Game loop with requestAnimationFrame

3. **F-16 Placeholder** (30 min)
   - Single BoxGeometry
   - Basic white material
   - Position at (0, 100, 0)

4. **Basic Movement** (2-3 hours)
   - Track W/S/A/D keys
   - Pitch (W/S) = rotate X
   - Roll (A/D) = rotate Z
   - Move forward in nose direction
   - Simple lerp smoothing

**Deliverable**: White box that flies with pitch/roll controls

---

### Phase 2: Core Flight Feel (Day 3-4)
**Goal**: Liquid motion and tethered camera

5. **Liquid Motion** (2-3 hours)
   - Velocity-based movement
   - Lerp all rotations
   - Acceleration/deceleration
   - Delta time on everything

6. **Tethered Camera** (2-3 hours)
   - Third-person offset
   - Position lag (smooth follow)
   - Rotation lag (bank with jet)
   - Tune elastic feel

7. **Ocean & Collision** (1-2 hours)
   - Large plane for ocean
   - Simple material
   - Height-based collision
   - Skip-stone bounce (reverse velocity)

8. **Afterburner** (1 hour)
   - Detect Shift key
   - Speed multiplier
   - Dynamic FOV

**Deliverable**: Smooth, liquid flight with ocean bounce

---

### Phase 3: World Generation (Day 5-7)
**Goal**: Infinite procedural environment

9. **Procedural Clouds** (3-4 hours)
   - Simple box-based clouds
   - Spawn randomly around player
   - Fixed array (activate/deactivate)

10. **Object Recycling** (2-3 hours)
    - Despawn behind player
    - Spawn ahead
    - Maintain count

11. **Floating Origin** (2-3 hours)
    - Track distance from origin
    - Reset at threshold (10,000 units)
    - Test for jitter

12. **Ocean Follow** (1 hour)
    - Ocean plane follows player
    - Maintain height

**Deliverable**: Infinite cloud sea with floating origin

---

### Post-MVP Polish (After Core Flight Feels Perfect)

**ONLY start these once Phase 3 feels amazing to play**:

13. **Post-Processing** - Bloom, fog for atmosphere
14. **Vapor Trails** - Wingtip particles
15. **Audio** - Music, wind, cloud filter
16. **Kinetic Features** - Fireworks (Spacebar), surf effect
17. **Performance** - Optimized pooling, instanced meshes

**Critical**: Don't add polish until the core flight feels incredible. The feel is the game.

---

## File Structure (Minimal MVP)

```
src/
├── main.ts                    # Entry point
├── config.ts                  # Constants (speed, FOV, etc.)
├── systems/
│   ├── GameLoop.ts            # Delta time loop
│   ├── FlightSystem.ts        # Input, physics
│   ├── CameraSystem.ts        # Tethered camera
│   └── WorldSystem.ts         # Clouds, ocean, origin
└── utils/
    └── math.ts                # Lerp, clamp
```

**Note**: Keep it minimal. Add structure only when needed.

---

## Key Principles (Rapid Prototype)

### Simplify Everything
- **Geometries**: Use boxes, not detailed models
- **Materials**: Basic colors, no textures
- **Audio**: Skip until core flight works
- **Post-processing**: Skip until core flight works

### Feel Over Features
- **Polish camera early**: Elastic lag is core
- **Tune parameters constantly**: Adjust as we go
- **Test feel daily**: If it's not fun, fix it first

### Iterate Quickly
- **Each phase is playable**: Test at end of each phase
- **Gradual complexity**: One system at a time
- **Kill features**: If it adds stress, cut it
