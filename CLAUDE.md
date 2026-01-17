# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Project Slipstream** is a 3D infinite flight exploration experience built as a "digital sanctuary." This is a vibe-coding project that prioritizes "Liquid Motion," sensory polish, and a super low-poly aesthetic over traditional flight simulator mechanics.

**Current Status**: Planning phase - no code implementation yet. Technology stack decision pending (Three.js vs Babylon.js vs Unity).

## Memory Bank System

**CRITICAL**: Before planning or coding, ALWAYS read the memory-bank folder:
- [memory-bank/](memory-bank/) - Long-term project memory and documentation
- [memory-bank/architecture.md](memory-bank/architecture.md) - System architecture, component responsibilities, and data flows
- [memory-bank/tech-stack.md](memory-bank/tech-stack.md) - Technology options and decision criteria
- [memory-bank/implementation-plan.md](memory-bank/implementation-plan.md) - 6-phase development roadmap with 24 steps
- [memory-bank/progress.md](memory-bank/progress.md) - Development log and milestone tracking

**After major decisions or features, update the relevant memory-bank files.**

## Core Philosophy

This is **not** a flight simulator—it's an interactive dreamscape. Key principle: **Experience > Realism**. If a mechanic causes stress (like stalling), discard it. If it adds "flow," amplify it.

## High-Level Architecture

The system is organized into 6 major components with clear separation of concerns:

1. **Flight System** - Input capture, physics (velocity based on nose direction), liquid motion smoothing
2. **Camera System** - Tethered following with elastic lag, dynamic FOV, vibration
3. **World Generation** - Procedural clouds/ocean, floating origin, infinite traversal
4. **Audio Manager** - Lo-fi music, speed-scaled wind rush, cloud low-pass filtering
5. **Visual Effects** - Bloom, fog, vapor trails, particle systems
6. **Weapon System** - Kinetic fireworks (Spacebar), particle splashes

**Key Data Flow**: Input → Input Controller → Physics Controller → Jet Transform → Camera (with lag) → Render

## Technical Implementation Principles

### Movement & Physics
- **True 3D Traversal**: F-16 velocity is always relative to nose direction
- **Liquid Motion**: All movement uses deltaTime + Lerping. No instant snaps.
- **No-Death Physics**: Ocean contact creates "skipping stone" bounce

### Performance Architecture
- **Object Pooling**: Mandatory for clouds, missiles, particles. Never destroy, always recycle.
- **Instanced Meshes**: Use GPU instancing for clouds
- **Floating Origin**: Reposition world around player to prevent jitter at large coordinates
- **60 FPS Target**: Pre-warm object pools at startup

### Controls
- W/S: Pitch (up/down)
- A/D: Roll (left/right)
- Shift: Afterburner (speed boost + dynamic FOV + wind streaks)
- Spacebar: Fire kinetic fireworks

## Aesthetic Direction

**Visuals**: Super low-poly, flat shading (MeshLambertMaterial), permanent golden hour palette (indigo → peach/lavender), heavy bloom, thick distance fog

**Audio**: Atmospheric lo-fi with dynamic low-pass filter when inside clouds

## Mandatory "Vibe-Code" Features

1. **Acoustic Fog**: Low-pass audio filter when inside clouds
2. **The "Surf" Effect**: Spray particles + camera vibration when flying inches above ocean
3. **Kinetic Fireworks**: Spacebar fires neon light-streak missiles with particle splashes
4. **Visual Juice**: High-intensity bloom, distance fog dissolve
5. **Wind Streaks**: Visual effect during afterburner (Shift)

## Zero-Constraint Design

- **Zero HUD**: 100% clean screen
- **No Invisible Walls**: True infinite flight
- **No Stress**: No fuel, combat, stalling, or death

---
*This project prioritizes "feeling" over "features.* When in doubt, choose the option that enhances the sense of weightless, unbothered flow.*