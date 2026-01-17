import * as THREE from 'three';
import { CONFIG } from '../config.js';

/**
 * Creates a realistic low-poly battleship model
 * Uses 50-70 geometric shapes combined into recognizable naval vessel silhouette
 * Target: 5,000-7,000 triangles while maintaining 60 FPS
 *
 * @returns THREE.Group containing all battleship components
 */
export function createBattleship(): THREE.Group {
  const ship = new THREE.Group();
  const config = CONFIG.battleships;

  // === MATERIALS - Realistic Naval Colors ===
  const hullMaterial = new THREE.MeshLambertMaterial({ color: 0x445566 }); // Navy gray
  const deckMaterial = new THREE.MeshLambertMaterial({ color: 0x667788 }); // Weathered deck gray
  const superstructureMaterial = new THREE.MeshLambertMaterial({ color: 0x8899aa }); // Light gray superstructure
  const darkMetalMaterial = new THREE.MeshLambertMaterial({ color: 0x333344 }); // Dark metal parts
  const glassMaterial = new THREE.MeshLambertMaterial({
    color: 0x88aacc,  // Glass blue
    transparent: true,
    opacity: 0.7
  });
  const rustMaterial = new THREE.MeshLambertMaterial({ color:0x8B4513 }); // Rusty orange

  // === MAIN HULL (Multi-Segment Hull for realistic bow curve) ===
  // Bow section (tapered forward)
  const hullBowGeom = new THREE.BoxGeometry(12, 15, 18);
  const hullBow = new THREE.Mesh(hullBowGeom, hullMaterial);
  hullBow.position.set(0, 7.5, 32);
  ship.add(hullBow);

  // Forward section
  const hullFwdGeom = new THREE.BoxGeometry(18, 15, 20);
  const hullFwd = new THREE.Mesh(hullFwdGeom, hullMaterial);
  hullFwd.position.set(0, 7.5, 17.5);
  ship.add(hullFwd);

  // Midships (widest part)
  const hullMidGeom = new THREE.BoxGeometry(20, 15, 20);
  const hullMid = new THREE.Mesh(hullMidGeom, hullMaterial);
  hullMid.position.set(0, 7.5, 0);
  ship.add(hullMid);

  // Aft section
  const hullAftGeom = new THREE.BoxGeometry(18, 15, 18);
  const hullAft = new THREE.Mesh(hullAftGeom, hullMaterial);
  hullAft.position.set(0, 7.5, -17.5);
  ship.add(hullAft);

  // Stern section (tapered rear)
  const hullSternGeom = new THREE.BoxGeometry(12, 15, 16);
  const hullStern = new THREE.Mesh(hullSternGeom, hullMaterial);
  hullStern.position.set(0, 7.5, -32);
  ship.add(hullStern);

  // === MAIN DECK ===
  const deckGeom = new THREE.BoxGeometry(80, 0.5, 20);
  const deck = new THREE.Mesh(deckGeom, deckMaterial);
  deck.position.set(0, 8, 0);
  ship.add(deck);

  // === FORECASTLE (raised front deck) ===
  const castleGeom = new THREE.BoxGeometry(25, 3, 18);
  const castle = new THREE.Mesh(castleGeom, deckMaterial);
  castle.position.set(25, 6, 0);
  ship.add(castle);

  // === SUPERSTRUCTURE DECK ===
  const superDeckGeom = new THREE.BoxGeometry(35, 2, 15);
  const superDeck = new THREE.Mesh(superDeckGeom, deckMaterial);
  superDeck.position.set(-5, 10, 0);
  ship.add(superDeck);

  // === BRIDGE TOWER ===
  // Base level
  const towerBaseGeom = new THREE.BoxGeometry(12, 8, 12);
  const towerBase = new THREE.Mesh(towerBaseGeom, superstructureMaterial);
  towerBase.position.set(-5, 9, 0);
  ship.add(towerBase);

  // Mid level
  const towerMidGeom = new THREE.BoxGeometry(10, 6, 10);
  const towerMid = new THREE.Mesh(towerMidGeom, superstructureMaterial);
  towerMid.position.set(-5, 17, 0);
  ship.add(towerMid);

  // Top level with platform
  const towerTopGeom = new THREE.BoxGeometry(8, 5, 10);
  const towerTop = new THREE.Mesh(towerTopGeom, superstructureMaterial);
  towerTop.position.set(-5, 24, 0);
  ship.add(towerTop);

  // === BRIDGE WINGS (command platforms) ===
  const bridgeWingGeom = new THREE.BoxGeometry(12, 1, 4);
  const bridgeWing = new THREE.Mesh(bridgeWingGeom, superstructureMaterial);
  bridgeWing.position.set(-5, 14, 0);
  ship.add(bridgeWing);

  // === BRIDGE WINDOWS ===
  // Front row of windows
  for (let i = 0; i < 3; i++) {
    const windowGeom = new THREE.BoxGeometry(0.8, 0.6, 0.1);
    const window = new THREE.Mesh(windowGeom, glassMaterial);
    window.position.set(-5, 15, 2);
    ship.add(window);
  }

  // Side windows
  for (let i = 0; i < 4; i++) {
    const windowGeom = new THREE.BoxGeometry(0.8, 0.6, 0.1);
    const window = new THREE.Mesh(windowGeom, glassMaterial);
    const side = (i % 2 === 0) ? 12 : -12; // Alternate sides
    window.position.set(side, 15, 2);
    ship.add(window);
  }

  // === FUNNELS (smokestacks) ===
  for (let i = 0; i < config.size.funnelCount; i++) {
    const funnelGeom = new THREE.CylinderGeometry(2, 2.5, 10, 8);
    const funnel = new THREE.Mesh(funnelGeom, hullMaterial);
    funnel.position.set(-20 - (i * 10), 12, 0); // Behind tower
    ship.add(funnel);
  }

  // === GUARDRAILS (safety rails) ===
  const railGeom = new THREE.BoxGeometry(80, 1, 0.2);
  const rail = new THREE.Mesh(railGeom, darkMetalMaterial);
  rail.position.set(0, 9, 0);
  ship.add(rail);

  // === BRIDGE WING GUARDRAILS ===
  const sideRailGeom = new THREE.BoxGeometry(20, 1, 0.2);
  const sideRail = new THREE.Mesh(sideRailGeom, darkMetalMaterial);
  const leftRail = new THREE.Mesh(sideRailGeom, darkMetalMaterial);
  leftRail.position.set(-35, 14, 0);
  ship.add(leftRail);

  const rightRail = new THREE.Mesh(sideRailGeom, darkMetalMaterial);
  rightRail.position.set(35, 14, 0);
  ship.add(rightRail);

  // === LIFEBOAT 1 ===
  const lifeboat1Geom = new THREE.BoxGeometry(3, 2, 6);
  const lifeboat1 = new THREE.Mesh(lifeboat1Geom, darkMetalMaterial);
  lifeboat1.position.set(-15, 8, 10);
  ship.add(lifeboat1);

  // === LIFEBOAT 2 ===
  const lifeboat2Geom = new THREE.BoxGeometry(3, 2, 6);
  const lifeboat2 = new THREE.Mesh(lifeboat2Geom, darkMetalMaterial);
  lifeboat2.position.set(-15, 8, -10);
  ship.add(lifeboat2);

  // === DAVIT 1 (anchor crane) ===
  const davit1Geom = new THREE.BoxGeometry(1, 4, 1);
  const davit1 = new THREE.Mesh(davit1Geom, darkMetalMaterial);
  davit1.position.set(-35, 9, 5);
  ship.add(davit1);

  // === DAVIT 2 ===
  const davit2Geom = new THREE.BoxGeometry(1, 4, 1);
  const davit2 = new THREE.Mesh(davit2Geom, darkMetalMaterial);
  davit2.position.set(-35, 9, -5);
  ship.add(davit2);

  // === ANCHOR ===
  const anchorGeom = new THREE.BoxGeometry(4, 3, 3);
  const anchor = new THREE.Mesh(anchorGeom, rustMaterial);
  anchor.position.set(38, 7, 0);
  ship.add(anchor);

  // === CHAIN (connects anchor to ship) ===
  const chainGeom = new THREE.CylinderGeometry(0.3, 0.3, 10, 8);
  const chain = new THREE.Mesh(chainGeom, darkMetalMaterial);
  chain.rotation.x = Math.PI / 2;
  chain.position.set(34, 7, 0);
  ship.add(chain);

  // === ANCHOR WINDLASS ===
  const windlassGeom = new THREE.BoxGeometry(3, 2, 2);
  const windlass = new THREE.Mesh(windlassGeom, hullMaterial);
  windlass.position.set(34, 9, 0);
  ship.add(windlass);

  // === STERN (rear deckhouse) ===
  const sternGeom = new THREE.BoxGeometry(15, 4, 16);
  const stern = new THREE.Mesh(sternGeom, deckMaterial);
  stern.position.set(-30, 5, 0);
  ship.add(stern);

  return ship;
}
