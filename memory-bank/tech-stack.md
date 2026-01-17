# Tech Stack — Project Slipstream

## Status
**DECIDED: Three.js + TypeScript + Vite**

Decision made: 2025-01-15 (Rapid Prototype approach)

## Requirements

### Must Support
- 3D rendering with low-poly aesthetic (flat shading)
- Real-time physics for flight mechanics
- Procedural generation of infinite cloud sea and ocean
- Object pooling for performance
- Post-processing effects (bloom, fog, color grading)
- Audio system with low-pass filter capabilities
- Smooth camera manipulation with elastic lag
- 60 FPS target performance

### Platform Target
- **Primary**: Web browser (for maximum accessibility)
- **Secondary**: Desktop application (if performance demands it)

## Technology Candidates

### 3D Framework Options

#### Three.js
- **Pros**:
  - Largest community and ecosystem
  - Excellent WebGL abstraction
  - Built-in post-processing (bloom, fog)
  - Great for low-poly aesthetics
  - Extensive documentation
- **Cons**:
  - Performance can be challenging with infinite scenes
  - Manual floating origin implementation required

#### Babylon.js
- **Pros**:
  - More game-engine-like features
  - Better physics integration
  - Built-in asset pipeline
  - Strong TypeScript support
- **Cons**:
  - Steeper learning curve
  - Heavier framework

#### Unity (WebGL export)
- **Pros**:
  - Complete game engine
  - Built-in physics, audio, particle systems
  - Visual editor for rapid iteration
  - Proven floating origin solutions
- **Cons**:
  - Larger build size
  - More complex workflow for web deployment

### Language Options
- **TypeScript/JavaScript**: Required for web frameworks (Three.js, Babylon.js)
- **C#**: Required for Unity

## Decision Criteria

When choosing the stack, prioritize:

1. **Ability to implement "Liquid Motion"**: Smooth interpolation, elastic camera
2. **Performance with infinite scenes**: Object pooling, instanced meshes
3. **Audio capabilities**: Low-pass filters, spatial audio
4. **Rapid prototyping**: Quick iteration on feel and polish
5. **Post-processing**: Bloom, fog, color grading for "Permanent Golden Hour"

## Final Decision

**Three.js + TypeScript + Vite**

**Rationale**:
- Fastest iteration cycle for web-based 3D development
- Largest ecosystem and community support
- Excellent WebGL abstraction
- Built-in post-processing (bloom, fog)
- Great for low-poly aesthetics
- Extensive documentation
- Easy browser deployment for quick testing

**Development Approach**: Rapid prototype - use simple geometries initially, focus on core flight feel before adding polish.

## Tools
- **Version Control**: Git
- **Package Manager**: npm
- **Build Tool**: Vite
- **3D Library**: Three.js
- **Language**: TypeScript
- **Asset Creation**: Simple geometries initially (BoxGeometry), Blender for future assets
- **Audio**: To be added post-MVP
