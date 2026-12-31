import * as THREE from 'three';
import { sampleSlopeElevation } from './terrainBuilder.js';
import {
  createGarageStallTexture,
  createTroweledConcreteFloorTexture,
  createSkiLockerDoorTexture,
  createDiamondOakDoorTexture,
  createSkiPanoramaScreenTexture,
  createHopscotchRugTexture,
  createTileFloorTexture,
  createRibbedMatTexture,
  createConcreteTexture,
  createParkingSignTexture,
  createWoodenPlaqueTexture,
  createMountainLightboxTexture,
  createStoneMasonryTexture,
  createForestMuralTexture,
  createNaturalOakTexture,
  createOakParquetTexture,
  createLimestoneTileTexture,
  createAltholzWallTexture,
  createDarkValsStoneTexture,
  createPlaidFabricTexture,
} from '../utils/textures.js';

function createXZShape(pointsXZ, holePointsXZ = null) {
  const shape = new THREE.Shape();
  pointsXZ.forEach(([x, z], idx) => {
    if (idx === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();

  if (holePointsXZ && holePointsXZ.length >= 3) {
    const hole = new THREE.Path();
    holePointsXZ.forEach(([hx, hz], idx) => {
      if (idx === 0) hole.moveTo(hx, -hz);
      else hole.lineTo(hx, -hz);
    });
    hole.closePath();
    shape.holes.push(hole);
  }
  return shape;
}

function createSectorRingGeometry(rInner, rOuter, startRad, endRad, thickness = 0.03, segs = 28) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, rOuter, startRad, endRad, false);
  shape.absarc(0, 0, rInner, endRad, startRad, true);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: segs,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/**
 * Builds the photo-verified, fully connected 3D Dollhouse Interior & Subterranean Architecture of Peaks Place:
 *  - Organized into clean levelGroups ({ levelM, levelZG, garage1, garage2, shafts }) for instant floor isolation!
 *  - Level M Lower Foyer (+0.85 m):
 *      * Honed silver-grey Vals-limestone Lobby floor, inner diamond-carved oak Windfang doors, 2 concrete columns + white tree planters
 *      * Curved light-oak & stone Reception desk with 3 glass screens, slatted-oak backdrop wall & front concierge podium
 *      * Full-width Valser-stone double-niche linear Fireplace wall, dark-oak cubby divider, 2 round woven rugs + leather club seating
 *      * Enclosed Billiard / Smoker's Lounge with green-baize billiard table
 *      * L-shaped dark-stone & walnut Hotel Bar with 6 leather barstools, faceted brass/copper backbar hood & amber glass globe cluster
 *      * Restaurant s'nani on wide-plank honey-oak flooring: curved horizontal Altholz barnwood rear wall with framed B&W photos &
 *        plaid banquette bench, 4 iconic triple-post V-splayed natural timber tree-columns with hanging green fern baskets,
 *        9 solid-oak dining tables with dark-espresso tub chairs, 3 woven linen window drum lamps, oak buffet island & glass Vinothek!
 *      * West Conference / Seminar Room on plaid wool carpet with U-shaped seminar tables & presentation screen
 *  - Flat Horizontal Level M Hallway (+2.15 m CONSTANT, ZERO stairs!) + Separate Enclosed Side Elevator Rooms at Houses A-H
 *  - Photo-Verified 850 m² La Senda Wellness, Spa & ATLETICA Fitness (+2.15 m, completely level with Level M Hallway!):
 *      * SW Panoramic Window Arc: Quiet Relaxation Room (Ruheraum) on honey-oak parquet with gold 'S' wall,
 *        3 sheer-curtained white double canopy daybeds & sculpted wooden wave loungers
 *      * SE Panoramic Window Arc: ATLETICA Fitness & Strength Room on honey-oak plank floor with curved Valser-stone wall,
 *        wooden Sprossenwand wall bars, black power squat rack, cable tower, dumbbell bench, Speedbikes, treadmills & rower
 *      * Central Stone Hall: Raised 0.48m Dark-Valser-Quartzite 15m Indoor Sports Pool with illuminated corner steps + twin handrails,
 *        thick central dark-stone dividing pier with wall sconces, warm amber cove-lit stacked-stone feature wall,
 *        emerald-turquoise & subtle violet lit water, and elevated dark-stone lounger sun-deck with stainless ladder!
 *      * East Dark-Stone Cave: 35°C Fireplace Whirlpool Grotto (Sprudelgrotte) with bubbling aqua water & inset glass-fronted fireplace
 *      * NW V-Notch Planted Birch Courtyard + 90°C Finnish Sauna (with courtyard picture window & 3D split-cedar wall) +
 *        65°C Bio-Sauna + 45°C Dark-Slate Steam Bath + Kneipp Foot Basin + Experience Showers + Kids Playroom + Forest-Mural Corridor +
 *        Gold 'S' Driftwood Console + Reclaimed-Barnwood Spa Reception + Changing Lockers & 2 Massage Treatment Rooms!
 *  - Level ZG (+0.06 m): Sheltered sliding-door vestibule -> Heated Skiraum with glowing gold Locker A4.1 -> ZG Haus F Lift Room
 *  - Connected Two-Story Tiefgarage: Floor -1 (-3.00 m) & Floor -2 (-6.00 m, Stalls 105 & 106 "A4.1 PRIVAT" + "-2 HAUS F" Lift Room)
 */
export function buildHotelInterior(hotelData, palette, elevatorCores = []) {
  const root = new THREE.Group();
  root.name = 'PeaksPlaceInteriorWayfinding';

  const levelGroups = {
    levelM: new THREE.Group(),
    levelZG: new THREE.Group(),
    garage1: new THREE.Group(),
    garage2: new THREE.Group(),
    shafts: new THREE.Group(),
  };
  levelGroups.levelM.name = 'InteriorLevelM';
  levelGroups.levelZG.name = 'InteriorLevelZG';
  levelGroups.garage1.name = 'InteriorGarageMinus1';
  levelGroups.garage2.name = 'InteriorGarageMinus2';
  levelGroups.shafts.name = 'InteriorVerticalShafts';

  root.add(
    levelGroups.levelM,
    levelGroups.levelZG,
    levelGroups.garage1,
    levelGroups.garage2,
    levelGroups.shafts
  );

  const interior = hotelData.interior;
  if (!interior) {
    return {
      group: root,
      levelGroups,
      routeVisuals: new Map(),
      setFloor1SlabSolid: () => {},
      updateWayfindingAnimation: () => {},
    };
  }

  const honeyOakParquetTex = createOakParquetTexture('#be8c54');
  honeyOakParquetTex.repeat.set(6, 6);

  const lobbyLimestoneTex = createLimestoneTileTexture('#9ea29f', 5, 5);
  const spaLimestoneTex = createLimestoneTileTexture('#d0c6b5', 6, 6);
  const zgSlateTileTex = createTileFloorTexture('#3d4148');
  zgSlateTileTex.repeat.set(7, 5);
  const troweledConcreteTex = createTroweledConcreteFloorTexture('#878b90', 9, 9);
  const troweledConcreteUpperTex = createTroweledConcreteFloorTexture('#8c9095', 9, 9);
  const altholzTex = createAltholzWallTexture(3.0, 1.2);
  const darkValsTex = createDarkValsStoneTexture(2.2, 0.9);
  const darkValsPierTex = createDarkValsStoneTexture(0.9, 1.5);
  const plaidTex = createPlaidFabricTexture('#6d675f', 4, 4);

  const mats = {
    garageFloor: new THREE.MeshStandardMaterial({
      map: troweledConcreteTex,
      roughness: 0.78,
      side: THREE.DoubleSide,
    }),
    garageFloorUpper: new THREE.MeshStandardMaterial({
      map: troweledConcreteUpperTex,
      roughness: 0.78,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    garageWall: new THREE.MeshStandardMaterial({
      color: '#cfd2d6',
      roughness: 0.80,
      transparent: true,
      opacity: 0.54,
    }),
    sichtbetonWall: new THREE.MeshStandardMaterial({
      map: createConcreteTexture('#9fa19c', 1.4, 1.0),
      roughness: 0.80,
    }),
    zgSlateTile: new THREE.MeshStandardMaterial({
      map: zgSlateTileTex,
      roughness: 0.74,
      side: THREE.DoubleSide,
    }),
    ribbedMat: new THREE.MeshStandardMaterial({
      map: createRibbedMatTexture(),
      roughness: 0.94,
    }),
    diamondOakDoor: new THREE.MeshStandardMaterial({
      map: createDiamondOakDoorTexture(),
      roughness: 0.56,
    }),
    paleLimestoneStep: new THREE.MeshStandardMaterial({
      color: '#c2beb4',
      roughness: 0.64,
    }),
    mirrorHood: new THREE.MeshStandardMaterial({
      color: '#d8c298',
      roughness: 0.12,
      metalness: 0.92,
      side: THREE.DoubleSide,
    }),
    terracottaPlanter: new THREE.MeshStandardMaterial({
      color: '#5c1d24',
      roughness: 0.62,
    }),
    bootBenchPad: new THREE.MeshStandardMaterial({
      color: '#6b584d',
      roughness: 0.74,
    }),
    cutCap: new THREE.MeshStandardMaterial({
      color: '#e6e3da',
      roughness: 0.58,
    }),
    carpet: new THREE.MeshStandardMaterial({
      color: palette.corridorCarpet || '#525760',
      roughness: 0.92,
      side: THREE.DoubleSide,
    }),
    plaidCarpet: new THREE.MeshStandardMaterial({
      map: plaidTex,
      roughness: 0.90,
      side: THREE.DoubleSide,
    }),
    lobbyLimestone: new THREE.MeshStandardMaterial({
      map: lobbyLimestoneTex,
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
    honeyOakFloor: new THREE.MeshStandardMaterial({
      map: honeyOakParquetTex,
      roughness: 0.64,
      side: THREE.DoubleSide,
    }),
    spaStoneTile: new THREE.MeshStandardMaterial({
      map: spaLimestoneTex,
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
    spaWoodDeck: new THREE.MeshStandardMaterial({
      map: createNaturalOakTexture('#9e7449', 2, 2),
      roughness: 0.72,
    }),
    pebbleGround: new THREE.MeshStandardMaterial({
      color: '#a8a6a0',
      roughness: 0.94,
    }),
    altholzWall: new THREE.MeshStandardMaterial({
      map: altholzTex,
      roughness: 0.82,
    }),
    darkValsStone: new THREE.MeshStandardMaterial({
      map: darkValsTex,
      roughness: 0.78,
    }),
    darkValsPier: new THREE.MeshStandardMaterial({
      map: darkValsPierTex,
      roughness: 0.78,
    }),
    darkBasaltCap: new THREE.MeshStandardMaterial({
      color: '#282c32',
      roughness: 0.48,
      metalness: 0.08,
    }),
    amberFeatureStone: new THREE.MeshStandardMaterial({
      map: createStoneMasonryTexture('#b88958', 0.9, 0.75),
      emissive: '#92400e',
      emissiveIntensity: 0.24,
      roughness: 0.82,
    }),
    tunnelWall: new THREE.MeshStandardMaterial({
      color: '#b8afa4',
      roughness: 0.82,
    }),
    taupeWall: new THREE.MeshStandardMaterial({
      color: '#c9bfb3',
      roughness: 0.80,
    }),
    concreteCol: new THREE.MeshStandardMaterial({
      color: '#8f9396',
      roughness: 0.78,
    }),
    stoneStair: new THREE.MeshStandardMaterial({
      color: '#52565c',
      roughness: 0.70,
    }),
    valserStone: new THREE.MeshStandardMaterial({
      map: createStoneMasonryTexture('#a9a49a', 0.55, 0.68),
      roughness: 0.86,
    }),
    oakWood: new THREE.MeshStandardMaterial({
      map: createNaturalOakTexture('#c89658', 1, 1),
      roughness: 0.58,
    }),
    lightTimber: new THREE.MeshStandardMaterial({
      map: createNaturalOakTexture('#d7ac74', 1, 2),
      roughness: 0.56,
    }),
    reclaimedWood: new THREE.MeshStandardMaterial({
      map: altholzTex,
      roughness: 0.78,
    }),
    saunaCedar: new THREE.MeshStandardMaterial({
      map: createNaturalOakTexture('#c87d3b', 1.5, 1.5),
      roughness: 0.64,
    }),
    aspenBench: new THREE.MeshStandardMaterial({
      map: createNaturalOakTexture('#e2be8c', 1.2, 1.2),
      roughness: 0.55,
    }),
    steamSlate: new THREE.MeshStandardMaterial({
      color: '#2b3037',
      roughness: 0.42,
    }),
    darkLeather: new THREE.MeshStandardMaterial({
      color: '#3b2b23',
      roughness: 0.52,
    }),
    wovenRug: new THREE.MeshStandardMaterial({
      color: '#b89f7d',
      roughness: 0.92,
    }),
    billiardFelt: new THREE.MeshStandardMaterial({
      color: '#15803d',
      roughness: 0.78,
    }),
    brassHood: new THREE.MeshStandardMaterial({
      color: '#b98948',
      roughness: 0.32,
      metalness: 0.68,
    }),
    matteBlack: new THREE.MeshStandardMaterial({
      color: '#1e2228',
      roughness: 0.46,
      metalness: 0.32,
    }),
    whiteCabinet: new THREE.MeshStandardMaterial({
      color: '#f2f1ec',
      roughness: 0.48,
    }),
    loungerCushion: new THREE.MeshStandardMaterial({
      color: '#f5f3ee',
      roughness: 0.76,
    }),
    sheerCurtain: new THREE.MeshStandardMaterial({
      color: '#fbfaf7',
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    drumLampGlow: new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: '#f59e0b',
      emissiveIntensity: 0.62,
      roughness: 0.55,
    }),
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      roughness: 0.10,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: palette.elevatorSteel || '#cbd2d9',
      roughness: 0.25,
      metalness: 0.85,
    }),
    foliageGreen: new THREE.MeshStandardMaterial({
      color: '#3f7039',
      roughness: 0.82,
    }),
    birchFoliage: new THREE.MeshStandardMaterial({
      color: '#678d58',
      roughness: 0.84,
    }),
    shaftGlass: new THREE.MeshPhysicalMaterial({
      color: palette.elevatorShaftGlow || '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 0.20,
      roughness: 0.2,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    shaftEdge: new THREE.LineBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.42,
    }),
    highlightGold: new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#f59e0b',
      emissiveIntensity: 0.52,
      roughness: 0.32,
    }),
    fireEmissive: new THREE.MeshBasicMaterial({ color: '#fb923c' }),
    amberGlow: new THREE.MeshBasicMaterial({ color: '#fde68a' }),
    violetGlow: new THREE.MeshBasicMaterial({
      color: '#c084fc',
      transparent: true,
      opacity: 0.42,
    }),
    spaWater: new THREE.MeshPhysicalMaterial({
      color: '#14b8a6',
      emissive: '#0d9488',
      emissiveIntensity: 0.46,
      roughness: 0.10,
      metalness: 0.08,
      transparent: true,
      opacity: 0.88,
    }),
    grottoWater: new THREE.MeshPhysicalMaterial({
      color: '#06b6d4',
      emissive: '#0e7490',
      emissiveIntensity: 0.54,
      roughness: 0.14,
      transparent: true,
      opacity: 0.90,
    }),
    kidsYellow: new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.75 }),
    chalkboard: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 }),
    forestMural: new THREE.MeshStandardMaterial({
      map: createForestMuralTexture(),
      roughness: 0.78,
    }),
    redBand: new THREE.MeshBasicMaterial({ color: '#ef4444' }),
    whitePaint: new THREE.MeshBasicMaterial({ color: '#f8fafc' }),
  };

  const hausFCore = elevatorCores.find((c) => c.id === 'haus-f') || {
    x: 26.66,
    z: -31.14,
    yaw: THREE.MathUtils.degToRad(9.2),
  };

  // 1. Two Connected Underground Garage Floors (-1 & -2 separated cleanly into garage1 and garage2!)
  if (interior.tiefgarage) {
    const { floor1Group, floor2Group } = buildTwoFloorTiefgarage(
      interior.tiefgarage,
      hausFCore,
      mats
    );
    levelGroups.garage1.add(floor1Group);
    levelGroups.garage2.add(floor2Group);
  }

  // 2. Level ZG: Outdoor Sliding Doors -> Vestibule -> Heated Skiraum (Locker A4.1) -> ZG Haus F Lift Room
  if (interior.skiraumZG) {
    levelGroups.levelZG.add(buildSkiraumZG(interior.skiraumZG, hausFCore, mats));
  }

  // 3. Authentic Lower Level M Foyer: Lobby, Reception, Fireplace, Billiard, Bar, s'nani & Conference Room
  if (interior.lobbyLevelM) {
    levelGroups.levelM.add(buildAuthenticLobbyBarAndSnani(interior.lobbyLevelM, mats));
  }

  // 4. Straight/Flat Horizontal Level M Hallway (y = +2.15 m CONSTANT, ZERO Stairs!)
  if (interior.levelMHallway) {
    levelGroups.levelM.add(
      buildFlatLevelMHallway(interior.levelMHallway, mats, elevatorCores)
    );
  }

  // 5. Photo-Verified 850 m² La Senda Wellness, Indoor Dark-Stone 15m Pool, Fireplace Grotto, Ruheraum, Saunas & ATLETICA Gym
  if (interior.laSendaSpa) {
    levelGroups.levelM.add(
      buildAuthenticLaSendaSpa(interior.laSendaSpa, hotelData.podium?.wellnessCrescent, mats)
    );
  }

  // 6. All 8 Vertical Elevator Shafts (in shafts) + Separate Side Elevator Rooms on Level M (in levelM)!
  const { shaftsGroup, levelMRoomsGroup } = buildElevatorShaftsAndSideRooms(
    elevatorCores,
    interior.levelMHallway?.floorY ?? 2.15,
    mats
  );
  levelGroups.shafts.add(shaftsGroup);
  levelGroups.levelM.add(levelMRoomsGroup);

  // 7. Interactive 3D Wayfinding Routes with Animated Glowing Travel Pulses
  const { routesGroup, routeVisuals, animatedBeacons } = buildWayfindingRoutes(
    hotelData.wayfindingRoutes || []
  );
  root.add(routesGroup);

  function setFloor1SlabSolid(isSolid) {
    mats.garageFloorUpper.transparent = !isSolid;
    mats.garageFloorUpper.opacity = isSolid ? 1.0 : 0.36;
    mats.garageFloorUpper.depthWrite = isSolid;
    mats.garageFloorUpper.needsUpdate = true;
  }

  function updateWayfindingAnimation(elapsedTime, activeRouteId) {
    for (const item of animatedBeacons) {
      const isVisible = item.routeId === activeRouteId;
      item.group.visible = isVisible;
      if (!isVisible) continue;

      for (let i = 0; i < item.spheres.length; i++) {
        const u = (elapsedTime * 0.15 + i / item.spheres.length) % 1.0;
        item.curve.getPointAt(u, item.spheres[i].position);
      }
    }
  }

  return {
    group: root,
    levelGroups,
    routeVisuals,
    setFloor1SlabSolid,
    updateWayfindingAnimation,
  };
}

function addWallWithCap(parent, w, h, d, x, yBottom, z, yaw, wallMat, capMat) {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  wall.position.set(x, yBottom + h * 0.5, z);
  wall.rotation.y = yaw;
  wall.castShadow = true;
  wall.receiveShadow = true;
  parent.add(wall);

  if (capMat) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.045, d + 0.03), capMat);
    cap.position.set(x, yBottom + h + 0.022, z);
    cap.rotation.y = yaw;
    parent.add(cap);
  }
  return wall;
}

function addParkedCar(parent, colorHex = '#475569', hasBlackRoof = false) {
  const carBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.74, 0.62, 3.85),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.34, metalness: 0.38 })
  );
  carBody.position.set(0, 0.44, -0.15);
  carBody.castShadow = true;
  parent.add(carBody);

  const carRoof = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.48, 1.92),
    new THREE.MeshStandardMaterial({
      color: hasBlackRoof ? '#111827' : colorHex,
      roughness: 0.26,
      metalness: 0.48,
    })
  );
  carRoof.position.set(0, 0.96, -0.25);
  parent.add(carRoof);
}

function addStripedGarageColumns(parent, floorY, ceilingH, positions, mats) {
  for (const [cx, cz] of positions) {
    const colGrp = new THREE.Group();
    colGrp.position.set(cx, floorY, cz);
    // Video-verified round white-painted concrete columns (17.11.42 01s, 06s, 12s!)
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.20, ceilingH, 18),
      mats.whiteCabinet
    );
    pillar.position.y = ceilingH * 0.5;
    pillar.castShadow = true;
    colGrp.add(pillar);

    // 5 crisp horizontal red bumper-height warning stripes
    for (let r = 0; r < 5; r++) {
      const stripe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.206, 0.206, 0.075, 18),
        mats.redBand
      );
      stripe.position.y = 0.58 + r * 0.19;
      colGrp.add(stripe);
    }
    parent.add(colGrp);
  }
}

function addGarageCeilingStrips(parent, floorY, ceilingH, rows, mats) {
  for (const [x1, z1, x2, z2] of rows) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const yaw = Math.atan2(-(z2 - z1), x2 - x1);
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.18), mats.matteBlack);
    tray.position.set(mx, floorY + ceilingH - 0.12, mz);
    tray.rotation.y = yaw;
    parent.add(tray);

    const count = Math.max(2, Math.floor(len / 5.2));
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count;
      const lx = THREE.MathUtils.lerp(x1, x2, t);
      const lz = THREE.MathUtils.lerp(z1, z2, t);
      const tube = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.045, 0.12), mats.whitePaint);
      tube.position.set(lx, floorY + ceilingH - 0.16, lz);
      tube.rotation.y = yaw;
      parent.add(tube);
    }
  }
}

function buildSeparateGarageElevatorRoom(floorLabel, floorY, hausFCore, mats) {
  const room = new THREE.Group();
  room.position.set(hausFCore.x, floorY, hausFCore.z);
  room.rotation.y = hausFCore.yaw || 0;

  // Room extends from shaft front face (z = +1.05) South (+Z) to the white garage fire-wall (z = +4.15)
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.05, 3.2), mats.carpet);
  carpet.position.set(0, 0.01, 2.55);
  carpet.receiveShadow = true;
  room.add(carpet);

  // Raw tie-hole Sichtbeton elevator wall & side walls + dark anthracite stone baseboard plinths (17.11.42 31s, 37s!)
  addWallWithCap(room, 4.9, 1.92, 0.20, 0, 0, 0.98, 0, mats.sichtbetonWall, mats.cutCap);
  for (const side of [-1, 1]) {
    addWallWithCap(room, 0.18, 1.92, 3.25, side * 2.36, 0, 2.56, 0, mats.sichtbetonWall, mats.cutCap);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 3.22), mats.darkBasaltCap);
    plinth.position.set(side * 2.34, 0.08, 2.56);
    room.add(plinth);
  }
  const centerPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.24), mats.darkBasaltCap);
  centerPlinth.position.set(0, 0.09, 1.04);
  room.add(centerPlinth);

  // Extended white-painted concrete garage corridor fire-wall (17.11.42 18s, 23s!)
  addWallWithCap(room, 3.6, 1.92, 0.20, -2.65, 0, 4.15, 0, mats.whiteCabinet, mats.cutCap);
  addWallWithCap(room, 6.2, 1.92, 0.20, 3.95, 0, 4.15, 0, mats.whiteCabinet, mats.cutCap);

  // White steel technical/storage door & dark electrical panel along the fire-wall (17.11.42 18s!)
  const techDoor = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.78, 0.23), mats.whiteCabinet);
  techDoor.position.set(2.55, 0.89, 4.15);
  room.add(techDoor);
  const techFrame = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.82, 0.22), mats.matteBlack);
  techFrame.position.set(2.55, 0.91, 4.15);
  room.add(techFrame);
  const elecPanel = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.68, 0.24), mats.darkLeather);
  elecPanel.position.set(4.15, 1.24, 4.15);
  room.add(elecPanel);

  // Dark-anthracite 2-leaf glazed fire door into elevator lobby (17.11.42 23s!)
  const fireDoorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.68, 1.92, 0.22),
    mats.matteBlack
  );
  fireDoorFrame.position.set(0, 0.96, 4.15);
  room.add(fireDoorFrame);
  for (const gx of [-0.38, 0.38]) {
    const leafGlass = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.74, 0.05), mats.clearGlass);
    leafGlass.position.set(gx, 0.94, 4.16);
    room.add(leafGlass);
  }
  const doorHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 8), mats.steel);
  doorHandle.position.set(-0.08, 1.02, 4.26);
  room.add(doorHandle);

  // Brushed cylindrical stainless-steel trash/ashtray bin right beside the glazed fire door (17.11.42 23s!)
  const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.66, 16), mats.steel);
  trashBin.position.set(1.08, 0.33, 4.44);
  trashBin.castShadow = true;
  room.add(trashBin);
  const binRim = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.05, 16), mats.matteBlack);
  binRim.position.set(1.08, 0.65, 4.44);
  room.add(binRim);

  // Exterior wooden mountain plaque on left + Red/Green emergency buttons & Salto reader on right (23s!)
  const extPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.28),
    new THREE.MeshBasicMaterial({
      map: createWoodenPlaqueTexture(floorLabel, 'HAUS F'),
      transparent: true,
    })
  );
  extPlaque.position.set(-1.18, 1.36, 4.27);
  room.add(extPlaque);

  const redBtn = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.04), mats.redBand);
  redBtn.position.set(1.05, 1.38, 4.27);
  room.add(redBtn);
  const grnBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.11, 0.04),
    new THREE.MeshBasicMaterial({ color: '#16a34a' })
  );
  grnBtn.position.set(1.05, 1.22, 4.27);
  room.add(grnBtn);
  const salto = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.03), mats.steel);
  salto.position.set(1.05, 1.06, 4.27);
  room.add(salto);

  // Twin recessed brushed stainless-steel elevator doors + interior Sichtbeton wooden plaque (31s, 37s!)
  for (const ex of [-1.06, 1.06]) {
    const reveal = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.88, 0.18), mats.darkBasaltCap);
    reveal.position.set(ex, 0.94, 1.04);
    room.add(reveal);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.82, 0.08), mats.steel);
    door.position.set(ex, 0.91, 1.12);
    room.add(door);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.82, 0.09), mats.matteBlack);
    seam.position.set(ex, 0.91, 1.125);
    room.add(seam);
  }

  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.34),
    new THREE.MeshBasicMaterial({
      map: createWoodenPlaqueTexture(floorLabel, 'HAUS F'),
      transparent: true,
    })
  );
  plaque.position.set(2.24, 1.42, 1.65);
  plaque.rotation.y = -Math.PI / 2;
  room.add(plaque);

  return room;
}

/**
 * Builds BOTH connected underground Tiefgarage floors (-1 at -3.0m and -2 at -6.0m),
 * returning separate groups so the Level Filter can isolate Garage -1 or Garage -2 with zero obstruction!
 */
function buildTwoFloorTiefgarage(tg, hausFCore, mats) {
  const floor1Group = new THREE.Group();
  floor1Group.name = 'TiefgarageFloorMinus1';
  const floor2Group = new THREE.Group();
  floor2Group.name = 'TiefgarageFloorMinus2';

  const l1Y = tg.level1.floorY; // -3.00 m
  const l2Y = tg.level2.floorY; // -6.00 m

  // Dark subterranean earth-cutaway pit floor skirt & perimeter earth-retaining rim (sealing off sawtooth grass & sky gaps!)
  const pitSkirtPoly = [
    [13.6, 21.4],
    [58.6, 16.4],
    [61.6, -35.0],
    [14.8, -36.6],
  ];
  const pitSkirtGeo = new THREE.ShapeGeometry(createXZShape(pitSkirtPoly));
  pitSkirtGeo.rotateX(-Math.PI / 2);
  const pitSkirtMat = new THREE.MeshStandardMaterial({ color: '#333840', roughness: 0.95 });
  const pitWallMat = new THREE.MeshStandardMaterial({ color: '#454b54', roughness: 0.92 });

  const addPitPerimeterWalls = (targetGrp, yBottom, yTop) => {
    const h = yTop - yBottom;
    for (let i = 0; i < pitSkirtPoly.length; i++) {
      const [x1, z1] = pitSkirtPoly[i];
      const [x2, z2] = pitSkirtPoly[(i + 1) % pitSkirtPoly.length];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const yaw = Math.atan2(-(z2 - z1), x2 - x1);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(len + 0.6, h, 0.85), pitWallMat);
      wall.position.set((x1 + x2) * 0.5, yBottom + h * 0.5, (z1 + z2) * 0.5);
      wall.rotation.y = yaw;
      targetGrp.add(wall);

      const rim = new THREE.Mesh(new THREE.BoxGeometry(len + 0.8, 0.08, 1.45), mats.cutCap);
      rim.position.set((x1 + x2) * 0.5, yTop + 0.02, (z1 + z2) * 0.5);
      rim.rotation.y = yaw;
      targetGrp.add(rim);
    }
  };

  const pitBox1 = new THREE.Group();
  const pitSkirt1Geo = new THREE.ShapeGeometry(createXZShape(pitSkirtPoly, tg.interFloorHole));
  pitSkirt1Geo.rotateX(-Math.PI / 2);
  const pitSkirt1 = new THREE.Mesh(pitSkirt1Geo, pitSkirtMat);
  pitSkirt1.position.y = l1Y - 0.30;
  pitBox1.add(pitSkirt1);
  // Dark Floor -2 landing well strictly underneath the inter-floor ramp opening so Garage -1 view never shows sky!
  const rampWellPad = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.2, 6.4), pitSkirtMat);
  rampWellPad.position.set(33.0, l2Y - 0.2, 2.7);
  pitBox1.add(rampWellPad);
  for (const wz of [5.35, 0.05]) {
    const wellSide = new THREE.Mesh(new THREE.BoxGeometry(16.0, 3.2, 0.25), pitWallMat);
    wellSide.position.set(33.0, l1Y - 1.6, wz);
    pitBox1.add(wellSide);
  }
  addPitPerimeterWalls(pitBox1, l1Y - 0.32, 0.04);
  floor1Group.add(pitBox1);

  const pitBox2 = new THREE.Group();
  const pitSkirt2 = new THREE.Mesh(pitSkirtGeo, pitSkirtMat);
  pitSkirt2.position.y = l2Y - 0.32;
  pitBox2.add(pitSkirt2);
  addPitPerimeterWalls(pitBox2, l2Y - 0.34, 0.04);
  floor2Group.add(pitBox2);

  const addPaintedFloorArrow = (targetGrp, ax, fy, az, ayaw) => {
    const ag = new THREE.Group();
    ag.position.set(ax, fy + 0.026, az);
    ag.rotation.y = ayaw;
    const stem = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.28), mats.whitePaint);
    stem.rotation.x = -Math.PI / 2;
    stem.position.x = -0.25;
    ag.add(stem);
    const headShape = new THREE.Shape();
    headShape.moveTo(1.15, 0);
    headShape.lineTo(0.45, 0.46);
    headShape.lineTo(0.45, -0.46);
    headShape.closePath();
    const headGeo = new THREE.ShapeGeometry(headShape);
    headGeo.rotateX(-Math.PI / 2);
    ag.add(new THREE.Mesh(headGeo, mats.whitePaint));
    targetGrp.add(ag);
  };

  const pSignMat = new THREE.MeshBasicMaterial({
    map: createParkingSignTexture(),
    side: THREE.DoubleSide,
  });

  // --- FLOOR -1 (1st Underground Garage Floor, y = -3.00 m, seamlessly connected to outdoor 2-lane ramp!) ---
  const l1Shape = createXZShape(tg.slabPolygon, tg.interFloorHole);
  const l1Geo = new THREE.ExtrudeGeometry(l1Shape, { depth: 0.22, bevelEnabled: false });
  l1Geo.rotateX(-Math.PI / 2);
  const l1Slab = new THREE.Mesh(l1Geo, mats.garageFloorUpper);
  l1Slab.position.y = l1Y - 0.22;
  l1Slab.receiveShadow = true;
  floor1Group.add(l1Slab);

  const l1Edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(l1Geo),
    new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.55 })
  );
  l1Edge.position.y = l1Y - 0.22;
  floor1Group.add(l1Edge);

  const lvl1Plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.05),
    new THREE.MeshBasicMaterial({
      map: createWoodenPlaqueTexture('-1', 'GARAGE 1.UG'),
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  lvl1Plaque.position.set(48.5, l1Y + 1.15, 14.2);
  floor1Group.add(lvl1Plaque);

  for (const vs of tg.level1.visitorStalls || []) {
    const sg = new THREE.Group();
    sg.position.set(vs.pos[0], vs.pos[1] + 0.02, vs.pos[2]);
    sg.rotation.y = THREE.MathUtils.degToRad(vs.yawDeg || 0);
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(2.54, 5.05),
      new THREE.MeshBasicMaterial({ map: createGarageStallTexture(vs.num, 'HOTEL / GÄSTE', false) })
    );
    pad.rotation.x = -Math.PI / 2;
    sg.add(pad);
    if (vs.carColor) addParkedCar(sg, vs.carColor, false);
    floor1Group.add(sg);
  }

  addPaintedFloorArrow(floor1Group, 19.0, l1Y, 9.2, 1.48);
  addPaintedFloorArrow(floor1Group, 22.4, l1Y, 2.7, 0.0);
  addPaintedFloorArrow(floor1Group, 35.0, l1Y, -14.8, 3.10);

  if (tg.interFloorHole) {
    for (const zCurb of [5.32, 0.08]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.92, 0.22), mats.whiteCabinet);
      curb.position.set(33.0, l1Y + 0.46, zCurb);
      floor1Group.add(curb);
      const redCap = new THREE.Mesh(new THREE.BoxGeometry(15.24, 0.10, 0.24), mats.redBand);
      redCap.position.set(33.0, l1Y + 0.78, zCurb);
      floor1Group.add(redCap);
    }
  }

  addStripedGarageColumns(
    floor1Group,
    l1Y,
    tg.level1.ceilingH,
    [
      [23.8, -11.2],
      [32.8, -11.6],
      [41.2, -12.0],
      [49.6, -12.4],
      [32.8, -18.2],
      [41.2, -18.6],
    ],
    mats
  );
  floor1Group.add(buildSeparateGarageElevatorRoom('-1', l1Y, hausFCore, mats));

  // --- INTERNAL INTER-FLOOR VEHICULAR RAMP (-3.00m -> -6.00m, curbed & striped, visible in BOTH -1 and -2!) ---
  const buildInterFloorRampInstance = () => {
    const p1 = new THREE.Vector3(...tg.interFloorRamp.from);
    const p2 = new THREE.Vector3(...tg.interFloorRamp.to);
    const seg = p2.clone().sub(p1);
    const horizLen = Math.hypot(seg.x, seg.z);
    const slopeLen = seg.length();
    const yaw = Math.atan2(-seg.z, seg.x);
    const pitch = Math.atan2(seg.y, horizLen);
    const rw = Math.max(5.05, tg.interFloorRamp.width || 5.05);

    const rHolder = new THREE.Group();
    rHolder.position.copy(p1).addScaledVector(seg, 0.5);
    rHolder.rotation.y = yaw;
    rHolder.rotation.z = pitch;

    const rDeck = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen + 0.45, 0.22, rw),
      mats.garageFloor
    );
    rHolder.add(rDeck);

    for (const sz of [-rw * 0.5 + 0.12, rw * 0.5 - 0.12]) {
      const rCurb = new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen + 0.2, 0.52, 0.20),
        mats.whiteCabinet
      );
      rCurb.position.set(0, 0.32, sz);
      rHolder.add(rCurb);
      const rStripe = new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen + 0.22, 0.08, 0.22),
        mats.redBand
      );
      rStripe.position.set(0, 0.46, sz);
      rHolder.add(rStripe);
    }

    const rArrow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.30), mats.whitePaint);
    rArrow.rotation.x = -Math.PI / 2;
    rArrow.position.y = 0.12;
    rHolder.add(rArrow);
    return rHolder;
  };
  if (tg.interFloorRamp) {
    floor1Group.add(buildInterFloorRampInstance());
    floor2Group.add(buildInterFloorRampInstance());
  }

  // --- FLOOR -2 (2nd Underground Garage Floor, y = -6.00 m: Private Stalls 105 & 106 "A4.1 PRIVAT") ---
  const l2Shape = createXZShape(tg.slabPolygon);
  const l2Geo = new THREE.ExtrudeGeometry(l2Shape, { depth: 0.26, bevelEnabled: false });
  l2Geo.rotateX(-Math.PI / 2);
  const l2Slab = new THREE.Mesh(l2Geo, mats.garageFloor);
  l2Slab.position.y = l2Y - 0.26;
  l2Slab.receiveShadow = true;
  floor2Group.add(l2Slab);

  const l2Edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(l2Geo),
    new THREE.LineBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.45 })
  );
  l2Edge.position.y = l2Y - 0.26;
  floor2Group.add(l2Edge);

  const lvl2Plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.15),
    new THREE.MeshBasicMaterial({
      map: createWoodenPlaqueTexture('-2', 'A4.1 PRIVAT'),
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  lvl2Plaque.position.set(48.5, l2Y + 1.15, 14.2);
  floor2Group.add(lvl2Plaque);

  const pSign2 = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), pSignMat);
  pSign2.position.set(55.4, l2Y + 1.55, -22.5);
  pSign2.rotation.y = -Math.PI / 2;
  floor2Group.add(pSign2);

  for (let i = 0; i < tg.slabPolygon.length; i++) {
    const [x1, z1] = tg.slabPolygon[i];
    const [x2, z2] = tg.slabPolygon[(i + 1) % tg.slabPolygon.length];
    if (i === 0) continue; // Keep South cutaway open!
    const len = Math.hypot(x2 - x1, z2 - z1);
    const yaw = Math.atan2(-(z2 - z1), x2 - x1);
    const pWall = new THREE.Mesh(new THREE.BoxGeometry(len, 2.75, 0.22), mats.garageWall);
    pWall.position.set((x1 + x2) * 0.5, l2Y + 1.375, (z1 + z2) * 0.5);
    pWall.rotation.y = yaw;
    floor2Group.add(pWall);
  }

  for (const st of [tg.level2.stall105, tg.level2.stall106]) {
    if (!st) continue;
    const [sx, sy, sz] = st.pos;
    const [sw, sd] = st.size;
    const stGroup = new THREE.Group();
    stGroup.position.set(sx, sy + 0.02, sz);
    stGroup.rotation.y = THREE.MathUtils.degToRad(st.yawDeg || 0);

    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(sw, sd),
      new THREE.MeshBasicMaterial({ map: createGarageStallTexture(st.number, st.tag, true) })
    );
    pad.rotation.x = -Math.PI / 2;
    stGroup.add(pad);

    // Subtle yellow wheel-stop curb at back of stall
    const stop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.10, 0.14), mats.highlightGold);
    stop.position.set(0, 0.05, -sd * 0.42);
    stGroup.add(stop);

    // Iconic bright yellow Opel Adam with black roof in Stall 105 (video 17.11.42 01s!)
    if (st.hasCar) addParkedCar(stGroup, '#eab308', true);
    floor2Group.add(stGroup);
  }

  for (const ns of tg.level2.neighborStalls || []) {
    const ng = new THREE.Group();
    ng.position.set(ns.pos[0], ns.pos[1] + 0.02, ns.pos[2]);
    ng.rotation.y = THREE.MathUtils.degToRad(ns.yawDeg || 0);
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(2.58, 5.12),
      new THREE.MeshBasicMaterial({ map: createGarageStallTexture(ns.num, ns.tag, true) })
    );
    pad.rotation.x = -Math.PI / 2;
    ng.add(pad);
    if (ns.carColor) addParkedCar(ng, ns.carColor, false);
    floor2Group.add(ng);
  }

  // Round white columns with 5 red horizontal stripes flanking Stall 105/106 corners & central driving aisle!
  addStripedGarageColumns(
    floor2Group,
    l2Y,
    tg.level2.ceilingH,
    [
      [29.6, -12.6],
      [35.2, -13.1],
      [40.6, -13.6],
      [46.0, -14.2],
      [30.4, -7.0],
      [35.9, -7.5],
      [41.4, -8.1],
      [35.5, -21.8],
    ],
    mats
  );

  addPaintedFloorArrow(floor2Group, 43.2, l2Y, -3.5, -1.52);
  addPaintedFloorArrow(floor2Group, 38.0, l2Y, -9.8, 3.08);
  addPaintedFloorArrow(floor2Group, 29.4, l2Y, -22.8, 1.92);

  floor2Group.add(buildSeparateGarageElevatorRoom('-2', l2Y, hausFCore, mats));

  return { floor1Group, floor2Group };
}

function buildSkiraumZG(zg, hausFCore, mats) {
  const g = new THREE.Group();
  g.name = 'SkiraumLevelZG';

  const fy = zg.floorY; // +0.06 m

  // Authentic dark charcoal-slate large-tile floor across ZG Vestibule, Boot-Lane Corridor & Skiraum (17.11.37 0s-28s!)
  const zgPoly = [
    [42.2, -19.8],
    [38.7, -20.1],
    [28.6, -21.4],
    [23.8, -26.8],
    [23.8, -32.8],
    [41.2, -32.6],
  ];
  const zgGeo = new THREE.ExtrudeGeometry(createXZShape(zgPoly), {
    depth: 0.12,
    bevelEnabled: false,
  });
  zgGeo.rotateX(-Math.PI / 2);
  const zgFloor = new THREE.Mesh(zgGeo, mats.zgSlateTile);
  zgFloor.position.y = fy - 0.10;
  zgFloor.receiveShadow = true;
  g.add(zgFloor);

  // Dark ribbed entrance runner right inside Haus G Bay 0 outdoor sliding glass doors (17.11.43 0s-4s!)
  const entryMat = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.025, 1.85), mats.ribbedMat);
  entryMat.position.set(40.45, fy + 0.015, -21.1);
  g.add(entryMat);

  // White 2-door built-in vestibule wardrobe cabinet + wooden directory plaque + glazed inner fire door (17.11.37 0s-3.2s!)
  const vestCab = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.82, 1.68), mats.whiteCabinet);
  vestCab.position.set(41.75, fy + 0.91, -23.1);
  vestCab.castShadow = true;
  g.add(vestCab);

  const innerFireFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.82, 1.65), mats.matteBlack);
  innerFireFrame.position.set(39.0, fy + 0.91, -23.9);
  g.add(innerFireFrame);
  const innerFireLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.72, 0.05), mats.clearGlass);
  innerFireLeaf.position.set(38.55, fy + 0.88, -23.45);
  innerFireLeaf.rotation.y = 0.45;
  g.add(innerFireLeaf);

  // 3 glowing warm-gold double-ring circular drum ceiling fixtures over ZG vestibule & corridor (3.2s, 9.6s, 12.8s!)
  for (const [lx, lz] of [
    [40.2, -22.2],
    [36.8, -23.9],
    [32.6, -23.9],
  ]) {
    const outerRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.12, 20),
      mats.drumLampGlow
    );
    outerRing.position.set(lx, fy + 2.02, lz);
    g.add(outerRing);
  }

  // Black belt-stanchion posts & tension strap separating the ski-boot lane along the ZG corridor (9.6s-12.8s!)
  const stanchionXs = [38.2, 35.8, 33.4];
  for (const px of stanchionXs) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 12), mats.matteBlack);
    base.position.set(px, fy + 0.015, -22.95);
    g.add(base);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.88, 10), mats.matteBlack);
    post.position.set(px, fy + 0.45, -22.95);
    g.add(post);
  }
  const belt = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.055, 0.018), mats.matteBlack);
  belt.position.set(35.8, fy + 0.82, -22.95);
  g.add(belt);

  // Decorative wall-mounted crossed wooden ski rack right beside the 5 pale limestone steps into Lobby (17.11.46 1.0s!)
  const skiRack = new THREE.Group();
  skiRack.position.set(31.35, fy + 0.95, -21.6);
  for (const rotZ of [-0.18, 0.18]) {
    const ski = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.58, 0.03), mats.oakWood);
    ski.rotation.z = rotZ;
    skiRack.add(ski);
  }
  g.add(skiRack);

  // --- HEATED SKIRAUM ("SKIKELLER", X = 30.8 .. 39.8, Z = -27.2 .. -32.4, video 17.11.37 16s-64s!) ---
  addWallWithCap(g, 9.2, 1.58, 0.18, 35.3, fy, -32.35, 0, mats.tunnelWall, mats.cutCap);
  addWallWithCap(g, 0.18, 1.58, 5.2, 39.8, fy, -29.8, 0, mats.tunnelWall, mats.cutCap);
  addWallWithCap(g, 0.18, 1.58, 5.2, 30.8, fy, -29.8, 0, mats.tunnelWall, mats.cutCap);
  addWallWithCap(g, 3.8, 1.58, 0.16, 32.7, fy, -27.2, 0, mats.tunnelWall, mats.cutCap);
  addWallWithCap(g, 3.5, 1.58, 0.16, 38.0, fy, -27.2, 0, mats.tunnelWall, mats.cutCap);

  // Open light-oak Skikeller door + carved wooden "SKIKELLER" plaque (17.11.37 16.0s, 19.2s!)
  const skiDoor = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.54, 0.05), mats.lightTimber);
  skiDoor.position.set(35.05, fy + 0.77, -27.65);
  skiDoor.rotation.y = 1.38;
  g.add(skiDoor);
  const skiPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.26),
    new THREE.MeshBasicMaterial({
      map: createWoodenPlaqueTexture('', 'SKIKELLER'),
      transparent: true,
    })
  );
  skiPlaque.position.set(36.7, fy + 1.24, -27.10);
  g.add(skiPlaque);

  // Numbered warm honey-oak heated locker bank along back (-Z) & East (+X) walls with Salto locks (28.8s-60.8s!)
  const backLockerLabels = [
    'A 3.2',
    'A 3.3',
    'A 4.1',
    'A 4.2',
    'A 4.3',
    'B 4.1',
    'B 4.2',
    'B 4.3',
    'C 4.1',
    'C 4.2',
    'C 4.3',
  ];
  for (let i = 0; i < backLockerLabels.length; i++) {
    const label = backLockerLabels[i];
    const isA41 = label === 'A 4.1';
    const lx = 31.55 + i * 0.74;
    const lH = isA41 ? 2.02 : 1.92;
    const bodyMat = isA41 ? mats.highlightGold : mats.oakWood;
    const doorFrontMat = new THREE.MeshStandardMaterial({
      map: createSkiLockerDoorTexture(label, isA41),
      emissive: isA41 ? '#f59e0b' : '#000000',
      emissiveIntensity: isA41 ? 0.28 : 0,
      roughness: 0.52,
    });
    const lockerMats = [bodyMat, bodyMat, bodyMat, bodyMat, doorFrontMat, bodyMat];
    const locker = new THREE.Mesh(
      new THREE.BoxGeometry(0.71, lH, isA41 ? 0.68 : 0.60),
      lockerMats
    );
    locker.position.set(lx, fy + lH * 0.5, -31.92);
    locker.castShadow = true;
    g.add(locker);
  }

  // White central divider locker bank (28.8s, 32.0s!)
  for (let c = 0; c < 4; c++) {
    const cLocker = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 1.78, 0.54),
      mats.whiteCabinet
    );
    cLocker.position.set(35.8 + c * 0.78, fy + 0.89, -29.3);
    cLocker.castShadow = true;
    g.add(cLocker);
  }

  // Two padded brown-taupe leatherette ski-boot benches on black steel bases (25.6s, 32.0s!)
  for (const bx of [32.7, 34.4]) {
    const bFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.36, 0.44), mats.matteBlack);
    bFrame.position.set(bx, fy + 0.18, -29.85);
    g.add(bFrame);
    const bPad = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 0.46), mats.bootBenchPad);
    bPad.position.set(bx, fy + 0.40, -29.85);
    bPad.castShadow = true;
    g.add(bPad);
  }

  // --- SEPARATE ZG HAUS F TWIN-ELEVATOR ROOM (aligned to Haus F vertical twin shaft!) ---
  const zgLiftRoom = new THREE.Group();
  zgLiftRoom.position.set(hausFCore.x, fy, hausFCore.z);
  zgLiftRoom.rotation.y = hausFCore.yaw || 0;

  const zgCarpet = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.04, 3.0), mats.carpet);
  zgCarpet.position.set(0, 0.01, 2.45);
  zgLiftRoom.add(zgCarpet);

  addWallWithCap(zgLiftRoom, 4.6, 1.58, 0.18, 0, 0, 0.98, 0, mats.sichtbetonWall, mats.cutCap);
  for (const side of [-1, 1]) {
    addWallWithCap(zgLiftRoom, 0.16, 1.58, 3.0, side * 2.24, 0, 2.45, 0, mats.tunnelWall, mats.cutCap);
    addWallWithCap(zgLiftRoom, 1.45, 1.58, 0.16, side * 1.55, 0, 3.92, 0, mats.tunnelWall, mats.cutCap);
  }
  const zgPortal = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.62, 0.18), mats.matteBlack);
  zgPortal.position.set(0, 0.81, 3.92);
  zgLiftRoom.add(zgPortal);

  for (const ex of [-1.05, 1.05]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.56, 0.08), mats.steel);
    door.position.set(ex, 0.78, 1.10);
    zgLiftRoom.add(door);
  }
  const zgPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.30),
    new THREE.MeshBasicMaterial({
      map: createWoodenPlaqueTexture('ZG', 'HAUS F'),
      transparent: true,
    })
  );
  zgPlaque.position.set(2.12, 1.22, 1.65);
  zgPlaque.rotation.y = -Math.PI / 2;
  zgLiftRoom.add(zgPlaque);
  g.add(zgLiftRoom);

  return g;
}

/**
 * Builds the photo-accurate Hotel Lobby, Reception, Valser-Stone Fireplace Lounge, Billiard Room,
 * Hotel Bar, Restaurant s'nani, and West Conference Room on Level M Lower Foyer (y = +0.85 m),
 * calibrated directly to 02_pano_reception, 04_pano_restaurant, 07_pano_meeting-1, snani_08 & video 17.11.46!
 */
function buildAuthenticLobbyBarAndSnani(lm, mats) {
  const g = new THREE.Group();
  g.name = 'AuthenticLobbyBarAndSnani';
  const fy = lm.floorY; // +0.85 m

  // --- 1. THREE AUTHENTIC FLOOR ZONES MATCHING EXACT PODIUM FOOTPRINT ---
  // Zone A: Main Lobby, Reception & Fireplace Foyer (Honed silver-grey Vals limestone tiles, 02_pano_reception!)
  const lobbyStonePoly = [
    [19.0, -16.4],
    [38.2, -19.6],
    [38.1, -17.2],
    [37.7, -14.2],
    [36.9, -10.8],
    [35.8, -7.4],
    [34.2, -4.4],
    [32.0, -1.8],
    [30.0, 0.0],
    [18.8, -1.8],
  ];
  const lobbyGeo = new THREE.ExtrudeGeometry(createXZShape(lobbyStonePoly), {
    depth: 0.14,
    bevelEnabled: false,
  });
  lobbyGeo.rotateX(-Math.PI / 2);
  const lobbyFloor = new THREE.Mesh(lobbyGeo, mats.lobbyLimestone);
  lobbyFloor.position.y = fy - 0.14;
  lobbyFloor.receiveShadow = true;
  g.add(lobbyFloor);

  // Zone B: Hotel Bar & Restaurant s'nani (Warm wide-plank honey-oak wood flooring, 04_pano_restaurant & fitness_08!)
  const snaniOakPoly = [
    [18.8, -1.8],
    [30.0, 0.0],
    [26.2, 3.2],
    [22.8, 6.6],
    [20.0, 10.3],
    [18.1, 14.5],
    [17.0, 18.2],
    [14.5, 17.9],
    [12.8, 14.6],
    [14.6, 6.2],
  ];
  const snaniGeo = new THREE.ExtrudeGeometry(createXZShape(snaniOakPoly), {
    depth: 0.14,
    bevelEnabled: false,
  });
  snaniGeo.rotateX(-Math.PI / 2);
  const snaniFloor = new THREE.Mesh(snaniGeo, mats.honeyOakFloor);
  snaniFloor.position.y = fy - 0.14;
  snaniFloor.receiveShadow = true;
  g.add(snaniFloor);

  // Zone C: West Conference & Seminar Room (Warm Alpine plaid wool carpet, 07_pano_meeting-1!)
  const confPoly = [
    [6.2, -13.6],
    [19.0, -16.4],
    [18.8, -1.8],
    [14.6, 6.2],
    [8.0, 7.4],
    [4.7, -3.8],
  ];
  const confGeo = new THREE.ExtrudeGeometry(createXZShape(confPoly), {
    depth: 0.14,
    bevelEnabled: false,
  });
  confGeo.rotateX(-Math.PI / 2);
  const confFloor = new THREE.Mesh(confGeo, mats.plaidCarpet);
  confFloor.position.y = fy - 0.14;
  confFloor.receiveShadow = true;
  g.add(confFloor);

  // --- 2. INNER OAK WINDFANG PORTAL, THRESHOLD STEPS & ROUND CONCRETE COLUMNS (02_pano_reception!) ---
  if (lm.windfangThresholdFrom && lm.windfangThresholdTo) {
    g.add(
      buildStoneStairFlight(
        lm.windfangThresholdFrom,
        lm.windfangThresholdTo,
        4,
        2.85,
        mats.paleLimestoneStep
      )
    );
  }

  // Dark ribbed entrance runner carpet inside the Windfang threshold (17.11.46 10.0s!)
  const lobbyEntryRunner = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.022, 2.4),
    mats.ribbedMat
  );
  lobbyEntryRunner.position.set(32.8, fy + 0.012, -5.6);
  lobbyEntryRunner.rotation.y = 0.92;
  g.add(lobbyEntryRunner);

  // Inner nested geometric diamond-routed oak vestibule doors open into the Lobby (02_pano_reception far left!)
  const innerWf = new THREE.Group();
  innerWf.position.set(33.3, fy, -5.0);
  innerWf.rotation.y = 0.92;
  const wfPortalTop = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.22, 0.32), mats.oakWood);
  wfPortalTop.position.set(0, 1.88, 0.12);
  innerWf.add(wfPortalTop);
  for (const side of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 0.32), mats.oakWood);
    jamb.position.set(side * 1.30, 0.925, 0.12);
    innerWf.add(jamb);

    const oakLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 1.82, 0.07),
      mats.diamondOakDoor
    );
    oakLeaf.position.set(side * 1.15, 0.91, 0.42);
    oakLeaf.rotation.y = side * 0.48;
    oakLeaf.castShadow = true;
    innerWf.add(oakLeaf);
  }
  g.add(innerWf);

  // Clean architectural podium back-plinth slab behind Reception & under Kids Playroom (sealing dark void when ZG is filtered out!)
  const backPlinthPoly = [
    [18.5, -16.2],
    [38.5, -19.5],
    [39.6, -26.5],
    [18.2, -25.0],
  ];
  const backPlinthGeo = new THREE.ExtrudeGeometry(createXZShape(backPlinthPoly), {
    depth: 0.14,
    bevelEnabled: false,
  });
  backPlinthGeo.rotateX(-Math.PI / 2);
  const backPlinthMesh = new THREE.Mesh(backPlinthGeo, mats.lobbyLimestone);
  backPlinthMesh.position.y = fy - 0.16;
  backPlinthMesh.receiveShadow = true;
  g.add(backPlinthMesh);

  // Two signature round fair-faced raw concrete columns + white round tree planters (02_pano_reception center & right!)
  for (const [cx, cz, px, pz] of [
    [32.2, -7.4, 31.1, -8.0],
    [33.2, -12.8, 32.1, -11.2],
  ]) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 2.25, 16),
      mats.concreteCol
    );
    col.position.set(cx, fy + 1.125, cz);
    col.castShadow = true;
    g.add(col);

    const brassBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.20, 0.06, 16),
      mats.brassHood
    );
    brassBase.position.set(cx, fy + 0.03, cz);
    g.add(brassBase);

    const whitePot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.26, 0.42, 14),
      mats.whiteCabinet
    );
    whitePot.position.set(px, fy + 0.21, pz);
    whitePot.castShadow = true;
    g.add(whitePot);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, 0.65, 6),
      mats.oakWood
    );
    trunk.position.set(px, fy + 0.68, pz);
    g.add(trunk);

    const canopy = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.42, 1),
      mats.foliageGreen
    );
    canopy.position.set(px, fy + 1.15, pz);
    canopy.castShadow = true;
    g.add(canopy);
  }

  // --- 3. CURVED LIGHT-OAK & STONE RECEPTION COUNTER, CHECK-IN POD & LAAX LIVE TV (02_pano_reception & 17.11.46 11.5s-13s!) ---
  const recGroup = new THREE.Group();
  recGroup.position.set(35.0, fy, -13.4);
  recGroup.rotation.y = -1.28;

  // Slatted natural-oak & warm taupe backdrop wall behind receptionists
  addWallWithCap(recGroup, 3.6, 1.88, 0.22, -1.2, 0, -1.35, 0, mats.altholzWall, mats.cutCap);
  addWallWithCap(recGroup, 2.8, 1.88, 0.22, 1.9, 0, -1.35, 0, mats.taupeWall, mats.cutCap);

  // Glowing blue LAAX LIVE ski-panorama wall TV screen + 3 dark monochrome mountain art frames (17.11.46 11.5s, 13.0s!)
  const skiTvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.62, 0.06), mats.matteBlack);
  skiTvFrame.position.set(-2.05, 1.34, -1.21);
  recGroup.add(skiTvFrame);
  const skiTvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.54),
    new THREE.MeshBasicMaterial({ map: createSkiPanoramaScreenTexture() })
  );
  skiTvScreen.position.set(-2.05, 1.34, -1.17);
  recGroup.add(skiTvScreen);

  for (const ax of [-0.55, 0.68, 1.92]) {
    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.74, 0.05), mats.matteBlack);
    artFrame.position.set(ax, 1.34, -1.21);
    recGroup.add(artFrame);
    const artInner = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.06), mats.darkBasaltCap);
    artInner.position.set(ax, 1.34, -1.205);
    recGroup.add(artInner);
  }

  // Segmented curved light-oak front counter (5.2m wide) with honed grey Vals-stone top, vertical glass fins, PCs & swivel chairs!
  for (const [sx, sz, rot] of [
    [-1.72, 0.14, 0.12],
    [0, 0, 0],
    [1.72, 0.14, -0.12],
  ]) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.06, 0.76), mats.lightTimber);
    seg.position.set(sx, 0.55, sz);
    seg.rotation.y = rot;
    seg.castShadow = true;
    recGroup.add(seg);

    const stoneTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.06, 0.84),
      mats.stoneStair
    );
    stoneTop.position.set(sx, 1.11, sz);
    stoneTop.rotation.y = rot;
    recGroup.add(stoneTop);

    // Vertical clear-glass privacy divider fin + black PC monitor + ergonomic office swivel chair
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.54, 0.68), mats.clearGlass);
    fin.position.set(sx + 0.78, 1.40, sz + 0.06);
    fin.rotation.y = rot;
    recGroup.add(fin);

    const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.04), mats.matteBlack);
    monitor.position.set(sx, 1.29, sz - 0.04);
    monitor.rotation.y = rot;
    recGroup.add(monitor);

    const chairSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 10), mats.matteBlack);
    chairSeat.position.set(sx, 0.52, sz - 0.68);
    recGroup.add(chairSeat);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.07), mats.matteBlack);
    chairBack.position.set(sx, 0.82, sz - 0.86);
    chairBack.rotation.y = rot;
    recGroup.add(chairBack);
  }
  const recLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.28, 12), mats.drumLampGlow);
  recLamp.position.set(2.38, 1.28, 0.22);
  recGroup.add(recLamp);

  const toeGlow = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.05, 0.70), mats.amberGlow);
  toeGlow.position.set(0, 0.03, 0.05);
  recGroup.add(toeGlow);

  // Angled freestanding light-oak check-in desk pod in foreground with PC monitor & swivel chair (17.11.46 11.5s, 13.0s!)
  const podGrp = new THREE.Group();
  podGrp.position.set(-2.35, 0, 1.90);
  podGrp.rotation.y = 0.44;
  const conciergePod = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.06, 0.68), mats.lightTimber);
  conciergePod.position.y = 0.53;
  conciergePod.castShadow = true;
  podGrp.add(conciergePod);
  const podTop = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.05, 0.74), mats.stoneStair);
  podTop.position.y = 1.085;
  podGrp.add(podTop);
  const podMon = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.30, 0.04), mats.matteBlack);
  podMon.position.set(0, 1.26, -0.05);
  podGrp.add(podMon);
  const podChair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.46), mats.matteBlack);
  podChair.position.set(0, 0.43, -0.64);
  podGrp.add(podChair);
  recGroup.add(podGrp);
  g.add(recGroup);

  // High communal oak bar table + 4 tall dark-leather barstools beside the ZG 5-stair landing (17.11.46 7.0s foreground right!)
  const highTblGrp = new THREE.Group();
  highTblGrp.position.set(30.6, fy, -14.8);
  highTblGrp.rotation.y = 0.14;
  const highTop = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.86), mats.oakWood);
  highTop.position.y = 1.04;
  highTop.castShadow = true;
  highTblGrp.add(highTop);
  for (const lx of [-0.62, 0.62]) {
    const hLeg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.02, 0.72), mats.matteBlack);
    hLeg.position.set(lx, 0.51, 0);
    highTblGrp.add(hLeg);
  }
  for (const [bx, bz] of [
    [-0.42, -0.58],
    [0.42, -0.58],
    [-0.42, 0.58],
    [0.42, 0.58],
  ]) {
    const st = buildBarstool(mats.darkLeather, mats.matteBlack);
    st.position.set(bx, 0, bz);
    if (bz < 0) st.rotation.y = Math.PI;
    highTblGrp.add(st);
  }
  g.add(highTblGrp);

  // --- 4. DOUBLE-SIDED VALSER-STONE LINEAR FIREPLACE WALL, CUBBY CONSOLE, ROUND RUGS & BILLIARD LOUNGE ---
  const fpGroup = new THREE.Group();
  fpGroup.position.set(27.4, fy, -9.4);
  fpGroup.rotation.y = 0.14;

  // Full 7.4m dry-stacked Valser-stone hearth wall (cutaway to 1.92m with crisp stone cut-cap!)
  addWallWithCap(fpGroup, 7.4, 1.92, 0.74, 0, 0, 0, 0, mats.valserStone, mats.cutCap);

  // Black-steel framed 4.1m recessed glowing linear fireplace + charred split logs (02_pano_reception left!)
  const fireFrame = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.52, 0.78), mats.matteBlack);
  fireFrame.position.set(0.25, 0.74, 0);
  fpGroup.add(fireFrame);

  const fireFlame = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.30, 0.80), mats.fireEmissive);
  fireFlame.position.set(0.25, 0.70, 0);
  fpGroup.add(fireFlame);

  for (let lg = -1.5; lg <= 1.5; lg += 0.6) {
    const logMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.44, 7), mats.darkLeather);
    logMesh.position.set(0.25 + lg, 0.64, 0);
    logMesh.rotation.z = 1.25 + (lg % 0.4);
    fpGroup.add(logMesh);
  }

  // Long upper horizontal black-steel display niche holding glowing candles & bowls (17.11.46 7.0s, 8.5s!)
  const upperNiche = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.28, 0.78), mats.matteBlack);
  upperNiche.position.set(0.25, 1.40, 0);
  fpGroup.add(upperNiche);
  for (const dx of [-1.25, -0.45, 0.35, 1.15, 1.75]) {
    const decor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.06, 0.14, 10),
      dx % 1 === 0 ? mats.drumLampGlow : mats.brassHood
    );
    decor.position.set(0.25 + dx, 1.35, 0.34);
    fpGroup.add(decor);
  }

  // Open cubby dark-oak shelving room divider + white drum table lamp (02_pano_reception foreground left!)
  const cubbyShelf = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.84, 0.44), mats.darkLeather);
  cubbyShelf.position.set(2.45, 0.42, 1.75);
  cubbyShelf.rotation.y = -1.42;
  cubbyShelf.castShadow = true;
  fpGroup.add(cubbyShelf);

  const shelfLamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.32, 12),
    mats.drumLampGlow
  );
  shelfLamp.position.set(2.55, 1.02, 2.45);
  fpGroup.add(shelfLamp);

  // Two large round tan woven lounge rugs + dark-espresso leather club armchairs, sofa & round coffee tables (video 17.11.46 08s!)
  for (const rOffX of [-1.6, 1.5]) {
    const roundRug = new THREE.Mesh(
      new THREE.CylinderGeometry(1.52, 1.52, 0.024, 24),
      mats.wovenRug
    );
    roundRug.position.set(rOffX, 0.015, 2.55);
    roundRug.receiveShadow = true;
    fpGroup.add(roundRug);

    const coffeeTbl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.38, 16),
      mats.matteBlack
    );
    coffeeTbl.position.set(rOffX, 0.20, 2.55);
    coffeeTbl.castShadow = true;
    fpGroup.add(coffeeTbl);
  }

  // 3-seat leather sofa + 4 leather club armchairs grouped around the two round rugs
  const leatherSofa = buildClubSofa(2.15, 0.86, mats.darkLeather);
  leatherSofa.position.set(-1.6, 0, 3.65);
  leatherSofa.rotation.y = Math.PI;
  fpGroup.add(leatherSofa);

  for (const [ax, az, arot] of [
    [-2.75, 2.35, Math.PI * 0.45],
    [-0.55, 2.25, -Math.PI * 0.45],
    [0.65, 2.40, Math.PI * 0.35],
    [2.35, 3.35, -Math.PI * 0.75],
  ]) {
    const club = buildClubArmchair(mats.darkLeather);
    club.position.set(ax, 0, az);
    club.rotation.y = arot;
    fpGroup.add(club);
  }

  // Enclosed Billiard / Smoker's Lounge behind the stone fireplace core (with classic green-baize billiard table!)
  addWallWithCap(fpGroup, 6.2, 1.55, 0.14, -0.4, 0, -4.6, 0, mats.tunnelWall, mats.cutCap);
  const glassScreen = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.55, 4.2), mats.clearGlass);
  glassScreen.position.set(2.8, 0.78, -2.4);
  fpGroup.add(glassScreen);

  const billiard = new THREE.Group();
  billiard.position.set(-0.5, 0, -2.45);
  const bRails = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.16, 1.42), mats.darkLeather);
  bRails.position.y = 0.78;
  bRails.castShadow = true;
  billiard.add(bRails);
  const bFelt = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.04, 1.14), mats.billiardFelt);
  bFelt.position.y = 0.85;
  billiard.add(bFelt);
  for (const [lx, lz] of [
    [-1.05, -0.52],
    [1.05, -0.52],
    [-1.05, 0.52],
    [1.05, 0.52],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.74, 10), mats.darkLeather);
    leg.position.set(lx, 0.37, lz);
    billiard.add(leg);
  }
  fpGroup.add(billiard);
  g.add(fpGroup);

  // --- 5. HOTEL BAR WITH MENU PLAQUES, VALSER-STONE FLANK & GEOMETRIC ANGLED MIRROR-BRASS REFLECTOR HOOD ---
  // (Exact match to video 17.11.46 16.0s, 02_pano_reception center-back & snani_08!)
  const barGroup = new THREE.Group();
  barGroup.position.set(23.2, fy, -1.0);
  barGroup.rotation.y = -0.52;

  // L-shaped dark-panelized bar front with 4 framed menu plaques & continuous warm under-counter LED strip (16.0s!)
  const mainBar = new THREE.Mesh(new THREE.BoxGeometry(4.25, 1.08, 0.82), mats.darkLeather);
  mainBar.position.set(0, 0.54, 0);
  mainBar.castShadow = true;
  barGroup.add(mainBar);

  for (const mx of [-1.45, -0.48, 0.48, 1.45]) {
    const menuCard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.03), mats.whiteCabinet);
    menuCard.position.set(mx, 0.62, 0.42);
    barGroup.add(menuCard);
  }
  const barUnderLed = new THREE.Mesh(new THREE.BoxGeometry(4.22, 0.04, 0.06), mats.amberGlow);
  barUnderLed.position.set(0, 1.04, 0.44);
  barGroup.add(barUnderLed);

  // Honed grey Vals-stone bar counter top (16.0s & snani_08!)
  const mainBarTop = new THREE.Mesh(new THREE.BoxGeometry(4.38, 0.07, 0.98), mats.stoneStair);
  mainBarTop.position.set(0, 1.115, 0.05);
  barGroup.add(mainBarTop);

  const sideBar = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.08, 2.05), mats.darkLeather);
  sideBar.position.set(-1.72, 0.54, -1.35);
  sideBar.castShadow = true;
  barGroup.add(sideBar);

  const sideBarTop = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.07, 2.15), mats.stoneStair);
  sideBarTop.position.set(-1.72, 1.115, -1.35);
  barGroup.add(sideBarTop);

  // Dry-stacked Valser-stone flank wall framing the Hotel Bar backbar (16.0s left & snani_08 left!)
  addWallWithCap(barGroup, 0.34, 1.92, 2.35, -2.32, 0, -1.35, 0, mats.valserStone, mats.cutCap);

  // Chrome beer tap tower & commercial espresso machine on bar
  const tapTower = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.42, 10), mats.steel);
  tapTower.position.set(-0.4, 1.35, -0.10);
  barGroup.add(tapTower);
  const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.44), mats.steel);
  espresso.position.set(0.95, 1.33, -0.12);
  barGroup.add(espresso);

  // Illuminated tiered bottle backbar + signature dramatic faceted triangular angled mirror/brass reflector hood!
  const backBar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.48, 0.46), mats.darkBasaltCap);
  backBar.position.set(0.28, 0.74, -1.72);
  backBar.castShadow = true;
  barGroup.add(backBar);

  const bottleGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.25, 0.74), mats.amberGlow);
  bottleGlow.position.set(0.28, 1.14, -1.47);
  barGroup.add(bottleGlow);
  for (const sy of [0.96, 1.24]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.03, 0.24), mats.clearGlass);
    shelf.position.set(0.28, sy, -1.42);
    barGroup.add(shelf);
  }

  // Faceted geometric angled mirror-brass canopy tilting forward at 38° over the backbar (16.0s & snani_08!)
  const hoodPivot = new THREE.Group();
  hoodPivot.position.set(0.28, 1.54, -1.78);
  const mainFacet = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.88, 0.06), mats.mirrorHood);
  mainFacet.position.set(0, 0.34, 0.34);
  mainFacet.rotation.x = 0.68;
  mainFacet.castShadow = true;
  hoodPivot.add(mainFacet);
  for (const side of [-1, 1]) {
    const wingFacet = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.88, 3), mats.mirrorHood);
    wingFacet.position.set(side * 1.65, 0.34, 0.24);
    wingFacet.rotation.z = side * -0.45;
    wingFacet.rotation.x = 0.55;
    hoodPivot.add(wingFacet);
  }
  barGroup.add(hoodPivot);

  // 6 tall dark-espresso leather barstools along the main bar
  for (let s = 0; s < 6; s++) {
    const sx = -1.65 + s * 0.68;
    const stool = buildBarstool(mats.darkLeather, mats.matteBlack);
    stool.position.set(sx, 0, 0.78);
    barGroup.add(stool);
  }

  // Cluster of glowing amber glass globe pendants over the bar
  for (const [gx, gy, gz] of [
    [-0.9, 2.08, 0.1],
    [-0.1, 2.18, 0.2],
    [0.7, 2.05, 0.05],
    [1.4, 2.14, 0.18],
  ]) {
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), mats.drumLampGlow);
    globe.position.set(gx, gy, gz);
    barGroup.add(globe);
  }
  g.add(barGroup);

  // --- 6. RESTAURANT s'nani: CURVED ALTHOLZ WALL, 4 V-SPLAYED TIMBER TREE-COLUMNS & 9 OAK TABLES ---
  // (Exact match to 04_pano_restaurant-Kopie.jpeg & subpages/fitness_08!)
  const altholzPts = [
    [19.2, 0.4],
    [17.6, 4.2],
    [16.1, 8.6],
    [15.0, 13.0],
    [14.7, 16.8],
  ];
  for (let i = 0; i < altholzPts.length - 1; i++) {
    const [x1, z1] = altholzPts[i];
    const [x2, z2] = altholzPts[i + 1];
    const len = Math.hypot(x2 - x1, z2 - z1);
    const yaw = Math.atan2(-(z2 - z1), x2 - x1);
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;
    // Outward normal into dining hall (+X, +Z side)
    const nx = -(z2 - z1) / len;
    const nz = (x2 - x1) / len;
    const sgn = nx > 0 ? 1 : -1;
    const inX = nx * sgn;
    const inZ = nz * sgn;

    // Curved horizontal reclaimed-barnwood (Altholz) wall (1.85m cutaway height)
    addWallWithCap(g, len + 0.12, 1.85, 0.24, mx, fy, mz, yaw, mats.altholzWall, mats.cutCap);

    // Framed B&W historic Alpine photograph / herb wall box mounted on the Altholz wall (04_pano_restaurant right!)
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.52, 0.06), mats.matteBlack);
    frame.position.set(mx + inX * 0.15, fy + 1.28, mz + inZ * 0.15);
    frame.rotation.y = yaw;
    g.add(frame);
    const photo = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 0.40, 0.07),
      i % 2 === 0 ? mats.whiteCabinet : mats.foliageGreen
    );
    photo.position.set(mx + inX * 0.155, fy + 1.28, mz + inZ * 0.155);
    photo.rotation.y = yaw;
    g.add(photo);

    // Continuous grey-plaid upholstered banquette bench hugging the Altholz wall!
    const seat = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.46, 0.62), mats.plaidCarpet);
    seat.position.set(mx + inX * 0.42, fy + 0.23, mz + inZ * 0.42);
    seat.rotation.y = yaw;
    seat.castShadow = true;
    g.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.48, 0.16), mats.plaidCarpet);
    back.position.set(mx + inX * 0.20, fy + 0.68, mz + inZ * 0.20);
    back.rotation.y = yaw;
    g.add(back);
  }

  // 4 Signature Triple-Post V-Splayed Natural Timber Columns with Hanging Green Fern Baskets!
  // (Foreground centerpiece of 04_pano_restaurant-Kopie.jpeg!)
  for (const [tcx, tcz] of [
    [21.5, 2.2],
    [19.8, 5.8],
    [18.3, 9.6],
    [17.2, 13.4],
  ]) {
    g.add(buildSplayedTimberTreeColumn(tcx, fy, tcz, mats));
  }

  // Natural-Oak Regional Produce Buffet Island in center-north of s'nani
  const buffet = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.92, 1.05), mats.lightTimber);
  buffet.position.set(22.4, fy + 0.46, 3.4);
  buffet.rotation.y = -0.62;
  buffet.castShadow = true;
  g.add(buffet);
  const buffetStone = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.05, 1.12), mats.whiteCabinet);
  buffetStone.position.set(22.4, fy + 0.94, 3.4);
  buffetStone.rotation.y = -0.62;
  g.add(buffetStone);

  // 9 Solid-Oak Dining Tables (4 along curved banquette + 5 along sunny terrace windows) with dark tub chairs!
  const banquetteTables = [
    [19.5, 2.4, -0.38, true],
    [18.1, 6.2, -0.34, true],
    [16.8, 10.4, -0.26, true],
    [16.1, 14.4, -0.10, true],
  ];
  const windowTables = [
    [27.2, 1.6, -0.72, false],
    [25.0, 3.8, -0.68, false],
    [22.8, 6.2, -0.62, false],
    [20.6, 9.2, -0.52, false],
    [18.8, 12.6, -0.38, false],
  ];
  for (const [tx, tz, tyaw, onBanquette] of [...banquetteTables, ...windowTables]) {
    g.add(buildSnaniDiningTable(tx, fy, tz, tyaw, onBanquette, mats));
  }

  // 3 Signature Large Woven Linen Conical Drum Lamps glowing along the panoramic terrace windows (04_pano_restaurant left!)
  for (const [lx, lz] of [
    [27.8, 2.1],
    [24.4, 5.2],
    [20.8, 9.8],
  ]) {
    const lampGrp = new THREE.Group();
    lampGrp.position.set(lx, fy, lz);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.85, 8), mats.matteBlack);
    stem.position.y = 0.425;
    lampGrp.add(stem);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.42, 0.46, 16),
      mats.drumLampGlow
    );
    shade.position.y = 1.02;
    lampGrp.add(shade);
    g.add(lampGrp);
  }

  // Dark-Framed Glass Wine Cabinet (Vinothek) at the SW end of Restaurant s'nani (04_pano_restaurant center-back!)
  const vinothek = new THREE.Group();
  vinothek.position.set(16.0, fy, 17.2);
  vinothek.rotation.y = 0.14;
  const vFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.85, 0.68), mats.matteBlack);
  vFrame.position.y = 0.925;
  vFrame.castShadow = true;
  vinothek.add(vFrame);
  const vGlow = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.65, 0.50), mats.oakWood);
  vGlow.position.y = 0.92;
  vinothek.add(vGlow);
  const vGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 1.72), mats.clearGlass);
  vGlass.position.set(0, 0.92, -0.36);
  vGlass.rotation.y = Math.PI;
  vinothek.add(vGlass);
  g.add(vinothek);

  // --- 7. WEST CONFERENCE / SEMINAR ROOM (07_pano_meeting-1: U-Shaped Light-Oak Tables, Chairs & Screen) ---
  // Partition wall separating Conference Room from Lobby/Fireplace (Z = -15.6 .. -1.9, stopping flush at Altholz wall!)
  addWallWithCap(g, 13.7, 1.55, 0.16, 18.88, fy, -8.75, -1.56, mats.taupeWall, mats.cutCap);

  const confGrp = new THREE.Group();
  confGrp.position.set(12.2, fy, -5.8);
  confGrp.rotation.y = 0.24;

  // Presentation projection screen on West wall
  const screenBoard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.35, 2.65), mats.whiteCabinet);
  screenBoard.position.set(-4.6, 1.15, 0);
  confGrp.add(screenBoard);

  // U-shaped light-oak seminar tables + 10 black cantilever conference chairs
  for (const [tx, tz, tw, td] of [
    [0, -1.85, 4.4, 0.80],
    [0, 1.85, 4.4, 0.80],
    [2.1, 0, 0.80, 4.5],
  ]) {
    const tTop = new THREE.Mesh(new THREE.BoxGeometry(tw, 0.05, td), mats.lightTimber);
    tTop.position.set(tx, 0.75, tz);
    tTop.castShadow = true;
    confGrp.add(tTop);
    const tBase = new THREE.Mesh(
      new THREE.BoxGeometry(tw * 0.82, 0.72, td * 0.55),
      mats.matteBlack
    );
    tBase.position.set(tx, 0.36, tz);
    confGrp.add(tBase);
  }
  for (let c = -1.5; c <= 1.5; c += 1.0) {
    for (const sz of [-2.55, 2.55]) {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.82, 0.48), mats.matteBlack);
      ch.position.set(c, 0.41, sz);
      confGrp.add(ch);
    }
  }
  g.add(confGrp);

  // --- 8. CONNECTING STONE STAIR FLIGHTS: 5 Pale Limestone Steps from ZG (+0.06m) & Enclosed 7-Step Stairwell to Level M (+2.15m!) ---
  if (lm.lowerStairsFromZG) {
    g.add(
      buildStoneStairFlight(
        lm.lowerStairsFromZG.from,
        lm.lowerStairsFromZG.to,
        lm.lowerStairsFromZG.steps,
        2.15,
        mats.paleLimestoneStep,
        true,
        mats.steel,
        { nosingMat: null, enclosedWallsMat: null }
      )
    );
  }
  if (lm.stairsToHallwayM) {
    const stair7 = buildStoneStairFlight(
      lm.stairsToHallwayM.from,
      lm.stairsToHallwayM.to,
      lm.stairsToHallwayM.steps,
      2.25,
      mats.stoneStair,
      true,
      mats.highlightGold,
      {
        nosingMat: mats.paleLimestoneStep,
        enclosedWallsMat: mats.whiteCabinet,
        capMat: mats.cutCap,
      }
    );
    // Wavy carved natural-wood directional plaque ("WELLNESS / FITNESS / SPIELZIMMER", 17.11.46 17.5s!)
    const dirSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.44, 0.04),
      mats.oakWood
    );
    dirSign.position.set(1.2, 1.38, -1.04);
    stair7.add(dirSign);
    g.add(stair7);
  }

  return g;
}

function buildClubArmchair(leatherMat) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.40, 0.82), leatherMat);
  seat.position.y = 0.22;
  seat.castShadow = true;
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.44, 0.20), leatherMat);
  back.position.set(0, 0.58, -0.31);
  g.add(back);
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.78), leatherMat);
    arm.position.set(s * 0.34, 0.50, 0);
    g.add(arm);
  }
  return g;
}

function buildClubSofa(width, depth, leatherMat) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(width, 0.40, depth), leatherMat);
  seat.position.y = 0.22;
  seat.castShadow = true;
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, 0.46, 0.22), leatherMat);
  back.position.set(0, 0.60, -depth * 0.5 + 0.11);
  g.add(back);
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, depth), leatherMat);
    arm.position.set(s * (width * 0.5 - 0.09), 0.52, 0);
    g.add(arm);
  }
  return g;
}

function buildBarstool(leatherMat, legMat) {
  const g = new THREE.Group();
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.74, 8), legMat);
  leg.position.y = 0.37;
  g.add(leg);
  const footRing = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 12), legMat);
  footRing.position.y = 0.26;
  g.add(footRing);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.09, 0.40), leatherMat);
  seat.position.y = 0.76;
  seat.castShadow = true;
  g.add(seat);
  const lowBack = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.24, 0.08), leatherMat);
  lowBack.position.set(0, 0.90, 0.16);
  g.add(lowBack);
  return g;
}

function buildSplayedTimberTreeColumn(x, fy, z, mats) {
  const g = new THREE.Group();
  g.position.set(x, fy, z);

  // 3 slender natural timber posts splaying gently outward from floor to ceiling (04_pano_restaurant!)
  for (let k = 0; k < 3; k++) {
    const ang = (k * Math.PI * 2) / 3 + 0.3;
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 2.28, 0.095),
      mats.lightTimber
    );
    post.position.set(Math.cos(ang) * 0.18, 1.14, Math.sin(ang) * 0.18);
    post.rotation.z = -Math.cos(ang) * 0.055;
    post.rotation.x = Math.sin(ang) * 0.055;
    post.castShadow = true;
    g.add(post);
  }

  // Warm central uplight glow + hanging lush green fern basket!
  const basket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.22, 12),
    mats.whiteCabinet
  );
  basket.position.set(0.24, 1.74, 0.18);
  g.add(basket);

  const fern = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), mats.foliageGreen);
  fern.scale.set(1.15, 0.78, 1.15);
  fern.position.set(0.24, 1.84, 0.18);
  fern.castShadow = true;
  g.add(fern);

  return g;
}

function buildSnaniDiningTable(x, fy, z, yaw, onBanquette, mats) {
  const g = new THREE.Group();
  g.position.set(x, fy, z);
  g.rotation.y = yaw;

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.055, 0.88), mats.lightTimber);
  top.position.y = 0.75;
  top.castShadow = true;
  g.add(top);

  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.16), mats.matteBlack);
  ped.position.y = 0.36;
  g.add(ped);

  // Folded cream/yellow dinner napkins on table (snani_04!)
  for (const nx of [-0.34, 0.34]) {
    const napkin = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.15, 4), mats.amberGlow);
    napkin.position.set(nx, 0.85, 0);
    g.add(napkin);
  }

  // Curved dark-espresso upholstered tub dining chairs
  const chairPositions = onBanquette
    ? [
        [0.64, -0.22, -Math.PI / 2],
        [0.64, 0.22, -Math.PI / 2],
      ]
    : [
        [-0.64, 0, Math.PI / 2],
        [0.64, 0, -Math.PI / 2],
        [0, -0.58, 0],
        [0, 0.58, Math.PI],
      ];

  for (const [cx, cz, crot] of chairPositions) {
    const ch = new THREE.Group();
    ch.position.set(cx, 0, cz);
    ch.rotation.y = crot;
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.24, 0.08, 12), mats.darkLeather);
    seat.position.y = 0.45;
    seat.castShadow = true;
    ch.add(seat);
    const back = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.25, 0.36, 12, 1, true, -Math.PI * 0.55, Math.PI * 1.1),
      mats.darkLeather
    );
    back.position.y = 0.64;
    ch.add(back);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.44, 6), mats.matteBlack);
    leg.position.y = 0.22;
    ch.add(leg);
    g.add(ch);
  }

  return g;
}

function buildStoneStairFlight(
  fromArr,
  toArr,
  steps,
  width,
  mat,
  addHandrail = false,
  railMat = null,
  opts = {}
) {
  const g = new THREE.Group();
  const p1 = new THREE.Vector3(...fromArr);
  const p2 = new THREE.Vector3(...toArr);
  const dx = p2.x - p1.x;
  const dz = p2.z - p1.z;
  const dy = p2.y - p1.y;
  const horizLen = Math.hypot(dx, dz);
  const yaw = Math.atan2(-dz, dx);

  g.position.copy(p1);
  g.rotation.y = yaw;

  const stepDepth = horizLen / steps;
  const stepRise = dy / steps;
  for (let s = 0; s < steps; s++) {
    const h = (s + 1) * stepRise;
    const box = new THREE.Mesh(new THREE.BoxGeometry(stepDepth + 0.03, h, width), mat);
    box.position.set((s + 0.5) * stepDepth, h * 0.5, 0);
    box.castShadow = true;
    box.receiveShadow = true;
    g.add(box);

    if (opts.nosingMat) {
      const nosing = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.026, width - 0.02),
        opts.nosingMat
      );
      nosing.position.set(s * stepDepth + 0.06, h + 0.013, 0);
      g.add(nosing);
    }
  }

  if (opts.enclosedWallsMat) {
    for (const sz of [-width * 0.5 - 0.07, width * 0.5 + 0.07]) {
      addWallWithCap(
        g,
        horizLen + 0.2,
        dy + 1.15,
        0.14,
        horizLen * 0.5,
        0,
        sz,
        0,
        opts.enclosedWallsMat,
        opts.capMat || null
      );
    }
  }

  if (addHandrail && railMat) {
    const slopeLen = Math.hypot(horizLen, dy);
    const pitch = Math.atan2(dy, horizLen);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.06, 0.06), railMat);
    rail.position.set(horizLen * 0.5, dy * 0.5 + 0.92, -width * 0.45);
    rail.rotation.z = pitch;
    g.add(rail);
  }

  return g;
}

/**
 * Builds the completely straight/level Horizontal Level M Hallway (y = +2.15 m CONSTANT, ZERO stairs!):
 *  - All Separate Enclosed Elevator Rooms and recessed light-oak doors sit on the BACK (-Z / mountain) side!
 *  - Deep-recessed backlit Alpine mountain panorama lightboxes ALSO sit on the BACK (-Z) wall between the doors!
 *  - Front (+Z) wall is a clean low cutaway wall (opening onto the <- WELLNESS glass branch, 7 Lobby stairs & Kids Playroom)!
 *  - Closed West dead-end wall at Haus A with centered "HAUS A" wooden mountain plaque!
 */
function buildFlatLevelMHallway(hall, mats, elevatorCores = []) {
  const g = new THREE.Group();
  g.name = 'FlatLevelMHallway';

  const pts = hall.waypoints || [];
  const w = hall.width || 2.20;
  const fireSet = new Set(hall.fireDoorsAtSegment || []);
  const lbSet = new Set(hall.lightboxSegments || []);
  let lbSeed = 1;

  // Watertight subterranean architectural trench floor & earth-retaining cutaway walls under West hillside corridor (Houses E..A)!
  const trenchPoly = [
    [-67.2, -10.8],
    [-38.0, -14.8],
    [-18.0, -15.8],
    [17.2, -16.6],
    [17.2, -33.2],
    [-18.0, -33.2],
    [-40.0, -32.6],
    [-67.2, -28.8],
  ];
  const trenchMat = new THREE.MeshStandardMaterial({ color: '#454a52', roughness: 0.94 });
  const trenchFloorGeo = new THREE.ShapeGeometry(createXZShape(trenchPoly));
  trenchFloorGeo.rotateX(-Math.PI / 2);
  const trenchFloor = new THREE.Mesh(trenchFloorGeo, trenchMat);
  trenchFloor.position.y = hall.floorY - 0.16;
  trenchFloor.receiveShadow = true;
  g.add(trenchFloor);

  for (let ti = 0; ti < trenchPoly.length; ti++) {
    const [x1, z1] = trenchPoly[ti];
    const [x2, z2] = trenchPoly[(ti + 1) % trenchPoly.length];
    if (ti === 3) continue; // East end connects cleanly into Lobby/Podium at +2.15m
    const segL = Math.hypot(x2 - x1, z2 - z1);
    const segYaw = Math.atan2(-(z2 - z1), x2 - x1);
    const subSteps = Math.max(1, Math.ceil(segL / 5.5));
    for (let ss = 0; ss < subSteps; ss++) {
      const t0 = ss / subSteps;
      const t1 = (ss + 1) / subSteps;
      const sx = THREE.MathUtils.lerp(x1, x2, (t0 + t1) * 0.5);
      const sz = THREE.MathUtils.lerp(z1, z2, (t0 + t1) * 0.5);
      const topY = Math.max(hall.floorY + 0.15, sampleSlopeElevation(sx, sz) + 0.85);
      const botY = hall.floorY - 0.22;
      const h = topY - botY;
      if (h > 0.15) {
        const tw = new THREE.Mesh(
          new THREE.BoxGeometry(segL / subSteps + 0.45, h, 1.85),
          trenchMat
        );
        tw.position.set(sx, botY + h * 0.5, sz);
        tw.rotation.y = segYaw;
        g.add(tw);
      }
    }
  }

  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = new THREE.Vector3(...pts[i]);
    const p2 = new THREE.Vector3(...pts[i + 1]);
    const dx = p2.x - p1.x;
    const dz = p2.z - p1.z;
    const len = Math.hypot(dx, dz);
    const ux = dx / len;
    const uz = dz / len;
    const yaw = Math.atan2(-dz, dx);
    const mx = (p1.x + p2.x) * 0.5;
    const mz = (p1.z + p2.z) * 0.5;

    const holder = new THREE.Group();
    holder.position.set(mx, hall.floorY, mz);
    holder.rotation.y = yaw;

    const floor = new THREE.Mesh(new THREE.BoxGeometry(len + 0.45, 0.14, w), mats.carpet);
    floor.position.y = -0.07;
    floor.receiveShadow = true;
    holder.add(floor);

    // Subtle warm ceiling downlight scallops along the dark-charcoal corridor carpet (17.11.23 4.4s-37.4s!)
    const poolCount = Math.max(1, Math.floor(len / 4.2));
    const downlightMat = new THREE.MeshBasicMaterial({
      color: '#fef3c7',
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
    });
    for (let dp = 0; dp < poolCount; dp++) {
      const px = THREE.MathUtils.lerp(-len * 0.36, len * 0.36, (dp + 0.5) / poolCount);
      const spot = new THREE.Mesh(new THREE.CircleGeometry(0.62, 14), downlightMat);
      spot.rotation.x = -Math.PI / 2;
      spot.position.set(px, 0.008, 0);
      holder.add(spot);
    }

    // Compute exact doorway openings along the BACK (-Z / local +z = +w*0.5) wall so NO wall blocks any elevator room!
    const gaps = [];
    for (const core of elevatorCores) {
      const cx = core.doorX ?? core.x;
      const cz = core.doorZ ?? core.z;
      const vx = cx - mx;
      const vz = cz - mz;
      const lx = vx * ux + vz * uz;
      const lz = -vx * uz + vz * ux;
      const roomHalf = (core.id === 'haus-f' ? 4.6 : 3.2) * 0.5 + 0.04;
      if (lx + roomHalf > -len * 0.5 && lx - roomHalf < len * 0.5 && Math.abs(lz - w * 0.5) < 2.2) {
        gaps.push([
          Math.max(-len * 0.5, lx - roomHalf),
          Math.min(len * 0.5, lx + roomHalf),
        ]);
      }
    }
    gaps.sort((a, b) => a[0] - b[0]);

    const backSpans = [];
    let cur = -len * 0.5;
    for (const [g0, g1] of gaps) {
      if (g0 - cur > 0.25) backSpans.push([cur, g0]);
      cur = Math.max(cur, g1);
    }
    if (len * 0.5 - cur > 0.25) backSpans.push([cur, len * 0.5]);

    for (const [s0, s1] of backSpans) {
      const segW = s1 - s0;
      addWallWithCap(
        holder,
        segW + 0.06,
        1.78,
        0.16,
        (s0 + s1) * 0.5,
        0,
        w * 0.5 + 0.08,
        0,
        mats.tunnelWall,
        mats.cutCap
      );
    }

    // Front (+Z / local -z = -w*0.5) low dollhouse cutaway wall (open at Kids Playroom, 7 Lobby stairs & <- WELLNESS branch!)
    if (i !== 2 && i !== 3) {
      addWallWithCap(
        holder,
        len + 0.2,
        0.54,
        0.12,
        0,
        0,
        -w * 0.5 - 0.06,
        0,
        mats.tunnelWall,
        mats.cutCap
      );
    }

    // Deep-recessed glowing Alpine mountain panorama lightbox on the BACK (-Z) wall (17.11.23 8.8s, 13.2s, 19.8s, 33.0s!)
    if (lbSet.has(i) && backSpans.length > 0) {
      let best = backSpans[0];
      for (const sp of backSpans) {
        if (sp[1] - sp[0] > best[1] - best[0]) best = sp;
      }
      if (best[1] - best[0] >= 2.4) {
        const lbx = (best[0] + best[1]) * 0.5;
        const nicheFrame = new THREE.Mesh(
          new THREE.BoxGeometry(2.16, 1.02, 0.26),
          mats.whiteCabinet
        );
        nicheFrame.position.set(lbx, 1.08, w * 0.5 + 0.14);
        holder.add(nicheFrame);

        const lbMat = new THREE.MeshBasicMaterial({
          map: createMountainLightboxTexture(lbSeed++),
        });
        const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 0.88), lbMat);
        lb.position.set(lbx, 1.08, w * 0.5 - 0.005);
        // Face -Z local === +Z world (SOUTH, directly across the corridor toward the front camera!)
        lb.rotation.y = Math.PI;
        holder.add(lb);
      }
    }

    // Full-height dark-framed glass fire-door portal across the flat corridor (ZERO steps! 17.11.23 2.2s, 22.0s, 24.2s)
    if (fireSet.has(i)) {
      const portal = new THREE.Group();
      portal.position.set(-len * 0.34, 0, 0);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, w), mats.matteBlack);
      topBar.position.y = 1.74;
      portal.add(topBar);
      for (const sz of [-w * 0.46, w * 0.46]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.74, 0.10), mats.matteBlack);
        post.position.set(0, 0.87, sz);
        portal.add(post);

        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.66, 0.04), mats.clearGlass);
        leaf.position.set(0.44, 0.83, sz * 0.88);
        portal.add(leaf);
      }
      holder.add(portal);
    }

    // Closed West dead-end wall at Haus A with centered wooden "HAUS A" mountain plaque (17.11.23 44.0s, 46.2s!)
    if (i === pts.length - 2) {
      addWallWithCap(
        holder,
        0.18,
        1.78,
        w + 0.28,
        len * 0.5 + 0.08,
        0,
        0,
        0,
        mats.tunnelWall,
        mats.cutCap
      );
      const endPlaque = new THREE.Mesh(
        new THREE.PlaneGeometry(0.58, 0.28),
        new THREE.MeshBasicMaterial({
          map: createWoodenPlaqueTexture('', 'HAUS A'),
          transparent: true,
        })
      );
      endPlaque.position.set(len * 0.5 - 0.02, 1.32, 0);
      endPlaque.rotation.y = -Math.PI / 2;
      holder.add(endPlaque);
    }

    g.add(holder);
  }

  // Hanging carved wooden "<- WELLNESS" ceiling plaque + black metal flower console table + lanterns at Spa T-junction!
  // (Video 17.11.23 0.0s & 17.11.39 30.0s-34.0s!)
  const wellJunc = new THREE.Group();
  wellJunc.position.set(17.80, hall.floorY, -23.75);
  const hangPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.34),
    new THREE.MeshBasicMaterial({
      map: createWoodenPlaqueTexture('←', 'WELLNESS'),
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  hangPlaque.position.set(0.35, 1.92, 0.88);
  hangPlaque.rotation.y = Math.PI * 0.5;
  wellJunc.add(hangPlaque);

  const flowerConsole = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.78, 0.86), mats.matteBlack);
  flowerConsole.position.set(-0.92, 0.39, 1.65);
  wellJunc.add(flowerConsole);
  const flowerBouquet = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.20, 1),
    new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.75 })
  );
  flowerBouquet.position.set(-0.92, 0.92, 1.65);
  wellJunc.add(flowerBouquet);

  for (const lz of [0.65, 0.98]) {
    const lantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      mats.drumLampGlow
    );
    lantern.position.set(1.12, 0.18, lz);
    wellJunc.add(lantern);
  }

  // Framed B&W ski-jumper photo at top landing of 7 Lobby stairs (17.11.46 21.5s, 23.5s!)
  const jumperFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.05), mats.matteBlack);
  jumperFrame.position.set(1.80, 1.32, -1.04);
  wellJunc.add(jumperFrame);
  const jumperPic = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.56, 0.06), mats.whiteCabinet);
  jumperPic.position.set(1.80, 1.32, -1.035);
  wellJunc.add(jumperPic);

  g.add(wellJunc);

  return g;
}

/**
 * Builds all 8 Vertical Elevator Shafts (shaftsGroup) AND the Separate Enclosed Rear-Side Elevator Rooms
 * located on the BACK (-Z / mountain) side of the flat Level M Hallway (levelMRoomsGroup)!
 */
function buildElevatorShaftsAndSideRooms(elevatorCores, hallY, mats) {
  const shaftsGroup = new THREE.Group();
  shaftsGroup.name = 'VerticalElevatorShafts';
  const levelMRoomsGroup = new THREE.Group();
  levelMRoomsGroup.name = 'LevelMRearElevatorRooms';

  for (const core of elevatorCores) {
    const isHausF = core.id === 'haus-f';
    const isHausG = core.id === 'haus-g';
    const isHausA = core.id === 'haus-a';

    const botY = isHausF ? -6.0 : isHausG ? -3.0 : hallY;
    const shaftH = core.topY - botY;
    const shaftW = isHausF ? 3.5 : 2.10;
    const shaftD = 2.10;

    const shaftGrp = new THREE.Group();
    shaftGrp.position.set(core.x, botY + shaftH * 0.5, core.z);
    shaftGrp.rotation.y = core.yaw || 0;

    const geo = new THREE.BoxGeometry(shaftW, shaftH, shaftD);
    shaftGrp.add(new THREE.Mesh(geo, mats.shaftGlass));
    shaftGrp.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), mats.shaftEdge));

    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 2.22, 1.62),
      isHausA || isHausF ? mats.highlightGold : mats.steel
    );
    const cabY = isHausA ? shaftH * 0.5 - 2.1 : isHausF ? hallY + 1.1 - (botY + shaftH * 0.5) : 0;
    cab.position.y = cabY;
    shaftGrp.add(cab);
    shaftsGroup.add(shaftGrp);

    // Separate Enclosed Elevator Room on the BACK (-Z) side of the Level M Corridor!
    // Origin sits right at (core.doorX, hallY, core.doorZ) on the corridor's back wall (z_wing = -8.45m),
    // and extends North (-Z local, toward the back of the hotel) to the vertical shaft face (z_wing = -11.75m)!
    const doorX = core.doorX ?? core.x;
    const doorZ = core.doorZ ?? core.z + 3.30;
    const roomDepth = Math.max(2.8, Math.hypot(core.x - doorX, core.z - doorZ) - shaftD * 0.5);
    const roomWidth = isHausF ? 4.6 : 3.2;
    const roomYaw = core.yaw || 0;

    const roomGrp = new THREE.Group();
    roomGrp.position.set(doorX, hallY, doorZ);
    roomGrp.rotation.y = roomYaw;

    const rFloor = new THREE.Mesh(
      new THREE.BoxGeometry(roomWidth, 0.14, roomDepth + 0.25),
      mats.carpet
    );
    rFloor.position.set(0, -0.07, -roomDepth * 0.5);
    rFloor.receiveShadow = true;
    roomGrp.add(rFloor);

    // Side & back walls enclosing the rear-side elevator room
    for (const side of [-1, 1]) {
      addWallWithCap(
        roomGrp,
        0.15,
        1.78,
        roomDepth,
        side * (roomWidth * 0.5 - 0.075),
        0,
        -roomDepth * 0.5,
        0,
        mats.tunnelWall,
        mats.cutCap
      );
    }
    addWallWithCap(
      roomGrp,
      roomWidth,
      1.78,
      0.16,
      0,
      0,
      -roomDepth,
      0,
      mats.sichtbetonWall,
      mats.cutCap
    );

    // Corridor door wall on the BACK (-Z) side of the Level M Hallway + recessed reveal + dark frame!
    const jambW = (roomWidth - 1.12) * 0.5;
    for (const side of [-1, 1]) {
      addWallWithCap(
        roomGrp,
        jambW,
        1.78,
        0.22,
        side * (roomWidth * 0.5 - jambW * 0.5),
        0,
        0,
        0,
        mats.tunnelWall,
        mats.cutCap
      );
    }
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.78, 0.24), mats.matteBlack);
    doorFrame.position.set(0, 0.89, 0);
    roomGrp.add(doorFrame);

    // Light-oak door swinging North (-Z) INTO the separate rear-side elevator room (17.11.23 15.4s, 26.4s, 44.0s!)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.52, 0, -0.08);
    doorPivot.rotation.y = -0.78;
    const oakLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.70, 0.05), mats.lightTimber);
    oakLeaf.position.set(0.51, 0.85, 0);
    oakLeaf.castShadow = true;
    doorPivot.add(oakLeaf);
    roomGrp.add(doorPivot);

    // Carved wooden "M HAUS A..H" plaque + Red fire button + Green emergency release + Silver Salto RFID reader
    // mounted on the corridor face (+Z) right beside the recessed oak door (17.11.23 44.0s, 50.6s!)
    const houseUpper = (core.shortLabel || 'HAUS').toUpperCase();
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.28),
      new THREE.MeshBasicMaterial({
        map: createWoodenPlaqueTexture('M', houseUpper),
        transparent: true,
      })
    );
    plaque.position.set(0.96, 1.34, 0.13);
    roomGrp.add(plaque);

    const redAlarm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.035), mats.redBand);
    redAlarm.position.set(-0.74, 1.32, 0.13);
    roomGrp.add(redAlarm);
    const greenBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.10, 0.035),
      new THREE.MeshBasicMaterial({ color: '#16a34a' })
    );
    greenBtn.position.set(-0.74, 1.16, 0.13);
    roomGrp.add(greenBtn);
    const saltoReader = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.10, 0.03), mats.steel);
    saltoReader.position.set(-0.74, 1.00, 0.13);
    roomGrp.add(saltoReader);

    // Brushed stainless-steel elevator door(s) on the BACK (-Z) wall of the room facing South (+Z)!
    const doorXs = isHausF ? [-0.98, 0.98] : [0];
    for (const ex of doorXs) {
      const reveal = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.76, 0.14), mats.darkBasaltCap);
      reveal.position.set(ex, 0.88, -roomDepth + 0.09);
      roomGrp.add(reveal);
      const eDoor = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.72, 0.07), mats.steel);
      eDoor.position.set(ex, 0.86, -roomDepth + 0.14);
      roomGrp.add(eDoor);
      const eSeam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.72, 0.08), mats.matteBlack);
      eSeam.position.set(ex, 0.86, -roomDepth + 0.145);
      roomGrp.add(eSeam);
    }

    levelMRoomsGroup.add(roomGrp);
  }

  return { shaftsGroup, levelMRoomsGroup };
}

/**
 * Builds the photo-verified 850 m² La Senda Wellness, Spa & ATLETICA Fitness at y = +2.15 m
 * (completely co-planar/level with the flat Level M Hallway!), calibrated directly to:
 *  - 05_pano_wellness-1 (Indoor Dark-Vals-Stone 15m Pool, Central Stone Pier, Amber Cove-Lit Wall, Raised Sun-Deck)
 *  - 06_pano_spa & wellness_main_08 (90°C Finnish Sauna with Picture Window onto Planted V-Notch Birch Courtyard!)
 *  - wellness_main_05 (35°C Dark-Stone Cave Whirlpool Grotto with Glass-Fronted Fireplace!)
 *  - wellness_main_06 (SW Panoramic Window Ruheraum with Sheer-Curtained White Canopy Daybeds & Gold 'S' Wall!)
 *  - wellness_main_07 & fitness_06 (SE Panoramic Window ATLETICA Power Rack, Speedbikes & Valser-Stone Wall!)
 */
function buildAuthenticLaSendaSpa(spa, wc, mats) {
  const g = new THREE.Group();
  g.name = 'AuthenticLaSendaSpa850m2';
  const fy = spa.floorY; // +2.15 m

  const cx = wc?.centerX ?? spa.pavilionCenter[0];
  const cz = wc?.centerZ ?? spa.pavilionCenter[1];
  const r = spa.pavilionRadius || 15.15;
  const nStart = THREE.MathUtils.degToRad(wc?.notchStartDeg ?? 108);
  const nEnd = THREE.MathUtils.degToRad(wc?.notchEndDeg ?? 146);

  // --- 1. CIRCULAR PAVILION CREAM LIMESTONE WET-HALL FLOOR + HONEY-OAK RUHERAUM & FITNESS SECTORS ---
  const deckShape = new THREE.Shape();
  deckShape.moveTo(0, 0);
  deckShape.absarc(0, 0, r, nEnd, nStart + Math.PI * 2, false);
  deckShape.lineTo(0, 0);
  deckShape.closePath();

  const deckGeo = new THREE.ExtrudeGeometry(deckShape, {
    depth: 0.14,
    bevelEnabled: false,
    curveSegments: 44,
  });
  deckGeo.rotateX(-Math.PI / 2);
  const spaFloor = new THREE.Mesh(deckGeo, mats.spaStoneTile);
  spaFloor.position.set(cx, fy - 0.14, cz);
  spaFloor.receiveShadow = true;
  g.add(spaFloor);

  // NE Entrance, Reception, Changing & Massage neck floor
  const neckPoly = [
    [4.5, 4.0],
    [18.8, 8.8],
    [17.2, 17.5],
    [2.0, 12.0],
  ];
  const neckGeo = new THREE.ExtrudeGeometry(createXZShape(neckPoly), {
    depth: 0.14,
    bevelEnabled: false,
  });
  neckGeo.rotateX(-Math.PI / 2);
  const neckFloor = new THREE.Mesh(neckGeo, mats.spaStoneTile);
  neckFloor.position.y = fy - 0.14;
  neckFloor.receiveShadow = true;
  g.add(neckFloor);

  // SW Window Arc Honey-Oak Parquet Floor for Quiet Relaxation Room (Ruheraum: 192° .. 265°, r = 9.5 .. 15.05m)
  const ruheOakGeo = createSectorRingGeometry(
    9.5,
    r - 0.10,
    THREE.MathUtils.degToRad(192),
    THREE.MathUtils.degToRad(266),
    0.024,
    24
  );
  const ruheOakMesh = new THREE.Mesh(ruheOakGeo, mats.honeyOakFloor);
  ruheOakMesh.position.set(cx, fy, cz);
  ruheOakMesh.receiveShadow = true;
  g.add(ruheOakMesh);

  // SE Window Arc Honey-Oak Plank Floor for ATLETICA Fitness & Strength Room (268° .. 344°, r = 9.3 .. 15.05m)
  const gymOakGeo = createSectorRingGeometry(
    9.3,
    r - 0.10,
    THREE.MathUtils.degToRad(268),
    THREE.MathUtils.degToRad(344),
    0.024,
    24
  );
  const gymOakMesh = new THREE.Mesh(gymOakGeo, mats.honeyOakFloor);
  gymOakMesh.position.set(cx, fy, cz);
  gymOakMesh.receiveShadow = true;
  g.add(gymOakMesh);

  // --- 2. NW V-NOTCH PLANTED ALPINE BIRCH COURTYARD ("Freiluftterrasse", 06_pano_spa & wellness_main_08!) ---
  const notchShape = new THREE.Shape();
  notchShape.moveTo(0, 0);
  notchShape.absarc(0, 0, r - 0.35, nStart, nEnd, false);
  notchShape.lineTo(0, 0);
  notchShape.closePath();
  const notchGeo = new THREE.ExtrudeGeometry(notchShape, {
    depth: 0.12,
    bevelEnabled: false,
    curveSegments: 14,
  });
  notchGeo.rotateX(-Math.PI / 2);
  const pebbleBed = new THREE.Mesh(notchGeo, mats.pebbleGround);
  pebbleBed.position.set(cx, fy - 0.10, cz);
  pebbleBed.receiveShadow = true;
  g.add(pebbleBed);

  // 3 graceful potted multi-stem birch trees in round dark charcoal planters (seen through the Finnish Sauna window!)
  for (const [bx, bz, sc] of [
    [-3.8, 9.2, 1.0],
    [-6.0, 10.8, 1.12],
    [-8.2, 12.6, 0.96],
  ]) {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42 * sc, 0.30 * sc, 0.48, 14),
      mats.darkBasaltCap
    );
    pot.position.set(bx, fy + 0.24, bz);
    pot.castShadow = true;
    g.add(pot);

    for (const [tx, tz, rotZ] of [
      [-0.06, -0.04, 0.09],
      [0.07, 0.03, -0.08],
    ]) {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.038, 1.55 * sc, 6),
        mats.whiteCabinet
      );
      stem.position.set(bx + tx, fy + 0.46 + 0.72 * sc, bz + tz);
      stem.rotation.z = rotZ;
      g.add(stem);
    }

    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.56 * sc, 1),
      mats.birchFoliage
    );
    crown.position.set(bx, fy + 1.85 * sc, bz);
    crown.castShadow = true;
    g.add(crown);
  }

  // --- 3. INDOOR DARK-VALSER-STONE 15m SPORTS POOL, CENTRAL PIER, AMBER FEATURE WALL & RAISED SUN-DECK ---
  // (Exact match to 05_pano_wellness-1-Kopie.jpeg & subpages/fitness_04!)
  const poolGrp = new THREE.Group();
  poolGrp.position.set(0.6, fy, 19.6);
  poolGrp.rotation.y = THREE.MathUtils.degToRad(-8);

  const pLen = 13.4;
  const pWid = 4.2;
  const curbH = 0.48;
  const curbT = 0.44;

  // Raised 0.48m Dark Charcoal Valser-Quartzite Pool Basin Walls + Honed Dark Basalt Top Coping!
  const addPoolCurbSeg = (w, d, x, z) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, curbH, d), mats.darkValsStone);
    wall.position.set(x, curbH * 0.5, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    poolGrp.add(wall);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.04, 0.05, d + 0.04),
      mats.darkBasaltCap
    );
    cap.position.set(x, curbH + 0.025, z);
    poolGrp.add(cap);
  };
  addPoolCurbSeg(pLen + curbT * 2, curbT, 0, -pWid * 0.5 - curbT * 0.5);
  addPoolCurbSeg(pLen + curbT * 2, curbT, 0, pWid * 0.5 + curbT * 0.5);
  addPoolCurbSeg(curbT, pWid, -pLen * 0.5 - curbT * 0.5, 0);
  addPoolCurbSeg(curbT, pWid, pLen * 0.5 + curbT * 0.5, 0);

  // Dark Valser-stone pool floor basin + illuminated underwater entry steps at East end (05_pano_wellness-1 bottom-right!)
  const poolBottom = new THREE.Mesh(
    new THREE.PlaneGeometry(pLen, pWid),
    mats.darkValsStone
  );
  poolBottom.rotation.x = -Math.PI / 2;
  poolBottom.position.y = 0.03;
  poolGrp.add(poolBottom);

  for (let st = 0; st < 4; st++) {
    const stepH = 0.10 * (4 - st);
    const stepMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, stepH, 1.85),
      mats.darkValsStone
    );
    stepMesh.position.set(pLen * 0.5 - 0.25 - st * 0.44, stepH * 0.5, -pWid * 0.5 + 0.95);
    poolGrp.add(stepMesh);
  }

  // Twin brushed stainless-steel pool entry handrails (05_pano_wellness-1 foreground right!)
  for (const hz of [-pWid * 0.5 + 0.12, -pWid * 0.5 + 1.78]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.04, 0.04), mats.steel);
    rail.position.set(pLen * 0.5 - 0.72, curbH + 0.46, hz);
    rail.rotation.z = 0.22;
    poolGrp.add(rail);
    for (const px of [pLen * 0.5 - 0.05, pLen * 0.5 - 1.45]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 8), mats.steel);
      post.position.set(px, curbH + 0.24, hz);
      poolGrp.add(post);
    }
  }

  // Crystal-clear emerald-turquoise illuminated water + subtle violet underwater LED accent pads (05_pano_wellness-1!)
  const waterMesh = new THREE.Mesh(
    new THREE.BoxGeometry(pLen, 0.38, pWid),
    mats.spaWater
  );
  waterMesh.position.y = 0.22;
  poolGrp.add(waterMesh);

  const violetAccent = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, pWid - 0.4),
    mats.violetGlow
  );
  violetAccent.rotation.x = -Math.PI / 2;
  violetAccent.position.set(-pLen * 0.5 + 2.2, 0.415, 0);
  poolGrp.add(violetAccent);

  // Iconic Central Dark Valser-Stone Dividing Pier with Warm Wall Sconces (05_pano_wellness-1 center-left!)
  const centralPier = addWallWithCap(
    poolGrp,
    1.38,
    1.95,
    0.66,
    1.15,
    0,
    pWid * 0.5 + curbT * 0.5,
    0,
    mats.darkValsPier,
    mats.cutCap
  );
  centralPier.castShadow = true;
  for (const sx of [0.80, 1.50]) {
    const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.12), mats.amberGlow);
    sconce.position.set(sx, 1.45, pWid * 0.5 + curbT + 0.06);
    poolGrp.add(sconce);
  }

  // Full-Length Warm Amber Cove-Lit Stacked Valser-Stone Feature Wall on North side of Pool (05_pano_wellness-1 right!)
  addWallWithCap(
    poolGrp,
    pLen + 0.8,
    1.78,
    0.36,
    0,
    0,
    -pWid * 0.5 - curbT - 0.16,
    0,
    mats.amberFeatureStone,
    mats.cutCap
  );
  const amberCoveStrip = new THREE.Mesh(
    new THREE.BoxGeometry(pLen + 0.4, 0.07, 0.10),
    mats.fireEmissive
  );
  amberCoveStrip.position.set(0, 1.70, -pWid * 0.5 - curbT + 0.04);
  poolGrp.add(amberCoveStrip);

  // Elevated 0.62m Dark Valser-Stone Sun-Deck Platform at West end of Pool + Curved Twin-Loop Ladder + Planter (05_pano & fitness_04!)
  const sunDeck = new THREE.Mesh(
    new THREE.BoxGeometry(3.25, 0.62, pWid + curbT * 2),
    mats.darkValsStone
  );
  sunDeck.position.set(-pLen * 0.5 - curbT - 1.62, 0.31, 0);
  sunDeck.castShadow = true;
  sunDeck.receiveShadow = true;
  poolGrp.add(sunDeck);

  const sunDeckCap = new THREE.Mesh(
    new THREE.BoxGeometry(3.32, 0.04, pWid + curbT * 2 + 0.06),
    mats.darkBasaltCap
  );
  sunDeckCap.position.set(-pLen * 0.5 - curbT - 1.62, 0.64, 0);
  poolGrp.add(sunDeckCap);

  // Sconce-washed dark Valser-stone West pool end backdrop wall (05_pano_wellness-1 back-left & fitness_04 right!)
  addWallWithCap(
    poolGrp,
    3.25,
    1.80,
    0.28,
    -pLen * 0.5 - curbT - 1.62,
    0,
    -pWid * 0.5 - curbT - 0.14,
    0,
    mats.darkValsPier,
    mats.cutCap
  );
  for (const wsx of [-pLen * 0.5 - curbT - 0.85, -pLen * 0.5 - curbT - 2.35]) {
    const wSconce = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.10), mats.amberGlow);
    wSconce.position.set(wsx, 1.38, -pWid * 0.5 - curbT + 0.03);
    poolGrp.add(wSconce);
  }

  // Underwater turquoise-cyan LED basin spotlight glow pads along the pool walls (fitness_04!)
  const cyanSpotMat = new THREE.MeshBasicMaterial({
    color: '#22d3ee',
    transparent: true,
    opacity: 0.42,
  });
  for (const ux of [-4.2, -1.4, 1.4, 4.2]) {
    const spot = new THREE.Mesh(new THREE.CircleGeometry(0.75, 14), cyanSpotMat);
    spot.rotation.x = -Math.PI / 2;
    spot.position.set(ux, 0.415, -pWid * 0.36);
    poolGrp.add(spot);
  }

  // Curved twin-loop polished stainless-steel 4-rung pool ladder onto the elevated dark-stone sun-deck (05_pano_wellness-1 left!)
  const ladX = -pLen * 0.5 - curbT + 0.04;
  for (const lz of [1.18, 1.68]) {
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.92, 8), mats.steel);
    lPost.position.set(ladX + 0.08, 0.46, lz);
    poolGrp.add(lPost);
    const lLoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.022, 8, 14, Math.PI),
      mats.steel
    );
    lLoop.position.set(ladX - 0.08, 0.92, lz);
    poolGrp.add(lLoop);
  }
  for (let rIdx = 0; rIdx < 4; rIdx++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.50, 8), mats.steel);
    rung.rotation.x = Math.PI / 2;
    rung.position.set(ladX + 0.08, 0.16 + rIdx * 0.16, 1.43);
    poolGrp.add(rung);
  }

  // Pair of crisp white cushioned spa loungers + tall tapered dark-burgundy planter on sun-deck (05_pano_wellness-1 far left!)
  for (const dz of [-0.95, 0.35]) {
    const deckLounger = buildSpaLounger(mats.darkBasaltCap, mats.loungerCushion);
    deckLounger.position.set(-pLen * 0.5 - curbT - 1.68, 0.65, dz);
    deckLounger.rotation.y = Math.PI / 2;
    poolGrp.add(deckLounger);
  }
  const deckPlanter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.20, 0.72, 4),
    mats.terracottaPlanter
  );
  deckPlanter.position.set(-pLen * 0.5 - curbT - 2.65, 1.00, 1.85);
  deckPlanter.rotation.y = Math.PI / 4;
  poolGrp.add(deckPlanter);
  const deckGrass = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 7), mats.foliageGreen);
  deckGrass.position.set(-pLen * 0.5 - curbT - 2.65, 1.48, 1.85);
  poolGrp.add(deckGrass);

  // Translucent floor-to-ceiling sheer white curtains screening the SW pool walkway (fitness_04 left!)
  for (const scx of [-4.6, -2.0]) {
    const poolCurtain = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 1.84),
      mats.sheerCurtain
    );
    poolCurtain.position.set(scx, 0.92, pWid * 0.5 + curbT + 1.45);
    poolGrp.add(poolCurtain);
  }

  g.add(poolGrp);

  // --- 4. 35°C DARK-STONE FIREPLACE WHIRLPOOL GROTTO ("Sprudelgrotte", wellness_main_05!) ---
  const grotto = new THREE.Group();
  grotto.position.set(9.7, fy, 18.4);
  grotto.rotation.y = THREE.MathUtils.degToRad(-8);
  const gw = 3.9;
  const gd = 3.5;

  // 3-sided Dark Charcoal Valser-Quartzite Cave Walls (water fills wall-to-wall inside cave, wellness_main_05!)
  addWallWithCap(grotto, gw + 0.68, 1.86, 0.36, 0, 0, -gd * 0.5 - 0.18, 0, mats.darkValsPier, mats.cutCap);
  addWallWithCap(grotto, gw + 0.68, 1.86, 0.36, 0, 0, gd * 0.5 + 0.18, 0, mats.darkValsPier, mats.cutCap);
  addWallWithCap(grotto, 0.38, 1.86, gd + 0.72, gw * 0.5 + 0.18, 0, 0, 0, mats.darkValsPier, mats.cutCap);

  // Front dark-stone entry threshold curb + submerged dark-stone hydro-massage bench
  const frontThreshold = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, gd), mats.darkValsStone);
  frontThreshold.position.set(-gw * 0.5 + 0.18, 0.24, 0);
  grotto.add(frontThreshold);

  const subBench = new THREE.Mesh(new THREE.BoxGeometry(gw - 0.5, 0.28, 0.62), mats.darkValsStone);
  subBench.position.set(0.15, 0.14, -gd * 0.5 + 0.35);
  grotto.add(subBench);

  // Wall-to-wall glowing sapphire-cyan water + hydro-jet foam glow + warm orange firelight reflection on water!
  const grottoWater = new THREE.Mesh(
    new THREE.BoxGeometry(gw - 0.22, 0.46, gd - 0.04),
    mats.grottoWater
  );
  grottoWater.position.set(0.08, 0.24, 0);
  grotto.add(grottoWater);

  const bubbleRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 1.12, 24),
    new THREE.MeshBasicMaterial({
      color: '#e0f2fe',
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    })
  );
  bubbleRing.rotation.x = -Math.PI / 2;
  bubbleRing.position.set(0.1, 0.48, -0.15);
  grotto.add(bubbleRing);

  const fireWaterReflect = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 1.25),
    new THREE.MeshBasicMaterial({
      color: '#fb923c',
      transparent: true,
      opacity: 0.38,
    })
  );
  fireWaterReflect.rotation.x = -Math.PI / 2;
  fireWaterReflect.position.set(0.35, 0.482, gd * 0.5 - 0.68);
  grotto.add(fireWaterReflect);

  // Tall vertical/portrait glass-fronted wood-flame fireplace recessed into the right dark-stone wall (wellness_main_05!)
  const gFireBox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.02, 0.44), mats.matteBlack);
  gFireBox.position.set(0.35, 1.06, gd * 0.5 + 0.14);
  grotto.add(gFireBox);
  const gFlame = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.82, 0.48), mats.fireEmissive);
  gFlame.position.set(0.35, 1.04, gd * 0.5 + 0.14);
  grotto.add(gFlame);

  g.add(grotto);

  // --- 5. SW PANORAMIC WINDOW QUIET RELAXATION ROOM ("Ruheraum", wellness_main_06!) ---
  // Curved warm-taupe interior partition arc separating Ruheraum from Pool Hall + Brushed-Gold 'S' Logo!
  const ruheWallSteps = 8;
  for (let s = 0; s < ruheWallSteps; s++) {
    const a0 = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(198, 258, s / ruheWallSteps));
    const a1 = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(198, 258, (s + 1) / ruheWallSteps));
    const x1 = cx + Math.cos(a0) * 9.5;
    const z1 = cz - Math.sin(a0) * 9.5;
    const x2 = cx + Math.cos(a1) * 9.5;
    const z2 = cz - Math.sin(a1) * 9.5;
    const segL = Math.hypot(x2 - x1, z2 - z1);
    const yaw = Math.atan2(-(z2 - z1), x2 - x1);
    addWallWithCap(
      g,
      segL + 0.06,
      1.62,
      0.18,
      (x1 + x2) * 0.5,
      fy,
      (z1 + z2) * 0.5,
      yaw,
      mats.taupeWall,
      mats.cutCap
    );
  }

  // Glowing Brushed-Gold 'S' (La Senda) Emblem mounted on the curved Ruheraum back wall (wellness_main_06!)
  const sMidA = THREE.MathUtils.degToRad(228);
  const sWallGrp = new THREE.Group();
  sWallGrp.position.set(cx + Math.cos(sMidA) * 9.66, fy, cz - Math.sin(sMidA) * 9.66);
  sWallGrp.rotation.y = sMidA - Math.PI / 2;
  const sEmblemTop = new THREE.Mesh(
    new THREE.TorusGeometry(0.20, 0.048, 8, 16, Math.PI * 1.45),
    mats.highlightGold
  );
  sEmblemTop.position.set(0.02, 1.24, 0.04);
  sEmblemTop.rotation.z = 0.35;
  sWallGrp.add(sEmblemTop);
  const sEmblemBot = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.048, 8, 16, Math.PI * 1.45),
    mats.highlightGold
  );
  sEmblemBot.position.set(-0.02, 0.90, 0.04);
  sEmblemBot.rotation.z = Math.PI + 0.35;
  sWallGrp.add(sEmblemBot);
  g.add(sWallGrp);

  // 3 Signature Double Relaxation Beds on LED-Underlit Honey-Oak Platforms + 2 Walnut Open-Grid Bookcases Between Them (wellness_main_06!)
  for (const deg of [206, 228, 250]) {
    const a = THREE.MathUtils.degToRad(deg);
    const db = buildCanopyDoubleDaybed(mats);
    db.position.set(cx + Math.cos(a) * 12.1, fy + 0.024, cz - Math.sin(a) * 12.1);
    // Orient foot of daybed outward toward the panoramic SW mountain windows!
    db.rotation.y = a - Math.PI / 2;
    g.add(db);
  }
  for (const bDeg of [217, 239]) {
    const ba = THREE.MathUtils.degToRad(bDeg);
    const bookcase = buildRuheraumCubbyBookcase(mats);
    bookcase.position.set(cx + Math.cos(ba) * 10.15, fy + 0.024, cz - Math.sin(ba) * 10.15);
    bookcase.rotation.y = ba - Math.PI / 2;
    g.add(bookcase);
  }

  // 3 Ergonomic Sculpted Wooden Wave Loungers along the panoramic glass
  for (const deg of [195, 217, 261]) {
    const a = THREE.MathUtils.degToRad(deg);
    const wl = buildSpaLounger(mats.oakWood, mats.loungerCushion);
    wl.position.set(cx + Math.cos(a) * 13.5, fy + 0.024, cz - Math.sin(a) * 13.5);
    wl.rotation.y = a + Math.PI / 2;
    g.add(wl);
  }

  // --- 6. SE PANORAMIC WINDOW ATLETICA FITNESS & STRENGTH ROOM (wellness_main_07 & fitness_06!) ---
  // Curved Valser split-stone gym interior wall + oak Sprossenwand gymnastics wall bars
  const gymWallSteps = 6;
  for (let s = 0; s < gymWallSteps; s++) {
    const a0 = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(274, 330, s / gymWallSteps));
    const a1 = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(274, 330, (s + 1) / gymWallSteps));
    const x1 = cx + Math.cos(a0) * 9.3;
    const z1 = cz - Math.sin(a0) * 9.3;
    const x2 = cx + Math.cos(a1) * 9.3;
    const z2 = cz - Math.sin(a1) * 9.3;
    const segL = Math.hypot(x2 - x1, z2 - z1);
    const yaw = Math.atan2(-(z2 - z1), x2 - x1);
    addWallWithCap(
      g,
      segL + 0.06,
      1.65,
      0.24,
      (x1 + x2) * 0.5,
      fy,
      (z1 + z2) * 0.5,
      yaw,
      mats.valserStone,
      mats.cutCap
    );
  }

  // Wooden gymnastics wall bars (Sprossenwand) mounted on the curved Valser-stone fitness wall (wellness_main_07!)
  for (const deg of [284, 296]) {
    const a = THREE.MathUtils.degToRad(deg);
    const swGrp = new THREE.Group();
    swGrp.position.set(cx + Math.cos(a) * 9.48, fy + 0.02, cz - Math.sin(a) * 9.48);
    swGrp.rotation.y = a - Math.PI / 2;
    for (const sx of [-0.42, 0.42]) {
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.62, 0.10), mats.lightTimber);
      stile.position.set(sx, 0.81, 0.05);
      swGrp.add(stile);
    }
    for (let ry = 0.22; ry <= 1.55; ry += 0.19) {
      const rung = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 0.84, 8),
        mats.lightTimber
      );
      rung.rotation.z = Math.PI / 2;
      rung.position.set(0, ry, 0.06);
      swGrp.add(rung);
    }
    g.add(swGrp);
  }

  // Black ATLETICA 4-Post Power Squat Cage + Olympic Barbell & Weight Plates (fitness_06!)
  const squatRack = buildAtleticaPowerRack(mats);
  squatRack.position.set(cx + Math.cos(THREE.MathUtils.degToRad(278)) * 11.4, fy + 0.024, cz - Math.sin(THREE.MathUtils.degToRad(278)) * 11.4);
  squatRack.rotation.y = 0.22;
  g.add(squatRack);

  // Dual-Pulley Functional Cable Tower & Adjustable Dumbbell Bench
  const cableTower = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.92, 0.62), mats.matteBlack);
  cableTower.position.set(cx + Math.cos(THREE.MathUtils.degToRad(312)) * 10.6, fy + 0.98, cz - Math.sin(THREE.MathUtils.degToRad(312)) * 10.6);
  cableTower.rotation.y = 0.72;
  cableTower.castShadow = true;
  g.add(cableTower);

  const dbBench = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.44, 0.46), mats.matteBlack);
  dbBench.position.set(cx + Math.cos(THREE.MathUtils.degToRad(295)) * 11.6, fy + 0.24, cz - Math.sin(THREE.MathUtils.degToRad(295)) * 11.6);
  dbBench.rotation.y = 0.45;
  g.add(dbBench);

  // 2 Black Speedbike Spin Bikes + 2 Treadmills + Rowing Ergometer facing the curved SE panoramic windows!
  for (const deg of [282, 294]) {
    const a = THREE.MathUtils.degToRad(deg);
    const bike = buildSpeedbike(mats);
    bike.position.set(cx + Math.cos(a) * 13.4, fy + 0.024, cz - Math.sin(a) * 13.4);
    bike.rotation.y = a;
    g.add(bike);
  }
  for (const deg of [308, 322]) {
    const a = THREE.MathUtils.degToRad(deg);
    const tm = buildTreadmill(mats);
    tm.position.set(cx + Math.cos(a) * 13.3, fy + 0.024, cz - Math.sin(a) * 13.3);
    tm.rotation.y = a;
    g.add(tm);
  }

  // --- 7. SAUNA & STEAM LANDSCAPE + KNEIPP FOOT BASIN & EXPERIENCE SHOWERS (06_pano_spa & wellness_main_08!) ---
  // 90°C Finnish Sauna aligned alongside the NW V-Notch Courtyard with Picture Window onto Birch Trees!
  g.add(
    buildSaunaCabin(
      { pos: [-7.1, fy, 14.5], size: [4.1, 1.82, 3.3], yawDeg: 35 },
      mats.saunaCedar,
      mats.aspenBench,
      mats.fireEmissive,
      mats,
      { hasStove: true, hasCourtyardWindow: true }
    )
  );

  // 65°C Bio-Sauna
  g.add(
    buildSaunaCabin(
      { pos: [-2.8, fy, 12.8], size: [3.6, 1.82, 3.1], yawDeg: 12 },
      mats.oakWood,
      mats.aspenBench,
      mats.amberGlow,
      mats,
      { hasStove: true, hasCourtyardWindow: false }
    )
  );

  // 45°C Dark-Slate Aroma Steam Bath (Dampfbad)
  g.add(
    buildSaunaCabin(
      { pos: [1.2, fy, 11.8], size: [3.5, 1.82, 3.0], yawDeg: -5 },
      mats.steamSlate,
      mats.steamSlate,
      mats.shaftGlass,
      mats,
      { hasStove: false, hasCourtyardWindow: false }
    )
  );

  // Kneipp Foot-Massage Stone Water Basin + Tiled Experience Showers
  const kn = new THREE.Group();
  kn.position.set(3.2, fy, 15.0);
  const basinRim = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 1.45), mats.darkValsStone);
  basinRim.position.y = 0.14;
  kn.add(basinRim);
  const knWater = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.31, 1.12), mats.spaWater);
  knWater.position.y = 0.155;
  kn.add(knWater);
  const handrail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.045, 0.045), mats.steel);
  handrail.position.y = 0.88;
  kn.add(handrail);
  for (const px of [-1.1, 0, 1.1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.88, 8), mats.steel);
    post.position.set(px, 0.44, 0);
    kn.add(post);
  }
  g.add(kn);

  // --- 8. NE ENTRANCE: KIDS PLAYROOM, FOREST-MURAL CORRIDOR, GOLD 'S' CONSOLE, GLAZED ENTRY, ALTHOLZ NOOK & SPINE CORRIDOR ---
  if (spa.kidsPlayroomPos) {
    const [kx, , kz] = spa.kidsPlayroomPos;
    const kGrp = new THREE.Group();
    kGrp.position.set(kx, fy, kz);
    const kFloor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 4.6), mats.carpet);
    kFloor.position.y = -0.06;
    kGrp.add(kFloor);

    // Bright yellow South wall, chalkboard East wall, West partition & corridor double oak doors (17.11.39 8s-18s!)
    addWallWithCap(kGrp, 5.6, 1.72, 0.16, 0, 0, 2.24, 0, mats.kidsYellow, mats.cutCap);
    addWallWithCap(kGrp, 0.16, 1.72, 4.6, 2.74, 0, 0, 0, mats.chalkboard, mats.cutCap);
    addWallWithCap(kGrp, 0.16, 1.52, 4.6, -2.74, 0, 0, 0, mats.whiteCabinet, mats.cutCap);
    for (const side of [-1, 1]) {
      addWallWithCap(kGrp, 1.85, 1.72, 0.16, side * 1.88, 0, -2.24, 0, mats.tunnelWall, mats.cutCap);
      const kDoor = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.66, 0.05), mats.lightTimber);
      kDoor.position.set(side * 0.88, 0.83, -1.84);
      kDoor.rotation.y = side * 1.35;
      kGrp.add(kDoor);
    }

    // Numbered grey/white hopscotch rug along chalkboard wall (10.0s, 12.0s!)
    const hopRug = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 2.35),
      new THREE.MeshBasicMaterial({ map: createHopscotchRugTexture() })
    );
    hopRug.rotation.x = -Math.PI / 2;
    hopRug.position.set(1.85, 0.015, 0.45);
    kGrp.add(hopRug);

    // Cream canvas A-frame kids play teepee tent + white cubby shelves + 2 kids tables & wooden stools (14.0s, 16.0s!)
    const teepee = new THREE.Mesh(new THREE.ConeGeometry(0.66, 1.24, 4), mats.loungerCushion);
    teepee.position.set(0.35, 0.62, 1.35);
    teepee.rotation.y = Math.PI / 4;
    kGrp.add(teepee);

    const kCubby = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.36, 1.35), mats.whiteCabinet);
    kCubby.position.set(-2.42, 0.68, 1.10);
    kGrp.add(kCubby);

    for (const tz of [-0.55, 0.45]) {
      const kTable = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.46, 0.68), mats.whiteCabinet);
      kTable.position.set(-1.35, 0.23, tz);
      kGrp.add(kTable);
    }
    for (const [sxT, szT] of [
      [-0.62, -0.55],
      [-0.62, 0.45],
      [-1.35, -1.08],
    ]) {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 10), mats.oakWood);
      stool.position.set(sxT, 0.14, szT);
      kGrp.add(stool);
    }
    g.add(kGrp);
  }

  const pts = spa.muralCorridorPts || [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = new THREE.Vector3(...pts[i]);
    const p2 = new THREE.Vector3(...pts[i + 1]);
    const len = p1.distanceTo(p2);
    const yaw = Math.atan2(-(p2.z - p1.z), p2.x - p1.x);

    const segGrp = new THREE.Group();
    segGrp.position.copy(p1).add(p2).multiplyScalar(0.5);
    segGrp.rotation.y = yaw;

    const runner = new THREE.Mesh(new THREE.BoxGeometry(len + 0.5, 0.12, 2.25), mats.carpet);
    runner.position.y = -0.06;
    segGrp.add(runner);

    if (i >= 1) {
      addWallWithCap(
        segGrp,
        len + 0.2,
        1.78,
        0.14,
        0,
        0,
        -1.16,
        0,
        mats.forestMural,
        mats.cutCap
      );
      // Opposite white corridor wall with framed wooden Alpine art panels (17.11.39 40s-46s!)
      addWallWithCap(
        segGrp,
        len + 0.1,
        1.48,
        0.12,
        0,
        0,
        1.15,
        0,
        mats.whiteCabinet,
        mats.cutCap
      );
      const sconceCount = Math.max(2, Math.floor(len / 3.4));
      for (let sc = 0; sc < sconceCount; sc++) {
        const sx = THREE.MathUtils.lerp(
          -len * 0.36,
          len * 0.36,
          sc / Math.max(1, sconceCount - 1)
        );
        const sconce = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.04, 0.24, 8),
          mats.highlightGold
        );
        sconce.position.set(sx, 1.32, -1.04);
        segGrp.add(sconce);

        if (i === 2) {
          const woodArt = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.44, 0.05), mats.oakWood);
          woodArt.position.set(sx, 1.24, 1.07);
          segGrp.add(woodArt);
        }
      }
    }
    g.add(segGrp);
  }

  if (spa.sLogoConsolePos) {
    const [sx, , sz] = spa.sLogoConsolePos;
    const consoleGrp = new THREE.Group();
    consoleGrp.position.set(sx, fy, sz);
    consoleGrp.rotation.y = -0.10;

    addWallWithCap(consoleGrp, 2.4, 1.78, 0.16, 0, 0, 0.35, 0, mats.whiteCabinet, mats.cutCap);
    const driftTop = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.07, 0.45), mats.oakWood);
    driftTop.position.set(0, 0.80, 0.05);
    consoleGrp.add(driftTop);
    for (let b = -3; b <= 3; b++) {
      const rootBranch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.045, 0.80, 6),
        mats.oakWood
      );
      rootBranch.position.set(b * 0.14, 0.40, 0.05);
      rootBranch.rotation.z = b * 0.12;
      consoleGrp.add(rootBranch);
    }

    const sTop = new THREE.Mesh(
      new THREE.TorusGeometry(0.20, 0.05, 8, 16, Math.PI * 1.45),
      mats.highlightGold
    );
    sTop.position.set(0.02, 1.42, 0.25);
    sTop.rotation.z = 0.35;
    consoleGrp.add(sTop);
    const sBot = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.05, 8, 16, Math.PI * 1.45),
      mats.highlightGold
    );
    sBot.position.set(-0.02, 1.08, 0.25);
    sBot.rotation.z = Math.PI + 0.35;
    consoleGrp.add(sBot);

    g.add(consoleGrp);
  }

  // Dark-framed Glazed Spa Entrance Door with Salto RFID reader & info stand (v3_spa_and_fitness 53.5s-66.5s!)
  if (spa.spaEntryDoorPos) {
    const [dx, , dz] = spa.spaEntryDoorPos;
    const doorGrp = new THREE.Group();
    doorGrp.position.set(dx, fy, dz);
    doorGrp.rotation.y = -0.22;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.84, 1.65), mats.matteBlack);
    frame.position.y = 0.92;
    doorGrp.add(frame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.72, 1.45), mats.clearGlass);
    glass.position.y = 0.90;
    doorGrp.add(glass);
    const signStand = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.32), mats.steel);
    signStand.position.set(-0.42, 0.52, 0.65);
    doorGrp.add(signStand);
    g.add(doorGrp);
  }

  // Reclaimed horizontal Altholz Barnwood Spa Reception & Open Towel-Cubby Nook with Gold 'S' Logo (60.5s, 69.5s!)
  if (spa.receptionDeskPos) {
    const [rx, , rz] = spa.receptionDeskPos;
    const nook = new THREE.Group();
    nook.position.set(rx, fy, rz);
    nook.rotation.y = -0.22;
    addWallWithCap(nook, 2.5, 1.76, 0.18, 0, 0, -0.68, 0, mats.reclaimedWood, mats.cutCap);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.86, 0.62), mats.reclaimedWood);
    counter.position.set(0, 0.43, -0.18);
    counter.castShadow = true;
    nook.add(counter);
    const sLogo2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.042, 8, 14, Math.PI * 1.45),
      mats.highlightGold
    );
    sLogo2.position.set(-0.35, 1.32, -0.56);
    nook.add(sLogo2);
    g.add(nook);
  }

  // Cream-Limestone Spa Spine Corridor with recessed stainless/oak doors & waterfall art (72.0s!)
  if (spa.spineCorridorFrom && spa.spineCorridorTo) {
    const sp1 = new THREE.Vector3(...spa.spineCorridorFrom);
    const sp2 = new THREE.Vector3(...spa.spineCorridorTo);
    const sLen = sp1.distanceTo(sp2);
    const sYaw = Math.atan2(-(sp2.z - sp1.z), sp2.x - sp1.x);
    const spineGrp = new THREE.Group();
    spineGrp.position.copy(sp1).add(sp2).multiplyScalar(0.5);
    spineGrp.rotation.y = sYaw;

    addWallWithCap(spineGrp, sLen, 1.52, 0.15, 0, 0, -1.08, 0, mats.taupeWall, mats.cutCap);
    addWallWithCap(spineGrp, sLen * 0.72, 1.48, 0.15, -sLen * 0.10, 0, 1.08, 0, mats.taupeWall, mats.cutCap);
    for (const dx of [-1.8, 1.2]) {
      const recDoor = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.46, 0.18), mats.steel);
      recDoor.position.set(dx, 0.73, -1.08);
      spineGrp.add(recDoor);
      const canvasArt = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.56, 0.05), mats.whiteCabinet);
      canvasArt.position.set(dx + 1.15, 1.14, -0.98);
      spineGrp.add(canvasArt);
    }
    g.add(spineGrp);
  }

  if (spa.changingRoomsPos) {
    const [cxR, , czR] = spa.changingRoomsPos;
    for (let l = 0; l < 4; l++) {
      const lockerBank = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.62, 2.2), mats.oakWood);
      lockerBank.position.set(cxR + l * 1.05, fy + 0.81, czR);
      lockerBank.castShadow = true;
      g.add(lockerBank);
    }
  }

  if (spa.massageRoomsPos) {
    const [mx, , mz] = spa.massageRoomsPos;
    const mGrp = new THREE.Group();
    mGrp.position.set(mx, fy, mz);
    mGrp.rotation.y = -0.22;
    addWallWithCap(mGrp, 3.6, 1.45, 0.14, 0, 0, 0, 0, mats.taupeWall, mats.cutCap);
    for (const dz of [-1.45, 1.45]) {
      const bedBase = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.56, 0.72), mats.oakWood);
      bedBase.position.set(0, 0.28, dz);
      mGrp.add(bedBase);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.12, 0.78), mats.loungerCushion);
      pad.position.set(0, 0.62, dz);
      pad.castShadow = true;
      mGrp.add(pad);
      const towelRoll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.54, 10),
        mats.whiteCabinet
      );
      towelRoll.rotation.x = Math.PI / 2;
      towelRoll.position.set(0.68, 0.74, dz);
      mGrp.add(towelRoll);
    }
    g.add(mGrp);
  }

  return g;
}

/**
 * Builds the photo-accurate Ruheraum Double Relaxation Bed on an LED-underlit stepped honey-oak
 * timber platform, flanked by a dark-walnut open cubby bookcase and sheer ceiling-track curtains
 * (exact match to subpages/wellness_main_06!).
 */
function buildCanopyDoubleDaybed(mats) {
  const g = new THREE.Group();
  const w = 1.72;
  const d = 2.08;

  // Stepped horizontal-slatted warm honey-oak platform + glowing warm-amber LED under-cove strip!
  const underGlow = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, 0.045, d + 0.14),
    mats.amberGlow
  );
  underGlow.position.y = 0.025;
  g.add(underGlow);

  const oakPlatform = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.24, 0.24, d + 0.22),
    mats.oakWood
  );
  oakPlatform.position.y = 0.15;
  oakPlatform.castShadow = true;
  g.add(oakPlatform);

  // Thick crisp-white double relaxation mattresses + twin angled pillows
  for (const mx of [-0.41, 0.41]) {
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(0.79, 0.20, d - 0.08),
      mats.loungerCushion
    );
    mattress.position.set(mx, 0.37, 0);
    mattress.castShadow = true;
    g.add(mattress);

    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.36), mats.whiteCabinet);
    pillow.position.set(mx, 0.50, -d * 0.5 + 0.28);
    pillow.rotation.x = 0.26;
    g.add(pillow);
  }

  // Translucent sheer white ceiling-track divider curtains draping alongside the oak platform!
  for (const sx of [-1, 1]) {
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.66), mats.sheerCurtain);
    curtain.position.set(sx * (w * 0.5 + 0.14), 0.96, 0.26);
    curtain.rotation.y = Math.PI / 2;
    g.add(curtain);
  }

  return g;
}

function buildRuheraumCubbyBookcase(mats) {
  const bookcase = new THREE.Group();
  for (let sy = 0.05; sy <= 1.50; sy += 0.36) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.035, 0.34), mats.darkLeather);
    shelf.position.set(0, sy, 0);
    bookcase.add(shelf);
  }
  for (let sx = -0.48; sx <= 0.49; sx += 0.32) {
    const vert = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.48, 0.34), mats.darkLeather);
    vert.position.set(sx, 0.76, 0);
    bookcase.add(vert);
  }
  const shelfGlow = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.32, 0.16), mats.drumLampGlow);
  shelfGlow.position.set(0, 0.76, -0.04);
  bookcase.add(shelfGlow);
  return bookcase;
}

function buildAtleticaPowerRack(mats) {
  const g = new THREE.Group();
  const w = 1.26;
  const d = 1.22;
  const h = 1.98;

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const upright = new THREE.Mesh(new THREE.BoxGeometry(0.075, h, 0.075), mats.matteBlack);
      upright.position.set(sx * w * 0.5, h * 0.5, sz * d * 0.5);
      upright.castShadow = true;
      g.add(upright);
    }
    const topSide = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, d), mats.matteBlack);
    topSide.position.set(sx * w * 0.5, h - 0.04, 0);
    g.add(topSide);
    const botSide = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, d), mats.matteBlack);
    botSide.position.set(sx * w * 0.5, 0.04, 0);
    g.add(botSide);
  }
  const pullupBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, w, 8), mats.matteBlack);
  pullupBar.rotation.z = Math.PI / 2;
  pullupBar.position.set(0, h - 0.08, d * 0.5);
  g.add(pullupBar);

  // Chrome Olympic barbell + black bumper weight plates!
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.15, 8), mats.steel);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.18, d * 0.5 + 0.05);
  g.add(bar);
  for (const px of [-0.82, -0.75, 0.75, 0.82]) {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.045, 16),
      mats.matteBlack
    );
    plate.rotation.z = Math.PI / 2;
    plate.position.set(px, 1.18, d * 0.5 + 0.05);
    g.add(plate);
  }
  return g;
}

function buildSpeedbike(mats) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.52), mats.matteBlack);
  base.position.y = 0.03;
  g.add(base);
  const flywheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.06, 16),
    mats.matteBlack
  );
  flywheel.rotation.x = Math.PI / 2;
  flywheel.position.set(0.36, 0.30, 0);
  g.add(flywheel);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.10, 0.08), mats.matteBlack);
  frame.position.set(0, 0.45, 0);
  frame.rotation.z = 0.35;
  g.add(frame);
  const seatPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.52, 0.06), mats.matteBlack);
  seatPost.position.set(-0.28, 0.58, 0);
  g.add(seatPost);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.16), mats.matteBlack);
  saddle.position.set(-0.30, 0.86, 0);
  g.add(saddle);
  const barPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.06), mats.matteBlack);
  barPost.position.set(0.32, 0.68, 0);
  g.add(barPost);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.46), mats.matteBlack);
  handle.position.set(0.34, 1.04, 0);
  g.add(handle);
  return g;
}

function buildTreadmill(mats) {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.16, 0.80), mats.matteBlack);
  deck.position.set(0, 0.10, 0);
  deck.castShadow = true;
  g.add(deck);
  for (const sz of [-0.36, 0.36]) {
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.07), mats.matteBlack);
    mast.position.set(0.68, 0.65, sz);
    mast.rotation.z = 0.14;
    g.add(mast);
  }
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.78), mats.matteBlack);
  consoleBox.position.set(0.60, 1.22, 0);
  consoleBox.rotation.z = 0.35;
  g.add(consoleBox);
  return g;
}

function buildSaunaCabin(cfg, wallMat, benchMat, glowMat, mats, opts = {}) {
  const [sx, , sz] = cfg.pos;
  const [sw, sh, sd] = cfg.size;
  const sg = new THREE.Group();
  sg.position.set(sx, cfg.pos[1], sz);
  sg.rotation.y = THREE.MathUtils.degToRad(cfg.yawDeg || 0);

  // Back wall: if hasCourtyardWindow (90°C Finnish Sauna!), build window opening looking straight onto birch courtyard!
  if (opts.hasCourtyardWindow) {
    addWallWithCap(sg, sw, 0.48, 0.18, 0, 0, -sd * 0.5 + 0.09, 0, wallMat, null);
    for (const side of [-1, 1]) {
      addWallWithCap(
        sg,
        0.95,
        sh - 0.48,
        0.18,
        side * (sw * 0.5 - 0.475),
        0.48,
        -sd * 0.5 + 0.09,
        0,
        wallMat,
        mats.cutCap
      );
    }
    const winGlass = new THREE.Mesh(
      new THREE.BoxGeometry(sw - 1.90, sh - 0.52, 0.05),
      mats.clearGlass
    );
    winGlass.position.set(0, 0.48 + (sh - 0.52) * 0.5, -sd * 0.5 + 0.09);
    sg.add(winGlass);
  } else {
    addWallWithCap(sg, sw, sh, 0.18, 0, 0, -sd * 0.5 + 0.09, 0, wallMat, mats.cutCap);
  }

  for (const side of [-1, 1]) {
    addWallWithCap(
      sg,
      0.18,
      sh,
      sd,
      side * (sw * 0.5 - 0.09),
      0,
      0,
      0,
      wallMat,
      mats.cutCap
    );
  }

  // 3-tier light-aspen sauna benches along right/back wall (06_pano_spa!)
  for (const [by, bz, bd] of [
    [1.08, -sd * 0.5 + 0.48, 0.56],
    [0.72, -sd * 0.5 + 1.00, 0.54],
    [0.36, -sd * 0.5 + 1.48, 0.46],
  ]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(sw * 0.62, 0.10, bd), benchMat);
    bench.position.set(sw * 0.14, by, bz);
    bench.castShadow = true;
    sg.add(bench);
  }

  const glowStrip = new THREE.Mesh(new THREE.PlaneGeometry(sw * 0.60, 0.22), glowMat);
  glowStrip.position.set(sw * 0.14, 1.34, -sd * 0.5 + 0.20);
  sg.add(glowStrip);

  if (opts.hasStove) {
    // Slatted wood-guarded stone sauna stove (06_pano_spa left!)
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.86, 0.74), benchMat);
    guard.position.set(-sw * 0.28, 0.43, -sd * 0.16);
    sg.add(guard);
    const stoveCore = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.56), mats.darkValsStone);
    stoveCore.position.set(-sw * 0.28, 0.45, -sd * 0.16);
    sg.add(stoveCore);
    const coals = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), mats.fireEmissive);
    coals.position.set(-sw * 0.28, 0.90, -sd * 0.16);
    sg.add(coals);
  }

  const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(sw - 0.22, sh - 0.08), mats.clearGlass);
  glassFront.position.set(0, (sh - 0.08) * 0.5, sd * 0.5);
  sg.add(glassFront);

  return sg;
}

function buildSpaLounger(frameMat, cushionMat) {
  const lg = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 1.88), frameMat);
  base.position.y = 0.20;
  base.castShadow = true;
  lg.add(base);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.10, 1.32), cushionMat);
  mattress.position.set(0, 0.32, 0.24);
  lg.add(mattress);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.10, 0.62), cushionMat);
  backrest.position.set(0, 0.46, -0.62);
  backrest.rotation.x = 0.45;
  lg.add(backrest);

  return lg;
}

function buildWayfindingRoutes(routes) {
  const routesGroup = new THREE.Group();
  routesGroup.name = 'RenterWayfindingRoutes';
  const routeVisuals = new Map();
  const animatedBeacons = [];

  for (const route of routes) {
    const rGroup = new THREE.Group();
    rGroup.name = `route-${route.id}`;
    rGroup.visible = false;

    const pts = route.waypoints.map((p) => new THREE.Vector3(...p));
    const densePts = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const steps = Math.max(2, Math.ceil(a.distanceTo(b) / 2.4));
      for (let s = 0; s < steps; s++) {
        densePts.push(a.clone().lerp(b, s / steps));
      }
    }
    densePts.push(pts[pts.length - 1].clone());

    const curve = new THREE.CatmullRomCurve3(densePts, false, 'centripetal', 0.12);
    const tubeGeo = new THREE.TubeGeometry(
      curve,
      Math.max(72, densePts.length * 3),
      0.22,
      10,
      false
    );
    const tubeMat = new THREE.MeshStandardMaterial({
      color: route.color,
      emissive: route.color,
      emissiveIntensity: 0.68,
      roughness: 0.25,
    });
    rGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

    for (const [endPt, rad] of [
      [pts[0], 0.52],
      [pts[pts.length - 1], 0.62],
    ]) {
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(rad, 16, 16),
        new THREE.MeshBasicMaterial({ color: '#ffffff' })
      );
      marker.position.copy(endPt);
      rGroup.add(marker);

      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(rad * 1.5, 16, 16),
        new THREE.MeshBasicMaterial({
          color: route.color,
          transparent: true,
          opacity: 0.45,
        })
      );
      halo.position.copy(endPt);
      rGroup.add(halo);
    }

    const beaconGroup = new THREE.Group();
    const spheres = [];
    const pulseMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    for (let b = 0; b < 8; b++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), pulseMat);
      beaconGroup.add(sp);
      spheres.push(sp);
    }
    rGroup.add(beaconGroup);
    animatedBeacons.push({ routeId: route.id, group: beaconGroup, curve, spheres });

    routesGroup.add(rGroup);
    routeVisuals.set(route.id, rGroup);
  }

  return { routesGroup, routeVisuals, animatedBeacons };
}
