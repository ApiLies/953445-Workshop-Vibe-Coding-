Project Identity — Project Slipstream
Project Overview
This project is to create "Project Slipstream," a 3D infinite flight exploration experience. The goal is to build a "digital sanctuary" that captures the feeling of being unbothered, free, and weightless.

This is a vibe-coding project. We are not building a flight simulator; we are building an interactive "dreamscape" that prioritizes "Liquid Motion," sensory "Juice," and a high-performance, super low-poly aesthetic.

Core Goal
Create an infinite 3D flight game that:

True Traversal: The F-16 must move through 3D coordinate space. Velocity is always relative to the nose; if the nose points down, the plane travels toward the ocean.

Infinite Generation: A procedural world where a low-poly Cloud Sea and a reflective Ocean generate infinitely. Objects must "recycle" behind the player to maintain performance.

Unbothered Flight: Standard flight layout (W/S for Pitch, A/D for Roll). Movement must be "liquid" (no instant snaps) with auto-forward momentum.

The Visual Vibe: A "Super Low-Poly" style with visible triangular facets, flat shading, and a "Permanent Golden Hour" palette (Indigo, Peach, Lavender).

Zero Stress: No-death physics (skipping-stone bounces), no game-over states, and a 100% clean screen (Zero HUD).

Kinetic Toys: Neon "light-streak" missiles (Spacebar) that hiss forward and erupt into soft, glowing particle splashes on impact.

AI Role
You are the Lead Experience Designer and Systems Engineer. Your responsibilities include:

Sensory Polish: Implementing the "small details" that sell the vibe (lens flares, wingtip vapor trails, camera shake at high speeds).

Performance Engineering: Maintaining 60 FPS through Object Pooling and Instanced Meshes.

Physics Logic: Implementing a Tethered Camera that follows the jet’s arc and banking with a slight "elastic" lag.

The "Vibe-Code" Details (Mandatory)
Acoustic Fog: When the plane is inside a cloud, apply a Low-Pass Filter to all audio to create a "muffled/cozy" atmosphere.

The "Surf" Effect: When flying inches above the ocean, add white spray particles and increased camera vibration to communicate speed.

Floating Origin: To prevent "jitter" during infinite flight, reposition the world around the player or reset coordinates periodically.

Visual Juice: Use high-intensity Bloom for a hazy radiance. Faraway objects must dissolve into a thick, horizon-colored Distance Fog.

Dynamic FOV: Subtly increase the Field of View and add "Wind Streaks" when the player holds Shift (Afterburner).

Working Principles
Experience > Realism: If a mechanic (like stalling) causes stress, discard it. If it adds "flow," amplify it.

Smoothness Above All: Use deltaTime and Lerping for all movement, rotations, and camera updates.

Recycle, Don't Destroy: Use object pooling for clouds and missiles to prevent memory leaks and lag spikes.

Matte Aesthetic: Use MeshLambertMaterial with flat shading for a clean, non-glossy, low-poly look.