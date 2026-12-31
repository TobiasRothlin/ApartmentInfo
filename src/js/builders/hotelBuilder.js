import * as THREE from 'three';
import {
  createTimberFacadeTexture,
  createBalconySlatTexture,
  createStoneMasonryTexture,
  createStoneMasonryBumpTexture,
  createConcreteTexture,
  createConcreteBumpTexture,
  createNaturalOakTexture,
  createRibbedMatTexture,
  createPeaksPlaceSignTexture,
  createCortenSignTexture,
  createSedumRoofTexture,
  createMailboxPanelTexture,
  createThePeaksBannerTexture,
  createCobbleTexture,
  createCobbleBumpTexture,
  createGarageSignStripTexture,
} from '../utils/textures.js';
import { sampleSlopeElevation } from './terrainBuilder.js';

function addEdgeLines(mesh, color, opacity = 0.14) {
  if (opacity <= 0) return;
  const edges = new THREE.EdgesGeometry(mesh.geometry, 28);
  const lineMat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  mesh.add(new THREE.LineSegments(edges, lineMat));
}

function createPlanExtrusion(pointsXZ, height) {
  const shape = new THREE.Shape();
  pointsXZ.forEach(([x, z], idx) => {
    if (idx === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/**
 * Builds the Swisstopo-calibrated 8-House Peaks Place Hotel (Haus A through Haus H),
 * recessed East Attika penthouse roof terraces, rooftop core skylights, lower Valser-stone podium
 * (with 3D Natural-Oak Windfang entrance, sheltered ZG Mailbox Alcove under Haus G Bay 0,
 * recessed stone windows, and true 3D descending Tiefgarage ramp), plus Apartment A4.1 anchor.
 */
export function buildHotel(hotelData, palette) {
  const root = new THREE.Group();
  root.name = 'PeaksPlaceHotel';

  const d = hotelData.buildingDefaults;
  const targetCfg = hotelData.highlightedApartment;

  const plasterTex = createTimberFacadeTexture(palette.timberFacade);
  const blushAlcoveTex = createTimberFacadeTexture('#cca694');
  const meshRailTex = createBalconySlatTexture(palette.timberBalconySlat, '#7c6546');
  const stoneTex = createStoneMasonryTexture(palette.stoneWall, 0.25, 0.46);
  const stoneBumpTex = createStoneMasonryBumpTexture(0.25, 0.46);
  const stoneBoxTex = createStoneMasonryTexture(palette.stoneWall, 1.5, 0.78);
  const stoneBoxBumpTex = createStoneMasonryBumpTexture(1.5, 0.78);
  const concreteTex = createConcreteTexture(palette.concreteFinWall, 1.0, 1.0);
  const concreteBumpTex = createConcreteBumpTexture(1.0, 1.0);
  const portalConcreteTex = createConcreteTexture('#cac8c1', 0.42, 0.42);
  const portalConcreteBump = createConcreteBumpTexture(0.42, 0.42);
  const concreteWorldTex = createConcreteTexture(
    palette.balconySlabConcrete || palette.concreteFinWall,
    0.24,
    0.24
  );
  const naturalOakTex = createNaturalOakTexture(palette.oakWindowFrame, 1.2, 1.2);
  const cobbleTex = createCobbleTexture(0.72, 0.72);
  const cobbleBump = createCobbleBumpTexture(0.72, 0.72);
  const ribbedMatTex = createRibbedMatTexture();
  const sedumTex = createSedumRoofTexture(palette.greenRoof);
  sedumTex.repeat.set(0.028, 0.028);

  const materials = {
    concreteFin: new THREE.MeshStandardMaterial({
      map: concreteTex,
      bumpMap: concreteBumpTex,
      bumpScale: 0.014,
      roughness: 0.83,
      metalness: 0.04,
    }),
    portalConcrete: new THREE.MeshStandardMaterial({
      map: portalConcreteTex,
      bumpMap: portalConcreteBump,
      bumpScale: 0.018,
      roughness: 0.80,
      metalness: 0.04,
    }),
    facadePlaster: new THREE.MeshStandardMaterial({
      map: plasterTex,
      roughness: 0.88,
      metalness: 0.02,
    }),
    alcoveBlushPlaster: new THREE.MeshStandardMaterial({
      map: blushAlcoveTex,
      roughness: 0.86,
      metalness: 0.02,
    }),
    naturalOak: new THREE.MeshStandardMaterial({
      map: naturalOakTex,
      roughness: 0.60,
      metalness: 0.04,
    }),
    oakFrame: new THREE.MeshStandardMaterial({
      map: naturalOakTex,
      roughness: 0.64,
    }),
    darkTrim: new THREE.MeshStandardMaterial({
      color: palette.darkMetalTrim,
      roughness: 0.46,
      metalness: 0.42,
    }),
    silverMetal: new THREE.MeshStandardMaterial({
      color: palette.balconyHandrailSilver || '#d0d4d8',
      roughness: 0.28,
      metalness: 0.82,
    }),
    balconySlab: new THREE.MeshStandardMaterial({
      map: concreteWorldTex,
      roughness: 0.84,
      metalness: 0.04,
    }),
    penthouseDeck: new THREE.MeshStandardMaterial({
      color: palette.penthouseDeck || '#8c8d8a',
      roughness: 0.82,
    }),
    roof: new THREE.MeshStandardMaterial({
      color: palette.sedumRoof,
      roughness: 0.92,
    }),
    roofCoping: new THREE.MeshStandardMaterial({
      color: '#d2d5d8',
      roughness: 0.52,
      metalness: 0.30,
    }),
    skylightGlass: new THREE.MeshPhysicalMaterial({
      color: '#e2f1fb',
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.86,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: palette.glassTint,
      roughness: 0.09,
      metalness: 0.16,
      reflectivity: 0.92,
      transparent: true,
      opacity: 0.76,
    }),
    clearDoorGlass: new THREE.MeshPhysicalMaterial({
      color: '#a9cad8',
      roughness: 0.08,
      metalness: 0.12,
      reflectivity: 0.9,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    }),
    canopyGlass: new THREE.MeshPhysicalMaterial({
      color: palette.canopyGlassTint || '#8cb8be',
      roughness: 0.08,
      metalness: 0.12,
      reflectivity: 0.92,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
    }),
    frostedGlass: new THREE.MeshPhysicalMaterial({
      color: palette.frostedGlassTint || '#c8d6d8',
      roughness: 0.34,
      metalness: 0.08,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    }),
    warmGlow: new THREE.MeshStandardMaterial({
      color: '#2e251c',
      emissive: palette.glassWarmInterior,
      emissiveIntensity: 0.36,
      roughness: 0.9,
    }),
    balconyMesh: new THREE.MeshStandardMaterial({
      map: meshRailTex,
      transparent: true,
      alphaTest: 0.22,
      side: THREE.DoubleSide,
      roughness: 0.60,
      metalness: 0.38,
    }),
    stone: new THREE.MeshStandardMaterial({
      map: stoneTex,
      bumpMap: stoneBumpTex,
      bumpScale: 0.036,
      roughness: 0.87,
      metalness: 0.03,
    }),
    stoneBox: new THREE.MeshStandardMaterial({
      map: stoneBoxTex,
      bumpMap: stoneBoxBumpTex,
      bumpScale: 0.032,
      roughness: 0.88,
      metalness: 0.03,
    }),
    cobble: new THREE.MeshStandardMaterial({
      map: cobbleTex,
      bumpMap: cobbleBump,
      bumpScale: 0.024,
      roughness: 0.88,
      side: THREE.DoubleSide,
    }),
    ribbedMat: new THREE.MeshStandardMaterial({
      map: ribbedMatTex,
      roughness: 0.94,
    }),
    greenRoof: new THREE.MeshStandardMaterial({
      map: sedumTex,
      roughness: 0.94,
    }),
    highlightFill: new THREE.MeshStandardMaterial({
      color: palette.highlightRed,
      emissive: palette.highlightEmissive,
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    highlightRoof: new THREE.MeshStandardMaterial({
      color: palette.highlightRedRoof,
      emissive: palette.highlightEmissive,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.88,
      roughness: 0.55,
    }),
  };

  // Only residential wing massing shells fade during Inside Hotel (Cutaway) mode;
  // Podium roofs/walls swap cleanly to crisp Dollhouse Cutaway Perimeter Walls!
  const xrayShellMaterials = [
    { mat: materials.facadePlaster, xrayOpacity: 0.06 },
    { mat: materials.concreteFin, xrayOpacity: 0.06 },
    { mat: materials.balconySlab, xrayOpacity: 0.06 },
    { mat: materials.penthouseDeck, xrayOpacity: 0.06 },
    { mat: materials.roof, xrayOpacity: 0.05 },
    { mat: materials.roofCoping, xrayOpacity: 0.06 },
    { mat: materials.stoneBox, xrayOpacity: 0.06 },
  ];

  let apartmentAnchor = null;
  const apartmentRoofGroup = new THREE.Group();
  apartmentRoofGroup.name = 'ApartmentA41Roof';
  const apartmentHighlightGroup = new THREE.Group();
  apartmentHighlightGroup.name = 'ApartmentA41Highlight';
  const clickTargets = [];
  const contextGroups = [];
  const footprintRects = [];
  const houseMarkers = [];
  const elevatorCores = [];

  let prevWingInfo = null;

  for (let wIdx = 0; wIdx < hotelData.wings.length; wIdx++) {
    const wing = hotelData.wings[wIdx];
    const wingGroup = new THREE.Group();
    wingGroup.name = wing.id;

    const yaw = THREE.MathUtils.degToRad(wing.yawDeg || 0);
    const D = d.buildingDepth;
    let originPos;

    if (wing.attachToPrevious && prevWingInfo) {
      const deltaYaw = yaw - prevWingInfo.yaw;
      if (deltaYaw <= 0) {
        originPos = prevWingInfo.eastWallFront.clone();
      } else {
        const backOffsetInNext = new THREE.Vector3(0, 0, -D).applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          yaw
        );
        originPos = prevWingInfo.eastBack.clone().sub(backOffsetInNext);
      }
      originPos.y = prevWingInfo.originY + (wing.elevationStep || 0);
    } else {
      const [ox, oy, oz] = wing.origin;
      originPos = new THREE.Vector3(ox, oy, oz);
    }

    wingGroup.position.copy(originPos);
    wingGroup.rotation.y = yaw;
    root.add(wingGroup);
    wingGroup.updateMatrixWorld(true);

    if (wing.attachToPrevious && prevWingInfo) {
      const nextWestWallFront = new THREE.Vector3(0, 0, 0).applyMatrix4(wingGroup.matrixWorld);
      const nextWestBack = new THREE.Vector3(0, 0, -D).applyMatrix4(wingGroup.matrixWorld);
      const firstBay = wing.bays[0];
      const nextWestBalcony = new THREE.Vector3(0, 0, firstBay.balconyLeft).applyMatrix4(
        wingGroup.matrixWorld
      );

      const prevLastBay = prevWingInfo.lastBay;
      const connector = buildWingConnector({
        prevEastWallFront: prevWingInfo.eastWallFront,
        prevEastBack: prevWingInfo.eastBack,
        prevEastBalcony: prevWingInfo.eastBalcony,
        nextWestWallFront,
        nextWestBack,
        nextWestBalcony,
        floors: Math.min(prevWingInfo.floors, wing.floors),
        skipGroundBalcony: Boolean(prevLastBay?.noGroundBalcony || firstBay?.noGroundBalcony),
        baseY: Math.min(prevWingInfo.originY, originPos.y),
        prevTopY: prevWingInfo.originY + prevWingInfo.floors * d.floorHeight,
        nextTopY: originPos.y + wing.floors * d.floorHeight,
        floorHeight: d.floorHeight,
        slabThickness: d.slabThickness,
        railingHeight: d.railingHeight,
        roofParapetHeight: d.roofParapetHeight,
        materials,
        palette,
        edgeOpacity: d.edgeLineOpacity,
      });
      root.add(connector);
      contextGroups.push(connector);
    }

    let cursorX = 0;
    const totalWingWidth = wing.bays.reduce((sum, b) => sum + b.width, 0);

    // Rooftop white square stairwell/elevator core skylight dome (offset cleanly on Haus A permanent roof!)
    const [coreLocalX, coreLocalZ] = wing.coreOffset || [totalWingWidth * 0.45, -D + 2.0];
    const [skyLocalX, skyLocalZ] = wing.skylightOffset || [coreLocalX, -D + 3.2];
    const roofTopLocalY = wing.floors * d.floorHeight + d.roofParapetHeight;
    const skylightGroup = new THREE.Group();
    skylightGroup.position.set(skyLocalX, roofTopLocalY, skyLocalZ);
    const skyCurb = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.34, 1.75),
      materials.roofCoping
    );
    skyCurb.position.y = 0.14;
    skyCurb.castShadow = true;
    skylightGroup.add(skyCurb);
    const skyDome = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.12, 1.48),
      materials.skylightGlass
    );
    skyDome.position.y = 0.34;
    skylightGroup.add(skyDome);
    wingGroup.add(skylightGroup);
    contextGroups.push(skylightGroup);

    if (wing.hasFlueChimney) {
      const flue = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.20, 3.6, 12),
        materials.silverMetal
      );
      flue.position.set(totalWingWidth - 1.4, roofTopLocalY + 1.8, -D * 0.35);
      flue.castShadow = true;
      wingGroup.add(flue);
      contextGroups.push(flue);
    }

    const badgeFrac = wing.id === 'haus-a' ? 0.72 : 0.48;
    const houseBadgeWorld = new THREE.Vector3(
      totalWingWidth * badgeFrac,
      roofTopLocalY + 1.4,
      -D * 0.42
    ).applyMatrix4(wingGroup.matrixWorld);
    houseMarkers.push({
      id: wing.id,
      shortLabel: wing.shortLabel,
      address: wing.address,
      attikaOg: wing.attikaOg,
      name: wing.name,
      worldPos: houseBadgeWorld,
    });

    const shaftLocalZ = -12.80;
    const hallLocalZ = -7.35;
    const doorLocalZ = -8.45;
    const coreWorld = new THREE.Vector3(coreLocalX, 0, shaftLocalZ).applyMatrix4(
      wingGroup.matrixWorld
    );
    const hallWorld = new THREE.Vector3(coreLocalX, 0, hallLocalZ).applyMatrix4(
      wingGroup.matrixWorld
    );
    const doorWorld = new THREE.Vector3(coreLocalX, 0, doorLocalZ).applyMatrix4(
      wingGroup.matrixWorld
    );
    elevatorCores.push({
      id: wing.id,
      shortLabel: wing.shortLabel,
      x: coreWorld.x,
      z: coreWorld.z,
      hallX: hallWorld.x,
      hallZ: hallWorld.z,
      doorX: doorWorld.x,
      doorZ: doorWorld.z,
      yaw,
      baseY: originPos.y,
      topY: originPos.y + wing.floors * d.floorHeight + 0.2,
    });

    for (let bIdx = 0; bIdx < wing.bays.length; bIdx++) {
      const bay = wing.bays[bIdx];
      const w = bay.width;
      const zFrontLeft = bay.balconyLeft ?? d.balconyDepth;
      const zFrontRight = bay.balconyRight ?? d.balconyDepth;
      const zWallFront = 0.0;
      const zBack = -D;

      const isTargetBay = wing.id === targetCfg.wingId && bIdx === targetCfg.bayIndex;

      const bayWorldCenter = new THREE.Vector3(cursorX + w * 0.5, 0, -D * 0.45).applyMatrix4(
        wingGroup.matrixWorld
      );
      footprintRects.push({
        cx: bayWorldCenter.x,
        cz: bayWorldCenter.z,
        radius: Math.hypot(w * 0.5, D * 0.55) + 4.0,
      });

      const terrainY = sampleSlopeElevation(bayWorldCenter.x, bayWorldCenter.z);
      const plinthDrop = Math.max(1.8, originPos.y - terrainY + 2.0);

      // Keep plinth recessed slightly under the ZG Mailbox Alcove so cobblestone & doormat sit flush at y = 0.06m
      const plinthZOffset = bay.isMailboxAlcoveBay ? -0.30 : 0.0;
      const plinthGeo = new THREE.BoxGeometry(w, plinthDrop, D + plinthZOffset);
      const plinthMesh = new THREE.Mesh(plinthGeo, materials.stoneBox);
      plinthMesh.position.set(
        cursorX + w * 0.5,
        -plinthDrop * 0.5,
        -(D - plinthZOffset) * 0.5
      );
      plinthMesh.castShadow = true;
      plinthMesh.receiveShadow = true;
      addEdgeLines(plinthMesh, palette.schematicEdgeLine, d.edgeLineOpacity * 0.5);
      wingGroup.add(plinthMesh);
      contextGroups.push(plinthMesh);

      for (let fIdx = 0; fIdx < wing.floors; fIdx++) {
        const floorY = fIdx * d.floorHeight;
        const isTargetSlot = isTargetBay && fIdx === targetCfg.floorIndex;

        if (isTargetSlot) {
          // Anchor at x = 0, z = zFrontLeft (= 3.00 m -> North wall at 3.00 - 16.992 = -13.992 m === -D!)
          apartmentAnchor = new THREE.Group();
          apartmentAnchor.name = 'ApartmentA41Anchor';
          apartmentAnchor.position.set(cursorX, floorY, zFrontLeft);
          wingGroup.add(apartmentAnchor);

          // Removable roof flush at y = floorY + d.floorHeight - 0.02 + matching balcony overhang eave!
          const a41RoofPoly = [
            [0.0, zWallFront + 0.12],
            [4.693, zWallFront + 0.12],
            [4.693, zFrontLeft - 9.411],
            [6.632, zFrontLeft - 9.411],
            [6.632, zFrontLeft - 11.605],
            [9.48, zFrontLeft - 11.605],
            [9.48, zBack],
            [0.0, zBack],
          ];
          const roofGeo = createPlanExtrusion(a41RoofPoly, d.roofParapetHeight);
          const roofMesh = new THREE.Mesh(roofGeo, materials.highlightRoof);
          roofMesh.position.set(cursorX, floorY + d.floorHeight - 0.02, 0);
          roofMesh.castShadow = true;
          addEdgeLines(roofMesh, '#9f1239', 0.65);
          apartmentRoofGroup.add(roofMesh);

          // Matching front balcony roof overhang eave over A4.1's balcony in Hotel View!
          const a41EavePoly = [
            [0.0, zFrontLeft + 0.15],
            [w, zFrontRight + 0.15],
            [w, zWallFront],
            [0.0, zWallFront],
          ];
          const a41EaveMesh = new THREE.Mesh(
            createPlanExtrusion(a41EavePoly, 0.22),
            materials.roofCoping
          );
          a41EaveMesh.position.set(cursorX, floorY + d.floorHeight + 0.04, 0);
          a41EaveMesh.castShadow = true;
          apartmentRoofGroup.add(a41EaveMesh);
          wingGroup.add(apartmentRoofGroup);

          const hlShape = [
            [0.0, zFrontLeft + 0.08],
            [4.663, zFrontRight + 0.08],
            [4.693, zFrontLeft - 9.411],
            [6.632, zFrontLeft - 9.411],
            [6.632, zFrontLeft - 11.605],
            [7.212, zFrontLeft - 11.605],
            [7.212, zBack - 0.01],
            [0.0, zBack - 0.01],
          ];
          const hlGeo = createPlanExtrusion(hlShape, d.floorHeight + 0.25);
          const hlMesh = new THREE.Mesh(hlGeo, materials.highlightFill);
          hlMesh.position.set(cursorX, floorY - 0.02, 0);
          addEdgeLines(hlMesh, '#ff2d55', 0.92);
          apartmentHighlightGroup.add(hlMesh);

          const hitGeo = createPlanExtrusion(hlShape, d.floorHeight + 0.5);
          const hitMesh = new THREE.Mesh(
            hitGeo,
            new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
          );
          hitMesh.position.set(cursorX, floorY, 0);
          hitMesh.userData = { isApartmentTarget: true };
          apartmentHighlightGroup.add(hitMesh);
          clickTargets.push(hitMesh);

          wingGroup.add(apartmentHighlightGroup);
          continue;
        }

        // Haus A, Bay 1 on Floor 4 interlocks around A4.1's L-shaped East wall + "4 HAUS A" landing flush at zBack!
        if (bay.interlockTarget && fIdx === targetCfg.floorIndex) {
          const neighborGroup = buildInterlockingNeighborBay({
            cursorX,
            floorY,
            width: w,
            zFrontLeft,
            zFrontRight,
            zWallFront,
            zBack,
            a41FrontZ: 3.00,
            d,
            materials,
            palette,
          });
          wingGroup.add(neighborGroup);
          contextGroups.push(neighborGroup);
          continue;
        }

        // Haus G, Bay 0 on Ground Floor (fIdx === 0): Sheltered ZG Entrance Alcove & Sliding Glass Door!
        if (bay.isMailboxAlcoveBay && fIdx === 0) {
          const alcoveBay = buildGroundMailboxAlcoveBay({
            cursorX,
            floorY,
            width: w,
            D,
            zFrontRight,
            d,
            materials,
            palette,
          });
          alcoveBay.userData.keepInCutaway = true;
          alcoveBay.userData.isSurfaceProp = true;
          wingGroup.add(alcoveBay);
          contextGroups.push(alcoveBay);
          continue;
        }

        const bayGroup = new THREE.Group();
        bayGroup.position.set(cursorX, floorY, 0);

        const isTopFloor = fIdx === wing.floors - 1;
        const terraceFrac = isTopFloor && bay.penthouseTerraceFrac ? bay.penthouseTerraceFrac : 0;
        const bodyW = terraceFrac > 0 ? w * (1 - terraceFrac) : w - 0.02;

        const bodyH = d.floorHeight - d.slabThickness;
        const bodyGeo = new THREE.BoxGeometry(bodyW, bodyH, D);
        const bodyMesh = new THREE.Mesh(bodyGeo, materials.facadePlaster);
        bodyMesh.position.set(bodyW * 0.5, d.slabThickness + bodyH * 0.5, zWallFront - D * 0.5);
        bodyMesh.castShadow = true;
        bodyMesh.receiveShadow = true;
        addEdgeLines(bodyMesh, palette.schematicEdgeLine, d.edgeLineOpacity * 0.65);
        bayGroup.add(bodyMesh);

        if (terraceFrac > 0) {
          const terrW = w - bodyW;
          const deck = new THREE.Mesh(
            new THREE.BoxGeometry(terrW - 0.04, 0.06, D - 0.2),
            materials.penthouseDeck
          );
          deck.position.set(bodyW + terrW * 0.5, d.slabThickness + 0.03, zWallFront - D * 0.5);
          deck.receiveShadow = true;
          bayGroup.add(deck);

          const eastRail = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 1.05, D - 0.15),
            materials.frostedGlass
          );
          eastRail.position.set(w - 0.06, d.slabThickness + 0.55, zWallFront - D * 0.5);
          bayGroup.add(eastRail);

          const backRail = new THREE.Mesh(
            new THREE.BoxGeometry(terrW, 1.05, 0.05),
            materials.frostedGlass
          );
          backRail.position.set(bodyW + terrW * 0.5, d.slabThickness + 0.55, zBack + 0.08);
          bayGroup.add(backRail);

          const terrGlass = new THREE.Mesh(
            new THREE.PlaneGeometry(2.4, bodyH - 0.35),
            materials.glass
          );
          terrGlass.position.set(bodyW + 0.02, d.slabThickness + (bodyH - 0.35) * 0.5, -D * 0.38);
          terrGlass.rotation.y = Math.PI / 2;
          bayGroup.add(terrGlass);
        }

        const hideFrontBalcony = Boolean(bay.noGroundBalcony && fIdx === 0);

        if (!hideFrontBalcony) {
          const finSpecs = [];
          if (!bay.noLeftFin) finSpecs.push([0.12, zFrontLeft]);
          if (terraceFrac === 0) finSpecs.push([w - 0.12, zFrontRight]);
          for (const [fx, fz] of finSpecs) {
            const finDepth = Math.max(1.2, fz - zWallFront);
            const fin = new THREE.Mesh(
              new THREE.BoxGeometry(0.24, bodyH + 0.06, finDepth),
              materials.concreteFin
            );
            fin.position.set(fx, d.slabThickness + bodyH * 0.5, zWallFront + finDepth * 0.5 - 0.04);
            fin.castShadow = true;
            fin.receiveShadow = true;
            bayGroup.add(fin);
          }
        }

        addResidentialWindows(bayGroup, {
          w: bodyW,
          bodyH,
          D,
          slabThickness: d.slabThickness,
          zWallFront,
          zBack,
          materials,
          baySeed: wIdx * 5 + bIdx + fIdx,
          isWestGable: wIdx === 0 && bIdx === 0 && fIdx < wing.floors - 1,
          isEastGable:
            wIdx === hotelData.wings.length - 1 &&
            bIdx === wing.bays.length - 1 &&
            terraceFrac === 0,
        });

        const slabPoints = hideFrontBalcony
          ? [
              [0.0, zWallFront],
              [w, zWallFront],
              [w, zBack],
              [0.0, zBack],
            ]
          : [
              [0.0, zFrontLeft],
              [w, zFrontRight],
              [w, zBack],
              [0.0, zBack],
            ];
        const slabMesh = new THREE.Mesh(
          createPlanExtrusion(slabPoints, d.slabThickness),
          materials.balconySlab
        );
        slabMesh.castShadow = true;
        slabMesh.receiveShadow = true;
        addEdgeLines(slabMesh, palette.schematicEdgeLine, d.edgeLineOpacity * 0.5);
        bayGroup.add(slabMesh);

        const dx = w;
        const dz = zFrontRight - zFrontLeft;
        const railLen = Math.hypot(dx, dz);
        const railAngle = Math.atan2(-dz, dx);

        if (!hideFrontBalcony) {
          const meshH = d.slabThickness + d.railingHeight - 0.08;
          const railPanel = new THREE.Mesh(
            new THREE.PlaneGeometry(railLen, meshH),
            materials.balconyMesh
          );
          railPanel.position.set(
            w * 0.5,
            0.02 + meshH * 0.5,
            (zFrontLeft + zFrontRight) * 0.5 + 0.015
          );
          railPanel.rotation.y = railAngle;
          railPanel.castShadow = true;
          bayGroup.add(railPanel);

          const capMesh = new THREE.Mesh(
            new THREE.BoxGeometry(railLen + 0.04, 0.042, 0.052),
            materials.silverMetal
          );
          capMesh.position.set(
            w * 0.5,
            d.slabThickness + d.railingHeight + 0.02,
            (zFrontLeft + zFrontRight) * 0.5 + 0.015
          );
          capMesh.rotation.y = railAngle;
          bayGroup.add(capMesh);

          if (bay.noLeftFin && wIdx === 0 && bIdx === 0) {
            const sideLen = zFrontLeft - zWallFront;
            const sidePanel = new THREE.Mesh(
              new THREE.PlaneGeometry(sideLen, meshH),
              materials.balconyMesh
            );
            sidePanel.position.set(0.03, 0.02 + meshH * 0.5, zWallFront + sideLen * 0.5);
            sidePanel.rotation.y = Math.PI / 2;
            bayGroup.add(sidePanel);

            const sideCap = new THREE.Mesh(
              new THREE.BoxGeometry(sideLen + 0.02, 0.042, 0.052),
              materials.silverMetal
            );
            sideCap.position.set(
              0.03,
              d.slabThickness + d.railingHeight + 0.02,
              zWallFront + sideLen * 0.5
            );
            sideCap.rotation.y = Math.PI / 2;
            bayGroup.add(sideCap);
          }

          const pipe = new THREE.Mesh(
            new THREE.CylinderGeometry(0.042, 0.042, d.floorHeight, 8),
            materials.silverMetal
          );
          pipe.position.set(0.18, d.floorHeight * 0.5, zFrontLeft - 0.18);
          bayGroup.add(pipe);
        }

        if (isTopFloor) {
          const roofW = terraceFrac > 0 ? bodyW : w;
          const roofFrontRight = THREE.MathUtils.lerp(zFrontLeft, zFrontRight, roofW / w);
          const roofShape = [
            [0.0, zWallFront + 0.12],
            [roofW, zWallFront + 0.12],
            [roofW, zBack],
            [0.0, zBack],
          ];
          const roofMesh = new THREE.Mesh(
            createPlanExtrusion(roofShape, d.roofParapetHeight),
            materials.roof
          );
          roofMesh.position.y = d.floorHeight - 0.02;
          roofMesh.castShadow = true;
          roofMesh.receiveShadow = true;
          addEdgeLines(roofMesh, palette.schematicEdgeLine, d.edgeLineOpacity * 0.7);
          bayGroup.add(roofMesh);

          const eaveShape = [
            [0.0, zFrontLeft + 0.15],
            [roofW + 0.35, roofFrontRight + 0.15],
            [roofW + 0.35, zWallFront],
            [0.0, zWallFront],
          ];
          const eaveMesh = new THREE.Mesh(
            createPlanExtrusion(eaveShape, 0.22),
            materials.roofCoping
          );
          eaveMesh.position.y = d.floorHeight + 0.04;
          eaveMesh.castShadow = true;
          bayGroup.add(eaveMesh);
        }

        wingGroup.add(bayGroup);
        contextGroups.push(bayGroup);
      }

      cursorX += w;
    }

    const lastBay = wing.bays[wing.bays.length - 1];
    prevWingInfo = {
      yaw,
      floors: wing.floors,
      originY: originPos.y,
      lastBay,
      eastWallFront: new THREE.Vector3(cursorX, 0, 0).applyMatrix4(wingGroup.matrixWorld),
      eastBack: new THREE.Vector3(cursorX, 0, -D).applyMatrix4(wingGroup.matrixWorld),
      eastBalcony: new THREE.Vector3(
        cursorX,
        0,
        lastBay.balconyRight ?? d.balconyDepth
      ).applyMatrix4(wingGroup.matrixWorld),
    };
  }

  // Collect upper residential windows, balcony wireframes, handrails & schematic edge lines
  // so Inside Hotel (Cutaway) mode shows a super-clean frosted silhouette without black wireframe clutter!
  const residentialClutter = [];
  const residentialSurfaceProps = [];
  const clutterMats = new Set([
    materials.balconyMesh,
    materials.silverMetal,
    materials.darkTrim,
    materials.skylightGlass,
    materials.frostedGlass,
    materials.glass,
    materials.warmGlow,
  ]);
  const walkResidentialClutter = (node) => {
    if (
      node === apartmentAnchor ||
      node === apartmentRoofGroup ||
      node === apartmentHighlightGroup ||
      node.userData?.keepInCutaway
    ) {
      if (node.userData?.isSurfaceProp) {
        residentialSurfaceProps.push(node);
      }
      return;
    }
    if (
      node.userData?.hideInCutaway ||
      node.isLineSegments ||
      (node.isMesh && clutterMats.has(node.material))
    ) {
      residentialClutter.push(node);
      return;
    }
    for (const child of node.children) {
      walkResidentialClutter(child);
    }
  };
  walkResidentialClutter(root);

  // --- SURVEYED LOWER PODIUM ---
  const podiumBuilt = buildPodium(hotelData.podium, materials, palette, d.edgeLineOpacity);
  root.add(podiumBuilt.group);
  contextGroups.push(podiumBuilt.group);

  footprintRects.push(
    { cx: 1.8, cz: 19.8, radius: 20.5 },
    { cx: 24.0, cz: -3.0, radius: 23.0 },
    { cx: 59.8, cz: -14.2, radius: 8.5 }
  );

  return {
    group: root,
    apartmentAnchor,
    apartmentRoofGroup,
    apartmentHighlightGroup,
    clickTargets,
    contextGroups,
    footprintRects,
    houseMarkers,
    elevatorCores,
    xrayShellMaterials,
    cutawayTargets: {
      residentialClutter,
      ...podiumBuilt.cutawayTargets,
      aboveGroundSurfaceProps: [
        ...residentialSurfaceProps,
        ...(podiumBuilt.cutawayTargets.aboveGroundSurfaceProps || []),
      ],
    },
  };
}

/**
 * Sheltered ZG Entrance Alcove on Ground Floor of Haus G Bay 0 (video 17.11.45 & 17.11.43):
 * - Recessed warm blush-taupe entrance wall under Floor 1 champagne-bronze mesh balcony soffit
 * - Sleek 2-panel silver/anthracite automatic sliding glass door + visible warm ZG interior & drum lights
 * - Full-width dark ribbed rubber entrance scraper mat + right concrete balcony support fin
 */
function buildGroundMailboxAlcoveBay({
  cursorX,
  floorY,
  width,
  D,
  zFrontRight,
  d,
  materials,
  palette,
}) {
  const g = new THREE.Group();
  g.position.set(cursorX, floorY, 0);

  const bodyH = d.floorHeight - d.slabThickness;
  const recessZ = -0.36;

  // Rear structural building mass behind the ZG vestibule (z = -3.6 .. -D)
  const rearD = D - 3.6;
  const rearBody = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.02, bodyH, rearD),
    materials.facadePlaster
  );
  rearBody.position.set(width * 0.5, d.slabThickness + bodyH * 0.5, -3.6 - rearD * 0.5);
  rearBody.castShadow = true;
  rearBody.receiveShadow = true;
  g.add(rearBody);

  // Rear windows matching upper floors
  addResidentialWindows(g, {
    w: width,
    bodyH,
    D,
    slabThickness: d.slabThickness,
    zWallFront: 0,
    zBack: -D,
    materials,
    baySeed: 31,
    isWestGable: false,
    isEastGable: false,
    skipFrontWindows: true,
  });

  // Visible ZG vestibule interior right behind the clear automatic sliding glass doors (video 17.11.43!)
  const vestFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.1, 3.4),
    materials.ribbedMat
  );
  vestFloor.rotation.x = -Math.PI / 2;
  vestFloor.position.set(width * 0.5, 0.065, -2.0);
  g.add(vestFloor);

  const vestBackWall = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.1, d.floorHeight - 0.1, 0.15),
    new THREE.MeshStandardMaterial({ color: '#7a6c60', roughness: 0.85 })
  );
  vestBackWall.position.set(width * 0.5, d.floorHeight * 0.5, -3.55);
  g.add(vestBackWall);

  // White double-door utility wardrobe inside ZG vestibule (video 17.11.43 0.2s-6.2s!)
  const whiteWardrobe = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 2.25, 0.55),
    new THREE.MeshStandardMaterial({ color: '#edece8', roughness: 0.55 })
  );
  whiteWardrobe.position.set(width * 0.36, 1.18, -3.22);
  g.add(whiteWardrobe);

  // Glowing circular warm drum ceiling lamps inside ZG vestibule (visible through glass in video 17.11.45 4.5s-6.0s!)
  const lampMat = new THREE.MeshBasicMaterial({ color: '#fde68a' });
  for (const lz of [-1.25, -2.45]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.10, 16), lampMat);
    drum.position.set(width * 0.56, d.floorHeight - 0.18, lz);
    g.add(drum);
  }

  // Warm blush-salmon/taupe recessed plaster jambs & transom framing the 2.28m sliding glass portal (video 17.11.45 6.0s-7.5s!)
  const doorW = 2.28;
  const doorH = 2.40;
  const leftW = 0.72;
  const rightW = Math.max(0.28, width - leftW - doorW);
  const wallTopH = d.floorHeight;

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(leftW, wallTopH, 0.24),
    materials.alcoveBlushPlaster
  );
  leftWall.position.set(leftW * 0.5, wallTopH * 0.5, recessZ);
  leftWall.receiveShadow = true;
  g.add(leftWall);

  const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(rightW, wallTopH, 0.24),
    materials.alcoveBlushPlaster
  );
  rightWall.position.set(leftW + doorW + rightW * 0.5, wallTopH * 0.5, recessZ);
  rightWall.receiveShadow = true;
  g.add(rightWall);

  const transomH = wallTopH - doorH;
  const transom = new THREE.Mesh(
    new THREE.BoxGeometry(doorW + 0.04, transomH, 0.24),
    materials.alcoveBlushPlaster
  );
  transom.position.set(leftW + doorW * 0.5, doorH + transomH * 0.5, recessZ);
  g.add(transom);

  // Red circular fire-alarm strobe at top-left & white wall switch beside sliding door (video 17.11.45 7.5s!)
  const strobe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.05, 12),
    new THREE.MeshBasicMaterial({ color: '#dc2626' })
  );
  strobe.rotation.x = Math.PI / 2;
  strobe.position.set(0.20, doorH + 0.24, recessZ + 0.14);
  g.add(strobe);

  const wallSwitch = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.08, 0.02),
    materials.roofCoping
  );
  wallSwitch.position.set(0.42, 1.18, recessZ + 0.13);
  g.add(wallSwitch);

  // Brushed aluminium automatic sliding-door operator box & 2-panel glass leaves (left open/ajar, right fixed sidelight)
  const doorCX = leftW + doorW * 0.5;
  const opHeader = new THREE.Mesh(
    new THREE.BoxGeometry(doorW + 0.08, 0.13, 0.16),
    materials.silverMetal
  );
  opHeader.position.set(doorCX, doorH - 0.05, recessZ + 0.06);
  g.add(opHeader);

  for (const jx of [leftW + 0.03, leftW + doorW - 0.03]) {
    const jamb = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, doorH, 0.14),
      materials.silverMetal
    );
    jamb.position.set(jx, doorH * 0.5, recessZ + 0.05);
    g.add(jamb);
  }

  // Right fixed glazed sidelight + left sliding glazed leaf (partially open invitingly like video 17.11.45 4.5s!)
  const leafW = doorW * 0.5 - 0.03;
  const fixedLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(leafW, doorH - 0.12, 0.04),
    materials.clearDoorGlass
  );
  fixedLeaf.position.set(doorCX + leafW * 0.5, (doorH - 0.12) * 0.5 + 0.04, recessZ + 0.04);
  g.add(fixedLeaf);

  const fixedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, doorH - 0.10, 0.06),
    materials.silverMetal
  );
  fixedFrame.position.set(doorCX + 0.02, (doorH - 0.10) * 0.5 + 0.04, recessZ + 0.04);
  g.add(fixedFrame);

  const slidingLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(leafW, doorH - 0.12, 0.04),
    materials.clearDoorGlass
  );
  // Slid 0.65m right (partially open into vestibule!)
  slidingLeaf.position.set(doorCX - leafW * 0.5 + 0.58, (doorH - 0.12) * 0.5 + 0.04, recessZ + 0.09);
  g.add(slidingLeaf);

  const slideEdge = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, doorH - 0.10, 0.055),
    materials.silverMetal
  );
  slideEdge.position.set(doorCX - leafW + 0.60, (doorH - 0.10) * 0.5 + 0.04, recessZ + 0.09);
  g.add(slideEdge);

  // Full-width dark anthracite ribbed scraper doormat under the overhanging balcony soffit (z = -0.35 .. +2.35)
  const scraperMat = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.08, 0.022, 2.65),
    materials.ribbedMat
  );
  scraperMat.position.set(width * 0.5, 0.068, 0.96);
  scraperMat.receiveShadow = true;
  g.add(scraperMat);

  // Right-side fair-faced concrete balcony party-wall fin supporting Floor 1 balcony above (video 17.11.45 1.5s!)
  const finDepth = Math.max(1.2, zFrontRight);
  const rightFin = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, d.floorHeight + 0.04, finDepth),
    materials.concreteFin
  );
  rightFin.position.set(width - 0.12, d.floorHeight * 0.5, finDepth * 0.5 - 0.04);
  rightFin.castShadow = true;
  rightFin.receiveShadow = true;
  g.add(rightFin);

  return g;
}

function buildInterlockingNeighborBay({
  cursorX,
  floorY,
  width,
  zFrontLeft,
  zFrontRight,
  zWallFront,
  zBack,
  a41FrontZ,
  d,
  materials,
  palette,
}) {
  const g = new THREE.Group();
  g.position.set(cursorX, floorY, 0);
  const bodyH = d.floorHeight - d.slabThickness;

  // Wrap cleanly around CAD A4.1 + "4 HAUS A" landing (x = 9.48 m), completely flush at zBack = -13.992 m!
  const step1X = 6.632 - cursorX;
  const step2X = Math.min(width - 0.8, 9.48 - cursorX);
  const zLivingEnd = a41FrontZ - 9.411;
  const zReduitEnd = a41FrontZ - 11.605;

  const interlockPoly = [
    [0.027, zWallFront],
    [width, zWallFront],
    [width, zBack],
    [step2X, zBack],
    [step2X, zReduitEnd],
    [step1X, zReduitEnd],
    [step1X, zLivingEnd],
    [0.027, zLivingEnd],
  ];

  const bodyMesh = new THREE.Mesh(
    createPlanExtrusion(interlockPoly, bodyH),
    materials.facadePlaster
  );
  bodyMesh.position.y = d.slabThickness;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  addEdgeLines(bodyMesh, palette.schematicEdgeLine, d.edgeLineOpacity * 0.65);
  g.add(bodyMesh);

  const slabPoly = [
    [0.0, zFrontLeft],
    [width, zFrontRight],
    [width, zBack],
    [step2X, zBack],
    [step2X, zReduitEnd],
    [step1X, zReduitEnd],
    [step1X, zLivingEnd],
    [0.0, zLivingEnd],
  ];
  const slabMesh = new THREE.Mesh(
    createPlanExtrusion(slabPoly, d.slabThickness),
    materials.balconySlab
  );
  slabMesh.castShadow = true;
  slabMesh.receiveShadow = true;
  g.add(slabMesh);

  const finDepth = Math.max(1.2, zFrontRight - zWallFront);
  const fin = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, bodyH + 0.06, finDepth),
    materials.concreteFin
  );
  fin.position.set(width - 0.12, d.slabThickness + bodyH * 0.5, zWallFront + finDepth * 0.5 - 0.04);
  fin.castShadow = true;
  g.add(fin);

  // Guard rear windows with rearWindowMinX = step2X + 0.45 so NO window ever overlaps A4.1 or 4 HAUS A!
  addResidentialWindows(g, {
    w: width,
    bodyH,
    D: Math.abs(zBack),
    slabThickness: d.slabThickness,
    zWallFront,
    zBack,
    materials,
    baySeed: 1,
    isWestGable: false,
    isEastGable: false,
    rearWindowMinX: step2X + 0.45,
  });

  const dx = width;
  const dz = zFrontRight - zFrontLeft;
  const railLen = Math.hypot(dx, dz);
  const railAngle = Math.atan2(-dz, dx);
  const meshH = d.slabThickness + d.railingHeight - 0.08;

  const railPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(railLen, meshH),
    materials.balconyMesh
  );
  railPanel.position.set(
    width * 0.5,
    0.02 + meshH * 0.5,
    (zFrontLeft + zFrontRight) * 0.5 + 0.015
  );
  railPanel.rotation.y = railAngle;
  railPanel.castShadow = true;
  g.add(railPanel);

  const capMesh = new THREE.Mesh(
    new THREE.BoxGeometry(railLen + 0.04, 0.042, 0.052),
    materials.silverMetal
  );
  capMesh.position.set(
    width * 0.5,
    d.slabThickness + d.railingHeight + 0.02,
    (zFrontLeft + zFrontRight) * 0.5 + 0.015
  );
  capMesh.rotation.y = railAngle;
  g.add(capMesh);

  const roofPoly = [
    [0.027, zWallFront + 0.12],
    [width, zWallFront + 0.12],
    [width, zBack],
    [step2X, zBack],
    [step2X, zReduitEnd],
    [step1X, zReduitEnd],
    [step1X, zLivingEnd],
    [0.027, zLivingEnd],
  ];
  const roofMesh = new THREE.Mesh(
    createPlanExtrusion(roofPoly, d.roofParapetHeight),
    materials.roof
  );
  roofMesh.position.y = d.floorHeight - 0.02;
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  addEdgeLines(roofMesh, palette.schematicEdgeLine, d.edgeLineOpacity * 0.7);
  g.add(roofMesh);

  const eaveShape = [
    [0.0, zFrontLeft + 0.15],
    [width, zFrontRight + 0.15],
    [width, zWallFront],
    [0.0, zWallFront],
  ];
  const eaveMesh = new THREE.Mesh(createPlanExtrusion(eaveShape, 0.22), materials.roofCoping);
  eaveMesh.position.y = d.floorHeight + 0.04;
  eaveMesh.castShadow = true;
  g.add(eaveMesh);

  return g;
}

function buildWingConnector({
  prevEastWallFront,
  prevEastBack,
  prevEastBalcony,
  nextWestWallFront,
  nextWestBack,
  nextWestBalcony,
  floors,
  skipGroundBalcony = false,
  baseY,
  prevTopY,
  nextTopY,
  floorHeight,
  slabThickness,
  railingHeight,
  roofParapetHeight,
  materials,
  palette,
  edgeOpacity,
}) {
  const g = new THREE.Group();
  const lowerTopY = Math.min(prevTopY, nextTopY);
  const infillH = Math.max(floorHeight, lowerTopY - baseY);

  const bodyPts = [
    [prevEastWallFront.x, prevEastWallFront.z],
    [nextWestWallFront.x, nextWestWallFront.z],
    [nextWestBack.x, nextWestBack.z],
    [prevEastBack.x, prevEastBack.z],
  ];

  const cleanPoly = dedupePolygon(bodyPts);
  if (cleanPoly.length >= 3) {
    const midX = cleanPoly.reduce((s, p) => s + p[0], 0) / cleanPoly.length;
    const midZ = cleanPoly.reduce((s, p) => s + p[1], 0) / cleanPoly.length;
    const drop = Math.max(1.8, baseY - sampleSlopeElevation(midX, midZ) + 2.0);
    const plinth = new THREE.Mesh(createPlanExtrusion(cleanPoly, drop), materials.stone);
    plinth.position.y = baseY - drop;
    plinth.castShadow = true;
    plinth.userData.hideInCutaway = true;
    g.add(plinth);

    const infill = new THREE.Mesh(createPlanExtrusion(cleanPoly, infillH), materials.facadePlaster);
    infill.position.y = baseY;
    infill.castShadow = true;
    infill.receiveShadow = true;
    addEdgeLines(infill, palette.schematicEdgeLine, edgeOpacity * 0.45);
    g.add(infill);

    for (let f = 0; f < floors; f++) {
      const band = new THREE.Mesh(
        createPlanExtrusion(cleanPoly, slabThickness),
        materials.balconySlab
      );
      band.position.y = baseY + f * floorHeight;
      g.add(band);
    }

    const roof = new THREE.Mesh(
      createPlanExtrusion(cleanPoly, roofParapetHeight + 0.04),
      materials.roofCoping
    );
    roof.position.y = lowerTopY - 0.02;
    roof.castShadow = true;
    roof.receiveShadow = true;
    g.add(roof);
  }

  const balcDist = prevEastBalcony.distanceTo(nextWestBalcony);
  if (balcDist > 0.08) {
    const balcPts = dedupePolygon([
      [prevEastBalcony.x, prevEastBalcony.z],
      [nextWestBalcony.x, nextWestBalcony.z],
      [nextWestWallFront.x, nextWestWallFront.z],
      [prevEastWallFront.x, prevEastWallFront.z],
    ]);
    if (balcPts.length >= 3) {
      const startFloor = skipGroundBalcony ? 1 : 0;
      for (let f = startFloor; f < floors; f++) {
        const fy = baseY + f * floorHeight;
        const slab = new THREE.Mesh(
          createPlanExtrusion(balcPts, slabThickness),
          materials.balconySlab
        );
        slab.position.y = fy;
        g.add(slab);

        const dx = nextWestBalcony.x - prevEastBalcony.x;
        const dz = nextWestBalcony.z - prevEastBalcony.z;
        const len = Math.hypot(dx, dz);
        const angle = Math.atan2(-dz, dx);
        const meshH = slabThickness + railingHeight - 0.08;
        const rail = new THREE.Mesh(new THREE.PlaneGeometry(len, meshH), materials.balconyMesh);
        rail.position.set(
          (prevEastBalcony.x + nextWestBalcony.x) * 0.5,
          fy + 0.02 + meshH * 0.5,
          (prevEastBalcony.z + nextWestBalcony.z) * 0.5
        );
        rail.rotation.y = angle;
        g.add(rail);

        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(len + 0.04, 0.042, 0.052),
          materials.silverMetal
        );
        cap.position.set(
          (prevEastBalcony.x + nextWestBalcony.x) * 0.5,
          fy + slabThickness + railingHeight + 0.02,
          (prevEastBalcony.z + nextWestBalcony.z) * 0.5
        );
        cap.rotation.y = angle;
        g.add(cap);
      }
      const eave = new THREE.Mesh(createPlanExtrusion(balcPts, 0.22), materials.roofCoping);
      eave.position.y = baseY + floors * floorHeight + 0.04;
      g.add(eave);
    }
  }

  return g;
}

function addResidentialWindows(
  bayGroup,
  {
    w,
    bodyH,
    D,
    slabThickness,
    zWallFront,
    zBack,
    materials,
    baySeed,
    isWestGable,
    isEastGable,
    rearWindowMinX = 0,
    skipFrontWindows = false,
  }
) {
  const addWindowUnit = (
    cx,
    bottomY,
    winW,
    winH,
    posZ,
    rotY,
    hasCenterMul = true,
    sideAxis = 'z'
  ) => {
    const wg = new THREE.Group();
    if (sideAxis === 'z') {
      wg.position.set(cx, bottomY + winH * 0.5, posZ);
    } else {
      wg.position.set(posZ, bottomY + winH * 0.5, cx);
    }
    wg.rotation.y = rotY;

    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(winW - 0.14, winH - 0.16),
      materials.warmGlow
    );
    glow.position.z = 0.01;
    wg.add(glow);

    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(winW - 0.08, winH - 0.10),
      materials.glass
    );
    glass.position.z = 0.025;
    wg.add(glass);

    const headerBox = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.04, 0.18, 0.09),
      materials.darkTrim
    );
    headerBox.position.set(0, winH * 0.5 - 0.05, 0.035);
    wg.add(headerBox);

    const sillBar = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.06, 0.06, 0.11),
      materials.darkTrim
    );
    sillBar.position.set(0, -winH * 0.5 + 0.02, 0.04);
    wg.add(sillBar);

    const mxs = hasCenterMul
      ? [-winW * 0.5 + 0.035, 0, winW * 0.5 - 0.035]
      : [-winW * 0.5 + 0.035, winW * 0.5 - 0.035];
    for (const mx of mxs) {
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.075, winH, 0.08), materials.darkTrim);
      mul.position.set(mx, 0, 0.03);
      wg.add(mul);
    }

    bayGroup.add(wg);
  };

  if (!skipFrontWindows) {
    const availW = Math.max(2.0, w - 1.0);
    const doorW = Math.min(2.85, availW * 0.58);
    const winW = Math.max(1.0, availW - doorW - 0.72);
    const topY = slabThickness + bodyH - 0.24;
    const doorH = topY - (slabThickness + 0.02);
    const flip = baySeed % 2 === 1;
    const doorCX = flip ? w - 0.5 - doorW * 0.5 : 0.5 + doorW * 0.5;
    const winCX = flip ? 0.5 + winW * 0.5 : w - 0.5 - winW * 0.5;
    const secSill = baySeed % 3 === 0 ? 0.72 : 0.02;
    const secH = topY - (slabThickness + secSill);

    addWindowUnit(doorCX, slabThickness + 0.02, doorW, doorH, zWallFront + 0.01, 0, true, 'z');
    if (w > 4.2) {
      addWindowUnit(
        winCX,
        slabThickness + secSill,
        winW,
        secH,
        zWallFront + 0.01,
        0,
        winW > 1.7,
        'z'
      );
    }
  }

  const rearWinW = Math.min(1.65, w * 0.28);
  if (rearWinW > 0.75) {
    for (const frac of [0.28, 0.72]) {
      const rcx = w * frac;
      if (rcx - rearWinW * 0.5 < rearWindowMinX) continue;
      addWindowUnit(
        rcx,
        slabThickness + 0.90,
        rearWinW,
        1.18,
        zBack - 0.01,
        Math.PI,
        true,
        'z'
      );
    }
  }

  if (isWestGable) {
    for (const gz of [-3.6, -10.0]) {
      addWindowUnit(gz, slabThickness + 0.90, 1.85, 1.24, -0.01, -Math.PI / 2, true, 'x');
    }
  }
  if (isEastGable) {
    for (const gz of [-3.8, -10.2]) {
      addWindowUnit(gz, slabThickness + 0.90, 1.85, 1.24, w + 0.01, Math.PI / 2, true, 'x');
    }
  }
}

function dedupePolygon(pts) {
  const out = [];
  for (const pt of pts) {
    const prev = out[out.length - 1];
    if (!prev || Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) > 0.04) {
      out.push(pt);
    }
  }
  if (
    out.length > 2 &&
    Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 0.04
  ) {
    out.pop();
  }
  return out;
}

function addParapetMetalCoping(group, footprintPts, yTop, mat, closed = true) {
  const count = closed ? footprintPts.length : footprintPts.length - 1;
  for (let i = 0; i < count; i++) {
    const [x1, z1] = footprintPts[i];
    const [x2, z2] = footprintPts[(i + 1) % footprintPts.length];
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.05) continue;
    const yaw = Math.atan2(-(z2 - z1), x2 - x1);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(len + 0.08, 0.11, 0.34), mat);
    cap.position.set((x1 + x2) * 0.5, yTop + 0.05, (z1 + z2) * 0.5);
    cap.rotation.y = yaw;
    cap.castShadow = true;
    group.add(cap);
  }
}

function buildPodium(podiumData, materials, palette, edgeOpacity) {
  const group = new THREE.Group();
  group.name = 'HotelPodium';

  // Full-height roofs/shells hidden during Inside Hotel (Cutaway) mode
  const podiumFullShell = [];
  // Crisp waist-high Dollhouse Cutaway Perimeter Walls shown during Inside Hotel mode
  const podiumCutawayWalls = [];
  // Above-ground surface props hidden ONLY when isolating subterranean Garage -1 or Garage -2
  const aboveGroundSurfaceProps = [];

  const cutCapMat = new THREE.MeshStandardMaterial({
    color: '#e4e1d8',
    roughness: 0.62,
    metalness: 0.04,
  });

  const fr = podiumData.foyerRestaurant;
  const frGeo = createPlanExtrusion(fr.footprint, fr.height);
  const frMesh = new THREE.Mesh(frGeo, materials.stone);
  frMesh.position.y = podiumData.baseY;
  frMesh.castShadow = true;
  frMesh.receiveShadow = true;
  addEdgeLines(frMesh, palette.schematicEdgeLine, edgeOpacity * 0.45);
  group.add(frMesh);
  podiumFullShell.push(frMesh);

  const greenGeo = createPlanExtrusion(fr.footprint, fr.roofThickness);
  const greenMesh = new THREE.Mesh(greenGeo, materials.greenRoof);
  greenMesh.position.y = podiumData.baseY + fr.height;
  greenMesh.receiveShadow = true;
  group.add(greenMesh);
  podiumFullShell.push(greenMesh);

  const roofSurfaceY = podiumData.baseY + fr.height + fr.roofThickness;
  const frCopingGroup = new THREE.Group();
  addParapetMetalCoping(
    frCopingGroup,
    fr.footprint.slice(2, 16),
    roofSurfaceY - 0.02,
    materials.roofCoping,
    false
  );
  group.add(frCopingGroup);
  podiumFullShell.push(frCopingGroup);

  // Dollhouse Cutaway Perimeter Wall Ring for Foyer, Lobby, Bar & Restaurant s'nani (y = 0.0 .. 1.85 m)
  const foyerCutawayGroup = buildHollowPerimeterCutawayWall(
    fr.footprint.slice(2, 16),
    0.0,
    1.85,
    0.38,
    materials.stoneBox,
    cutCapMat,
    [
      // Doorway cutout at Main Oak Windfang Entrance
      { cx: 34.6, cz: -4.35, radius: 1.85, sillY: 0.86 },
      // Doorway cutout at s'nani Outdoor Patio Terrace Door
      { cx: 27.6, cz: 2.65, radius: 1.15, sillY: 0.86 },
    ]
  );
  foyerCutawayGroup.visible = false;
  group.add(foyerCutawayGroup);
  podiumCutawayWalls.push(foyerCutawayGroup);

  // 2 Rectangular Skylights on the Foyer Green Sedum Roof
  for (const sk of fr.skylights || []) {
    const skGroup = new THREE.Group();
    skGroup.position.set(sk.x, roofSurfaceY, sk.z);
    skGroup.rotation.y = THREE.MathUtils.degToRad(sk.yawDeg || 0);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(sk.w, 0.32, sk.d), materials.roofCoping);
    curb.position.y = 0.16;
    curb.castShadow = true;
    skGroup.add(curb);
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(sk.w - 0.2, 0.08, sk.d - 0.2),
      materials.skylightGlass
    );
    glass.position.y = 0.34;
    skGroup.add(glass);
    group.add(skGroup);
    podiumFullShell.push(skGroup);
  }

  // Side-by-side Rooftop Signs along the front Valser-stone parapet
  const ppCfg = fr.rooftopSigns?.peaksPlace || { pos: [33.8, 0.96, -4.5], rotY: 0.86 };
  const rooftopSignTex = createPeaksPlaceSignTexture();
  const rooftopSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 2.0),
    new THREE.MeshStandardMaterial({
      map: rooftopSignTex,
      transparent: true,
      roughness: 0.42,
      side: THREE.DoubleSide,
    })
  );
  rooftopSign.position.set(ppCfg.pos[0], roofSurfaceY + ppCfg.pos[1], ppCfg.pos[2]);
  rooftopSign.rotation.y = ppCfg.rotY;
  group.add(rooftopSign);
  podiumFullShell.push(rooftopSign);

  const restCfg = fr.rooftopSigns?.restaurant || { pos: [28.4, 0.58, 0.7], rotY: 0.78 };
  const thePeaksTex = createThePeaksBannerTexture();
  const thePeaksSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 1.2),
    new THREE.MeshStandardMaterial({ map: thePeaksTex, roughness: 0.5, side: THREE.DoubleSide })
  );
  thePeaksSign.position.set(restCfg.pos[0], roofSurfaceY + restCfg.pos[1], restCfg.pos[2]);
  thePeaksSign.rotation.y = restCfg.rotY;
  group.add(thePeaksSign);
  podiumFullShell.push(thePeaksSign);

  const poleMat = new THREE.MeshStandardMaterial({ color: '#d4d4d8', metalness: 0.48, roughness: 0.35 });

  // --- MAIN HOTEL ENTRANCE: Recessed Curtain Wall + Projecting 3D Natural-Oak Windfang + Sea-Green Canopy ---
  if (podiumData.receptionEntrance && podiumData.receptionEntrance.arcPoints) {
    const rec = podiumData.receptionEntrance;
    const curvePts = rec.arcPoints.map(([x, z]) => new THREE.Vector2(x, z));
    const spline = new THREE.SplineCurve(curvePts);
    const segs = 14;
    const innerPts = [];
    const outerPts = [];
    const normals = [];

    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const p = spline.getPoint(u);
      const t = spline.getTangent(u);
      let nx = t.y;
      let nz = -t.x;
      if (nx < 0) {
        nx = -nx;
        nz = -nz;
      }
      const nLen = Math.hypot(nx, nz) || 1;
      nx /= nLen;
      nz /= nLen;
      innerPts.push([p.x + nx * 0.04, p.y + nz * 0.04]);
      outerPts.push([p.x + nx * rec.canopyDepth, p.y + nz * rec.canopyDepth]);
      normals.push([nx, nz]);
    }

    const canopyAndCurtainFullGroup = new THREE.Group();
    group.add(canopyAndCurtainFullGroup);
    podiumFullShell.push(canopyAndCurtainFullGroup);

    // Cantilevered laminated sea-green glass canopy
    const canopyShape = new THREE.Shape();
    innerPts.forEach(([x, z], idx) => {
      if (idx === 0) canopyShape.moveTo(x, -z);
      else canopyShape.lineTo(x, -z);
    });
    for (let i = segs; i >= 0; i--) {
      canopyShape.lineTo(outerPts[i][0], -outerPts[i][1]);
    }
    canopyShape.closePath();

    const canopyGlassGeo = new THREE.ExtrudeGeometry(canopyShape, {
      depth: 0.045,
      bevelEnabled: false,
      curveSegments: 20,
    });
    canopyGlassGeo.rotateX(-Math.PI / 2);
    const canopyGlass = new THREE.Mesh(canopyGlassGeo, materials.canopyGlass);
    canopyGlass.position.y = podiumData.baseY + rec.canopyHeight + 0.09;
    canopyAndCurtainFullGroup.add(canopyGlass);

    // Outer dark-bronze drip fascia channel
    for (let i = 0; i < segs; i++) {
      const [ox1, oz1] = outerPts[i];
      const [ox2, oz2] = outerPts[i + 1];
      const eLen = Math.hypot(ox2 - ox1, oz2 - oz1);
      const eYaw = Math.atan2(-(oz2 - oz1), ox2 - ox1);
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(eLen + 0.03, 0.09, 0.07),
        materials.darkTrim
      );
      trim.position.set(
        (ox1 + ox2) * 0.5,
        podiumData.baseY + rec.canopyHeight + 0.07,
        (oz1 + oz2) * 0.5
      );
      trim.rotation.y = eYaw;
      canopyAndCurtainFullGroup.add(trim);
    }

    // Radial timber-clad / steel outrigger ribs + diagonal stainless tie rods anchored into Valser stone
    const upVec = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= segs; i += 2) {
      const [ix, iz] = innerPts[i];
      const [ox, oz] = outerPts[i];
      const bLen = Math.hypot(ox - ix, oz - iz);
      const bYaw = Math.atan2(-(oz - iz), ox - ix);

      const steelBeam = new THREE.Mesh(
        new THREE.BoxGeometry(bLen, 0.08, 0.07),
        materials.darkTrim
      );
      steelBeam.position.set(
        (ix + ox) * 0.5,
        podiumData.baseY + rec.canopyHeight + 0.04,
        (iz + oz) * 0.5
      );
      steelBeam.rotation.y = bYaw;
      steelBeam.castShadow = true;
      canopyAndCurtainFullGroup.add(steelBeam);

      const oakSoffit = new THREE.Mesh(
        new THREE.BoxGeometry(bLen - 0.08, 0.055, 0.09),
        materials.naturalOak
      );
      oakSoffit.position.set(
        (ix + ox) * 0.5,
        podiumData.baseY + rec.canopyHeight - 0.02,
        (iz + oz) * 0.5
      );
      oakSoffit.rotation.y = bYaw;
      canopyAndCurtainFullGroup.add(oakSoffit);

      const start = new THREE.Vector3(
        ox - (ox - ix) * 0.08,
        podiumData.baseY + rec.canopyHeight + 0.11,
        oz - (oz - iz) * 0.08
      );
      const end = new THREE.Vector3(ix, podiumData.baseY + rec.canopyHeight + 0.88, iz);
      const dir = new THREE.Vector3().subVectors(end, start);
      const rodLen = dir.length();
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, rodLen, 6),
        materials.silverMetal
      );
      rod.position.copy(start).addScaledVector(dir, 0.5);
      rod.quaternion.setFromUnitVectors(upVec, dir.clone().normalize());
      canopyAndCurtainFullGroup.add(rod);
    }

    // Recessed dark-anthracite curtain-wall glazing bays beneath the canopy
    const curtainH = 2.86;
    for (let i = 0; i < segs; i++) {
      const [x1, z1] = innerPts[i];
      const [x2, z2] = innerPts[i + 1];
      const segLen = Math.hypot(x2 - x1, z2 - z1);
      const mx = (x1 + x2) * 0.5;
      const mz = (z1 + z2) * 0.5;
      const [nx, nz] = normals[i];
      const outYaw = Math.atan2(nx, nz);

      const glowSeg = new THREE.Mesh(
        new THREE.PlaneGeometry(segLen + 0.02, curtainH - 0.08),
        materials.warmGlow
      );
      glowSeg.position.set(mx + nx * 0.03, podiumData.baseY + curtainH * 0.5 + 0.04, mz + nz * 0.03);
      glowSeg.rotation.y = outYaw;
      canopyAndCurtainFullGroup.add(glowSeg);

      const glassSeg = new THREE.Mesh(
        new THREE.PlaneGeometry(segLen + 0.04, curtainH - 0.04),
        materials.glass
      );
      glassSeg.position.set(mx + nx * 0.06, podiumData.baseY + curtainH * 0.5 + 0.04, mz + nz * 0.06);
      glassSeg.rotation.y = outYaw;
      canopyAndCurtainFullGroup.add(glassSeg);

      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.08, curtainH + 0.04, 0.12), materials.darkTrim);
      mul.position.set(x1 + nx * 0.07, podiumData.baseY + curtainH * 0.5 + 0.04, z1 + nz * 0.07);
      mul.rotation.y = outYaw;
      canopyAndCurtainFullGroup.add(mul);

      const headBar = new THREE.Mesh(
        new THREE.BoxGeometry(segLen + 0.05, 0.11, 0.14),
        materials.darkTrim
      );
      headBar.position.set(mx + nx * 0.07, podiumData.baseY + curtainH + 0.03, mz + nz * 0.07);
      headBar.rotation.y = outYaw;
      canopyAndCurtainFullGroup.add(headBar);
    }

    // Projecting 3D Natural-Oak Entrance Vestibule ("Windfang") + Double Oak Doors + Planter Pedestals + Benches!
    // (Stays visible in both Hotel View and Cutaway View so renters always see the exact Main Entrance portal!)
    const midIdx = Math.floor(segs / 2);
    const [dx, dz] = innerPts[midIdx];
    const [mnx, mnz] = normals[midIdx];
    const wfGroup = new THREE.Group();
    wfGroup.position.set(dx, podiumData.baseY, dz);
    wfGroup.rotation.y = Math.atan2(mnx, mnz);

    const wfW = rec.windfangWidth || 3.08;
    const wfH = rec.windfangHeight || 2.68;
    const wfD = rec.windfangDepth || 0.92;

    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(wfW + 0.85, 0.055, 3.1),
      materials.cobble
    );
    apron.position.set(0, 0.028, wfD + 1.35);
    apron.receiveShadow = true;
    wfGroup.add(apron);

    const wfMat = new THREE.Mesh(
      new THREE.BoxGeometry(wfW - 0.16, 0.062, wfD + 0.55),
      materials.ribbedMat
    );
    wfMat.position.set(0, 0.031, wfD * 0.5 + 0.2);
    wfGroup.add(wfMat);

    const wfRoof = new THREE.Mesh(
      new THREE.BoxGeometry(wfW + 0.16, 0.14, wfD + 0.12),
      materials.naturalOak
    );
    wfRoof.position.set(0, wfH + 0.05, wfD * 0.5);
    wfRoof.castShadow = true;
    wfGroup.add(wfRoof);

    for (const side of [-1, 1]) {
      const frontPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, wfH, 0.18), materials.naturalOak);
      frontPost.position.set(side * (wfW * 0.5 - 0.06), wfH * 0.5, wfD);
      frontPost.castShadow = true;
      wfGroup.add(frontPost);

      const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.15, wfH, 0.16), materials.naturalOak);
      backPost.position.set(side * (wfW * 0.5 - 0.06), wfH * 0.5, 0.10);
      wfGroup.add(backPost);

      const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, wfD), materials.naturalOak);
      sideBeam.position.set(side * (wfW * 0.5 - 0.06), wfH - 0.06, wfD * 0.5);
      wfGroup.add(sideBeam);

      const sideGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(wfD - 0.14, wfH - 0.20),
        materials.clearDoorGlass
      );
      sideGlass.position.set(side * (wfW * 0.5 - 0.06), wfH * 0.5, wfD * 0.5);
      sideGlass.rotation.y = side * (Math.PI / 2);
      wfGroup.add(sideGlass);
    }

    const frontBeam = new THREE.Mesh(
      new THREE.BoxGeometry(wfW + 0.04, 0.18, 0.18),
      materials.naturalOak
    );
    frontBeam.position.set(0, wfH - 0.07, wfD);
    frontBeam.castShadow = true;
    wfGroup.add(frontBeam);

    for (const mx of [-0.82, 0.0, 0.82]) {
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.11, wfH - 0.14, 0.14), materials.naturalOak);
      mul.position.set(mx, (wfH - 0.14) * 0.5, wfD);
      mul.castShadow = true;
      wfGroup.add(mul);
    }

    const pushRail = new THREE.Mesh(
      new THREE.BoxGeometry(wfW - 0.20, 0.09, 0.12),
      materials.naturalOak
    );
    pushRail.position.set(0, 1.04, wfD);
    wfGroup.add(pushRail);

    const frontDoorGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(wfW - 0.22, wfH - 0.22),
      materials.clearDoorGlass
    );
    frontDoorGlass.position.set(0, (wfH - 0.18) * 0.5, wfD + 0.01);
    wfGroup.add(frontDoorGlass);

    for (const hx of [-0.14, 0.14]) {
      const pull = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.68, 8),
        materials.silverMetal
      );
      pull.position.set(hx, 1.16, wfD + 0.09);
      wfGroup.add(pull);
    }

    const heatherMat = new THREE.MeshStandardMaterial({ color: '#7d685c', roughness: 0.9 });
    const bowlMat = new THREE.MeshStandardMaterial({ color: '#32363b', roughness: 0.65 });
    for (const px of [-wfW * 0.5 + 0.24, wfW * 0.5 - 0.24]) {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.84, 0.38), materials.naturalOak);
      ped.position.set(px, 0.44, wfD + 0.32);
      ped.castShadow = true;
      wfGroup.add(ped);

      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.15, 0.16, 14), bowlMat);
      bowl.position.set(px, 0.93, wfD + 0.32);
      wfGroup.add(bowl);

      const heather = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), heatherMat);
      heather.scale.set(1, 0.62, 1);
      heather.position.set(px, 1.03, wfD + 0.32);
      wfGroup.add(heather);
    }

    const benchLeft = new THREE.Group();
    benchLeft.position.set(-wfW * 0.5 - 1.55, 0, 0.58);
    const seatPlank = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.08, 0.46), materials.naturalOak);
    seatPlank.position.y = 0.48;
    seatPlank.castShadow = true;
    benchLeft.add(seatPlank);
    const backLog = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.10, 1.58, 8),
      materials.naturalOak
    );
    backLog.rotation.z = Math.PI / 2;
    backLog.position.set(0, 0.82, -0.16);
    benchLeft.add(backLog);
    for (const lx of [-0.62, 0.62]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.48, 8), materials.naturalOak);
      leg.position.set(lx, 0.24, 0);
      benchLeft.add(leg);
    }
    wfGroup.add(benchLeft);

    const menuPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.03, 1.05, 8),
      materials.silverMetal
    );
    menuPost.position.set(wfW * 0.5 + 0.85, 0.52, 0.62);
    wfGroup.add(menuPost);
    const menuBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.38, 0.03),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })
    );
    menuBoard.position.set(wfW * 0.5 + 0.85, 1.10, 0.64);
    menuBoard.rotation.x = -0.35;
    wfGroup.add(menuBoard);

    const benchRight = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.07, 0.42),
      materials.naturalOak
    );
    benchRight.position.set(wfW * 0.5 + 2.05, 0.46, 0.55);
    benchRight.rotation.y = -0.22;
    benchRight.castShadow = true;
    wfGroup.add(benchRight);

    group.add(wfGroup);
    aboveGroundSurfaceProps.push(wfGroup);
  }

  // --- RECESSED ARCHITECTURAL WINDOW & OAK-DOOR OPENINGS IN VALSER-STONE FACADE ---
  for (const op of fr.punchedOpenings || []) {
    const [x1, z1] = op.from;
    const [x2, z2] = op.to;
    const len = Math.hypot(x2 - x1, z2 - z1);
    const angle = Math.atan2(-(z2 - z1), x2 - x1);
    let outAngle = angle + Math.PI;
    let nx = Math.sin(outAngle);
    if (nx < 0) outAngle += Math.PI;

    const opGroup = new THREE.Group();
    opGroup.position.set((x1 + x2) * 0.5, podiumData.baseY + op.sillY, (z1 + z2) * 0.5);
    opGroup.rotation.y = outAngle;

    const h = op.height;
    const revealFrame = new THREE.Mesh(
      new THREE.BoxGeometry(len + 0.14, h + 0.12, 0.18),
      materials.darkTrim
    );
    revealFrame.position.set(0, h * 0.5, 0.03);
    opGroup.add(revealFrame);

    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(len - 0.06, h - 0.06),
      materials.warmGlow
    );
    glow.position.set(0, h * 0.5, 0.125);
    opGroup.add(glow);

    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(len - 0.02, h - 0.02),
      materials.glass
    );
    glass.position.set(0, h * 0.5, 0.14);
    opGroup.add(glass);

    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(len + 0.18, 0.07, 0.26),
      materials.roofCoping
    );
    sill.position.set(0, 0.02, 0.08);
    opGroup.add(sill);

    const bays = Math.max(1, op.bays || 1);
    const bayW = len / bays;
    for (let b = 0; b <= bays; b++) {
      const mx = -len * 0.5 + b * bayW;
      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.08, h + 0.04, 0.16), materials.darkTrim);
      mul.position.set(mx, h * 0.5, 0.08);
      opGroup.add(mul);
    }

    if (op.oakDoorBay !== undefined && op.oakDoorBay >= 0 && op.oakDoorBay < bays) {
      const dcx = -len * 0.5 + (op.oakDoorBay + 0.5) * bayW;
      const doorH = Math.min(h - 0.08, 2.24);
      for (const jx of [dcx - bayW * 0.46, dcx + bayW * 0.46]) {
        const oakJamb = new THREE.Mesh(
          new THREE.BoxGeometry(0.095, doorH, 0.18),
          materials.naturalOak
        );
        oakJamb.position.set(jx, doorH * 0.5 + 0.03, 0.10);
        opGroup.add(oakJamb);
      }
      const oakHead = new THREE.Mesh(
        new THREE.BoxGeometry(bayW * 0.96, 0.10, 0.18),
        materials.naturalOak
      );
      oakHead.position.set(dcx, doorH + 0.04, 0.10);
      opGroup.add(oakHead);
    }

    group.add(opGroup);
    podiumFullShell.push(opGroup);
  }

  // --- ELEVATED RESTAURANT s'nani OUTDOOR PATIO TERRACE & SLEEK CAFE TABLES ---
  if (fr.terracePatio) {
    const patioGroup = new THREE.Group();
    group.add(patioGroup);
    aboveGroundSurfaceProps.push(patioGroup);

    const tp = fr.terracePatio;
    const deckGeo = createPlanExtrusion(tp.outline, tp.height);
    const deck = new THREE.Mesh(deckGeo, materials.cobble);
    deck.position.y = podiumData.baseY;
    deck.castShadow = true;
    deck.receiveShadow = true;
    patioGroup.add(deck);

    if (tp.glassRailPts) {
      for (let i = 0; i < tp.glassRailPts.length - 1; i++) {
        const [x1, z1] = tp.glassRailPts[i];
        const [x2, z2] = tp.glassRailPts[i + 1];
        const len = Math.hypot(x2 - x1, z2 - z1);
        const yaw = Math.atan2(-(z2 - z1), x2 - x1);
        const mx = (x1 + x2) * 0.5;
        const mz = (z1 + z2) * 0.5;

        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(len, 1.02, 0.04),
          materials.clearDoorGlass
        );
        glass.position.set(mx, podiumData.baseY + tp.height + 0.51, mz);
        glass.rotation.y = yaw;
        patioGroup.add(glass);

        const posts = Math.max(2, Math.round(len / 1.55));
        for (let p = 0; p <= posts; p++) {
          const px = THREE.MathUtils.lerp(x1, x2, p / posts);
          const pz = THREE.MathUtils.lerp(z1, z2, p / posts);
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.06, 0.06), materials.darkTrim);
          post.position.set(px, podiumData.baseY + tp.height + 0.53, pz);
          post.rotation.y = yaw;
          patioGroup.add(post);
        }
      }
    }

    for (const ct of tp.cafeTables || []) {
      const cg = new THREE.Group();
      cg.position.set(ct.x, podiumData.baseY + tp.height, ct.z);
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.76), materials.darkTrim);
      top.position.y = 0.74;
      top.castShadow = true;
      cg.add(top);
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.74, 6),
        materials.silverMetal
      );
      leg.position.y = 0.37;
      cg.add(leg);
      for (const [cx, cz] of [
        [-0.54, 0],
        [0.54, 0],
      ]) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), materials.darkTrim);
        seat.position.set(cx, 0.45, cz);
        cg.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 0.42), materials.darkTrim);
        back.position.set(cx + Math.sign(cx) * 0.19, 0.64, cz);
        cg.add(back);
      }
      patioGroup.add(cg);
    }
  }

  // --- SURVEYED CIRCULAR LA SENDA WELLNESS PAVILION (r = 15.6m + Collar r = 17.8m) ---
  const wc = podiumData.wellnessCrescent;
  const arcShape = new THREE.Shape();
  const nStart = THREE.MathUtils.degToRad(wc.notchStartDeg ?? 108);
  const nEnd = THREE.MathUtils.degToRad(wc.notchEndDeg ?? 146);
  arcShape.moveTo(0, 0);
  arcShape.absarc(0, 0, wc.outerRadius, nEnd, nStart + Math.PI * 2, false);
  arcShape.lineTo(0, 0);
  arcShape.closePath();

  const wcGeo = new THREE.ExtrudeGeometry(arcShape, {
    depth: wc.height,
    bevelEnabled: false,
    curveSegments: 42,
  });
  wcGeo.rotateX(-Math.PI / 2);
  const wcMesh = new THREE.Mesh(wcGeo, materials.stone);
  wcMesh.position.set(wc.centerX, podiumData.baseY, wc.centerZ);
  wcMesh.castShadow = true;
  wcMesh.receiveShadow = true;
  addEdgeLines(wcMesh, palette.schematicEdgeLine, edgeOpacity * 0.5);
  group.add(wcMesh);
  podiumFullShell.push(wcMesh);

  const wcRoofGeo = new THREE.ExtrudeGeometry(arcShape, {
    depth: 0.30,
    bevelEnabled: false,
    curveSegments: 42,
  });
  wcRoofGeo.rotateX(-Math.PI / 2);
  const wcRoof = new THREE.Mesh(wcRoofGeo, materials.greenRoof);
  wcRoof.position.set(wc.centerX, podiumData.baseY + wc.height, wc.centerZ);
  wcRoof.receiveShadow = true;
  group.add(wcRoof);
  podiumFullShell.push(wcRoof);

  const wcCopingPts = [];
  for (let s = 0; s <= 36; s++) {
    const a = THREE.MathUtils.lerp(nEnd, nStart + Math.PI * 2, s / 36);
    wcCopingPts.push([
      wc.centerX + Math.cos(a) * wc.outerRadius,
      wc.centerZ - Math.sin(a) * wc.outerRadius,
    ]);
  }
  const wcCopingGroup = new THREE.Group();
  addParapetMetalCoping(
    wcCopingGroup,
    wcCopingPts,
    podiumData.baseY + wc.height + 0.28,
    materials.roofCoping,
    false
  );
  group.add(wcCopingGroup);
  podiumFullShell.push(wcCopingGroup);

  // Dollhouse Cutaway Circular Perimeter Wall for La Senda 850 m² Spa (stopping V-notch arms cleanly at r = 7.4m!)
  const wcCutPts = [
    [wc.centerX + Math.cos(nStart) * 7.4, wc.centerZ - Math.sin(nStart) * 7.4],
    [wc.centerX + Math.cos(nEnd) * 7.4, wc.centerZ - Math.sin(nEnd) * 7.4],
    ...wcCopingPts,
    [wc.centerX + Math.cos(nStart) * 7.4, wc.centerZ - Math.sin(nStart) * 7.4],
  ];
  const wellnessCutawayGroup = buildHollowPerimeterCutawayWall(
    wcCutPts,
    1.95,
    3.20,
    0.38,
    materials.stoneBox,
    cutCapMat,
    [
      // NE entrance threshold from the sunlit forest-mural corridor into La Senda Spa
      { cx: 6.4, cz: 5.2, radius: 1.95, sillY: 2.16 },
    ]
  );
  wellnessCutawayGroup.visible = false;
  group.add(wellnessCutawayGroup);
  podiumCutawayWalls.push(wellnessCutawayGroup);

  if (wc.collarOuterRadius) {
    const colShape = new THREE.Shape();
    const c0 = nEnd;
    const c1 = THREE.MathUtils.degToRad(wc.collarEndDeg ?? 262);
    colShape.absarc(0, 0, wc.collarOuterRadius, c0, c1, false);
    colShape.absarc(0, 0, wc.outerRadius - 0.3, c1, c0, true);
    colShape.closePath();

    const colGeo = new THREE.ExtrudeGeometry(colShape, {
      depth: wc.collarHeight || 1.45,
      bevelEnabled: false,
      curveSegments: 36,
    });
    colGeo.rotateX(-Math.PI / 2);
    const colMesh = new THREE.Mesh(colGeo, materials.portalConcrete);
    colMesh.position.set(wc.centerX, podiumData.baseY, wc.centerZ);
    colMesh.castShadow = true;
    colMesh.receiveShadow = true;
    group.add(colMesh);

    const colTopY = podiumData.baseY + (wc.collarHeight || 1.45);
    const colCapGeo = new THREE.ExtrudeGeometry(colShape, {
      depth: 0.14,
      bevelEnabled: false,
      curveSegments: 36,
    });
    colCapGeo.rotateX(-Math.PI / 2);
    const colCap = new THREE.Mesh(colCapGeo, materials.balconySlab);
    colCap.position.set(wc.centerX, colTopY, wc.centerZ);
    colCap.receiveShadow = true;
    group.add(colCap);

    const railR = wc.collarOuterRadius - 0.12;
    const railSteps = 20;
    for (let s = 0; s < railSteps; s++) {
      const aA = THREE.MathUtils.lerp(c0, c1, s / railSteps);
      const aB = THREE.MathUtils.lerp(c0, c1, (s + 1) / railSteps);
      const x1 = wc.centerX + Math.cos(aA) * railR;
      const z1 = wc.centerZ - Math.sin(aA) * railR;
      const x2 = wc.centerX + Math.cos(aB) * railR;
      const z2 = wc.centerZ - Math.sin(aB) * railR;
      const sLen = Math.hypot(x2 - x1, z2 - z1);
      const midA = (aA + aB) * 0.5;
      const rotY = midA + Math.PI / 2;

      const fGlass = new THREE.Mesh(
        new THREE.BoxGeometry(sLen, 1.02, 0.05),
        materials.frostedGlass
      );
      fGlass.position.set((x1 + x2) * 0.5, colTopY + 0.64, (z1 + z2) * 0.5);
      fGlass.rotation.y = rotY;
      group.add(fGlass);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.06, 0.07), materials.darkTrim);
      post.position.set(x1, colTopY + 0.66, z1);
      post.rotation.y = rotY;
      group.add(post);
    }
  }

  // Curved Panoramic SW Wellness Windows (showing warm sheer-curtained Ruheraum & Fitness amber glow!)
  const wcWindowsFullGroup = new THREE.Group();
  const spaAmberWindowGlowMat = new THREE.MeshStandardMaterial({
    color: '#2f2922',
    emissive: '#d8b482',
    emissiveIntensity: 0.28,
    roughness: 0.85,
  });
  if (wc.glassStartDeg !== undefined && wc.glassEndDeg !== undefined) {
    const gStart = THREE.MathUtils.degToRad(wc.glassStartDeg);
    const gEnd = THREE.MathUtils.degToRad(wc.glassEndDeg);
    const glassR = wc.outerRadius + 0.08;
    const steps = 18;

    for (let s = 0; s < steps; s++) {
      const aA = THREE.MathUtils.lerp(gStart, gEnd, s / steps);
      const aB = THREE.MathUtils.lerp(gStart, gEnd, (s + 1) / steps);
      const x1 = wc.centerX + Math.cos(aA) * glassR;
      const z1 = wc.centerZ - Math.sin(aA) * glassR;
      const x2 = wc.centerX + Math.cos(aB) * glassR;
      const z2 = wc.centerZ - Math.sin(aB) * glassR;
      const segLen = Math.hypot(x2 - x1, z2 - z1);
      const midA = (aA + aB) * 0.5;
      const rotY = midA + Math.PI / 2;

      const glowSeg = new THREE.Mesh(new THREE.PlaneGeometry(segLen, 2.75), spaAmberWindowGlowMat);
      glowSeg.position.set((x1 + x2) * 0.5, podiumData.baseY + 2.45, (z1 + z2) * 0.5);
      glowSeg.rotation.y = rotY;
      wcWindowsFullGroup.add(glowSeg);

      const glassSeg = new THREE.Mesh(
        new THREE.PlaneGeometry(segLen + 0.04, 2.8),
        materials.glass
      );
      glassSeg.position.set(
        (x1 + x2) * 0.5 + Math.cos(midA) * 0.04,
        podiumData.baseY + 2.45,
        (z1 + z2) * 0.5 - Math.sin(midA) * 0.04
      );
      glassSeg.rotation.y = rotY;
      wcWindowsFullGroup.add(glassSeg);

      const mul = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.85, 0.12), materials.darkTrim);
      mul.position.set(x1, podiumData.baseY + 2.45, z1);
      mul.rotation.y = rotY;
      wcWindowsFullGroup.add(mul);
    }
  }
  group.add(wcWindowsFullGroup);
  podiumFullShell.push(wcWindowsFullGroup);

  if (wc.ventTowers) {
    const ventGroup = new THREE.Group();
    for (const vt of wc.ventTowers) {
      const stack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.56, 2.75, 16),
        materials.silverMetal
      );
      stack.position.set(vt.x, podiumData.baseY + 1.38, vt.z);
      stack.castShadow = true;
      ventGroup.add(stack);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.62, 0.14, 16),
        materials.darkTrim
      );
      cap.position.set(vt.x, podiumData.baseY + 2.78, vt.z);
      ventGroup.add(cap);
    }
    group.add(ventGroup);
    podiumFullShell.push(ventGroup);
  }

  // --- SEAMLESS 2-LANE CURVED TIEFGARAGE RAMP, DUAL V-BARRIERS, HEADHOUSE & ENCLOSED TUNNEL ---
  let tgExteriorGroup = null;
  if (podiumData.tiefgarage) {
    const tgBuilt = buildExteriorTiefgarageEntrance(podiumData.tiefgarage, materials, palette);
    group.add(tgBuilt.group);
    tgExteriorGroup = tgBuilt.group;
    if (tgBuilt.tunnelCeilingGroup) {
      podiumFullShell.push(tgBuilt.tunnelCeilingGroup);
    }
  }

  // --- CORTEN-STEEL PEAKS PLACE MONUMENT, SCULPTED SHRUBS & RESORT FLAGS ---
  const ww = podiumData.welcomeWall;
  if (ww.cortenCenter) {
    const cortenMat = new THREE.MeshStandardMaterial({
      map: createCortenSignTexture(),
      roughness: 0.80,
    });
    const gravelBase = new THREE.Mesh(
      new THREE.BoxGeometry(ww.cortenLength + 1.1, 0.09, 1.35),
      new THREE.MeshStandardMaterial({ color: '#d6d4ce', roughness: 0.9 })
    );
    gravelBase.position.set(ww.cortenCenter[0], 0.045, ww.cortenCenter[1]);
    gravelBase.rotation.y = THREE.MathUtils.degToRad(ww.cortenYawDeg || 0);
    group.add(gravelBase);

    const monument = new THREE.Mesh(
      new THREE.BoxGeometry(ww.cortenLength, ww.height, ww.thickness),
      cortenMat
    );
    monument.position.set(ww.cortenCenter[0], ww.height * 0.5, ww.cortenCenter[1]);
    monument.rotation.y = THREE.MathUtils.degToRad(ww.cortenYawDeg || 0);
    monument.castShadow = true;
    monument.receiveShadow = true;
    group.add(monument);
  }

  if (ww.shrubs) {
    const shrubMat = new THREE.MeshStandardMaterial({ color: '#2b472b', roughness: 0.88 });
    for (const sh of ww.shrubs) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.66, 1), shrubMat);
      bush.scale.set(1.1, 0.82, 1.1);
      bush.position.set(sh.x, 0.52, sh.z);
      bush.castShadow = true;
      group.add(bush);
    }
  }

  for (const flag of ww.flags) {
    const fh = flag.height || 5.6;
    const fGroup = new THREE.Group();
    fGroup.position.set(flag.x, 0, flag.z);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, fh, 6), poleMat);
    mast.position.y = fh * 0.5;
    fGroup.add(mast);

    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, fh * 0.54),
      new THREE.MeshStandardMaterial({
        color: flag.color,
        roughness: 0.58,
        side: THREE.DoubleSide,
      })
    );
    banner.position.set(0.41, fh * 0.66, 0);
    banner.castShadow = true;
    fGroup.add(banner);
    group.add(fGroup);
  }

  // --- SHELTERED ZG FAN-COBBLESTONE WALKWAY, ROTHLIN MAILBOX BANK & 3 STONE BOWLS ON STUMPS ---
  if (podiumData.mailboxAlcove) {
    const maGroup = new THREE.Group();
    group.add(maGroup);
    aboveGroundSurfaceProps.push(maGroup);
    const ma = podiumData.mailboxAlcove;

    const cobbleShape = new THREE.Shape();
    ma.cobbleOutline.forEach(([x, z], idx) => {
      if (idx === 0) cobbleShape.moveTo(x, -z);
      else cobbleShape.lineTo(x, -z);
    });
    cobbleShape.closePath();
    const cobbleGeo = new THREE.ShapeGeometry(cobbleShape);
    cobbleGeo.rotateX(-Math.PI / 2);
    const cobbleMesh = new THREE.Mesh(cobbleGeo, materials.cobble);
    cobbleMesh.position.y = podiumData.baseY + 0.056;
    cobbleMesh.receiveShadow = true;
    maGroup.add(cobbleMesh);

    const mbCfg = ma.mailboxBank;
    const mailboxTex = createMailboxPanelTexture();
    const mbHousingMat = new THREE.MeshStandardMaterial({
      color: '#b8ac96',
      roughness: 0.42,
      metalness: 0.40,
    });
    const mbFaceMat = new THREE.MeshStandardMaterial({
      map: mailboxTex,
      roughness: 0.42,
      metalness: 0.36,
    });
    const mbBank = new THREE.Mesh(
      new THREE.BoxGeometry(2.26, 1.14, 0.22),
      [mbHousingMat, mbHousingMat, mbHousingMat, mbHousingMat, mbFaceMat, mbHousingMat]
    );
    mbBank.position.set(...mbCfg.pos);
    mbBank.rotation.y = THREE.MathUtils.degToRad(mbCfg.yawDeg);
    mbBank.castShadow = true;
    maGroup.add(mbBank);

    if (ma.planterRightPts) {
      const pts = ma.planterRightPts;
      const greenFenceMat = new THREE.MeshStandardMaterial({ color: '#1b4f3a', roughness: 0.85 });
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, z1] = pts[i];
        const [x2, z2] = pts[i + 1];
        const len = Math.hypot(x2 - x1, z2 - z1);
        const angle = Math.atan2(-(z2 - z1), x2 - x1);
        const mx = (x1 + x2) * 0.5;
        const mz = (z1 + z2) * 0.5;

        const curb = new THREE.Mesh(
          new THREE.BoxGeometry(len + 0.25, 0.28, 0.46),
          materials.stoneBox
        );
        curb.position.set(mx + 0.14, podiumData.baseY + 0.16, mz);
        curb.rotation.y = angle;
        curb.castShadow = true;
        maGroup.add(curb);

        const fence = new THREE.Mesh(
          new THREE.BoxGeometry(len + 0.25, 1.10, 0.10),
          greenFenceMat
        );
        fence.position.set(mx + 0.68, podiumData.baseY + 0.62, mz);
        fence.rotation.y = angle;
        maGroup.add(fence);
      }

      const bowlMat = new THREE.MeshStandardMaterial({ color: '#c4b8a6', roughness: 0.72 });
      const stumpMat = new THREE.MeshStandardMaterial({ color: '#6b4f3a', roughness: 0.90 });
      const shrubMat = new THREE.MeshStandardMaterial({ color: '#345530', roughness: 0.88 });
      for (const b of ma.bowlPositions || []) {
        const stump = new THREE.Mesh(
          new THREE.CylinderGeometry(b.r * 0.54, b.r * 0.62, b.h, 10),
          stumpMat
        );
        stump.position.set(b.x, podiumData.baseY + b.h * 0.5 + 0.08, b.z);
        stump.castShadow = true;
        maGroup.add(stump);

        const bowl = new THREE.Mesh(
          new THREE.CylinderGeometry(b.r, b.r * 0.50, 0.24, 16),
          bowlMat
        );
        bowl.position.set(b.x, podiumData.baseY + b.h + 0.18, b.z);
        bowl.castShadow = true;
        maGroup.add(bowl);
      }

      for (const [cx, cz] of ma.shrubPositions || []) {
        const shrub = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.25, 8), shrubMat);
        shrub.position.set(cx + 0.18, podiumData.baseY + 0.72, cz);
        shrub.castShadow = true;
        maGroup.add(shrub);
      }
    }
  }

  // --- SURVEYED EAST BIKE & UTILITY PAVILION IN FRONT OF HAUS H ---
  const ep = podiumData.eastPavilion;
  const epGroup = new THREE.Group();
  epGroup.position.set(...ep.position);
  epGroup.rotation.y = THREE.MathUtils.degToRad(ep.yawDeg);
  const [ew, eh, ed] = ep.size;

  const epRoof = new THREE.Mesh(
    new THREE.BoxGeometry(ew + 0.35, 0.22, ed + 0.4),
    materials.roofCoping
  );
  epRoof.position.y = eh;
  epRoof.castShadow = true;
  addEdgeLines(epRoof, palette.schematicEdgeLine, edgeOpacity);
  epGroup.add(epRoof);

  const epCore = new THREE.Mesh(
    new THREE.BoxGeometry(ew - 0.25, eh - 0.12, ed - 0.85),
    materials.portalConcrete
  );
  epCore.position.set(0, (eh - 0.12) * 0.5, -0.35);
  epCore.castShadow = true;
  epCore.receiveShadow = true;
  epGroup.add(epCore);

  for (const [px, pz] of [
    [-ew * 0.47, ed * 0.45],
    [ew * 0.47, ed * 0.45],
  ]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, eh, 0.14), materials.silverMetal);
    col.position.set(px, eh * 0.5, pz);
    col.castShadow = true;
    epGroup.add(col);
  }

  group.add(epGroup);

  return {
    group,
    cutawayTargets: {
      podiumFullShell,
      podiumCutawayWalls,
      aboveGroundSurfaceProps,
      tgExteriorGroup,
    },
  };
}

/**
 * Builds a hollow waist-high Dollhouse Cutaway Perimeter Wall Ring along a polyline,
 * complete with crisp architectural stone cut-plane caps and doorway threshold cutouts.
 */
function buildHollowPerimeterCutawayWall(
  polylinePts,
  yBot,
  yTop,
  thickness,
  wallMat,
  capMat,
  doorOpenings = []
) {
  const g = new THREE.Group();
  for (let i = 0; i < polylinePts.length - 1; i++) {
    const [x1, z1] = polylinePts[i];
    const [x2, z2] = polylinePts[i + 1];
    const totalLen = Math.hypot(x2 - x1, z2 - z1);
    if (totalLen < 0.08) continue;

    // Subdivide segments longer than 1.6m so circular doorway cutouts align accurately
    const subCount = Math.max(1, Math.ceil(totalLen / 1.5));
    const yaw = Math.atan2(-(z2 - z1), x2 - x1);
    // Inward normal offset so outer face sits flush with original footprint
    const nx = -(z2 - z1) / totalLen;
    const nz = (x2 - x1) / totalLen;

    for (let s = 0; s < subCount; s++) {
      const t0 = s / subCount;
      const t1 = (s + 1) / subCount;
      const mx = THREE.MathUtils.lerp(x1, x2, (t0 + t1) * 0.5) - nx * (thickness * 0.45);
      const mz = THREE.MathUtils.lerp(z1, z2, (t0 + t1) * 0.5) - nz * (thickness * 0.45);
      const segLen = totalLen / subCount + 0.04;

      let localTop = yTop;
      for (const op of doorOpenings) {
        if (Math.hypot(mx - op.cx, mz - op.cz) < op.radius) {
          localTop = Math.min(localTop, op.sillY);
        }
      }
      const h = localTop - yBot;
      if (h <= 0.05) continue;

      const wallSeg = new THREE.Mesh(
        new THREE.BoxGeometry(segLen, h, thickness),
        wallMat
      );
      wallSeg.position.set(mx, yBot + h * 0.5, mz);
      wallSeg.rotation.y = yaw;
      wallSeg.castShadow = true;
      wallSeg.receiveShadow = true;
      g.add(wallSeg);

      if (localTop >= yTop - 0.02) {
        const capSeg = new THREE.Mesh(
          new THREE.BoxGeometry(segLen + 0.02, 0.055, thickness + 0.04),
          capMat
        );
        capSeg.position.set(mx, localTop + 0.028, mz);
        capSeg.rotation.y = yaw;
        g.add(capSeg);
      }
    }
  }
  return g;
}

/**
 * Lofts a watertight, outward-normal 3D beam BufferGeometry along a CatmullRomCurve3 spline.
 * Lateral offsets are measured along driver's Right normal (+lat = Right / North, -lat = Left / South).
 */
function createLoftedSplineBeamGeometry(curve, { uStart = 0, uEnd = 1, steps = 40, profileFn }) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const rings = [];
  let arcDist = 0;
  let prevPt = null;

  for (let i = 0; i <= steps; i++) {
    const u = THREE.MathUtils.lerp(uStart, uEnd, i / steps);
    const pt = curve.getPoint(u);
    if (prevPt) arcDist += pt.distanceTo(prevPt);
    prevPt = pt;

    const tan = curve.getTangent(u);
    let fx = tan.x;
    let fz = tan.z;
    const fLen = Math.hypot(fx, fz) || 1;
    fx /= fLen;
    fz /= fLen;

    // Driver's right-hand horizontal normal: R = F x Up = (-fz, 0, fx)
    const rx = -fz;
    const rz = fx;

    const { latLeft, latRight, yTopLeft, yTopRight, yBot } = profileFn(u, pt, arcDist);
    const yTL = yTopLeft !== undefined ? yTopLeft : pt.y;
    const yTR = yTopRight !== undefined ? yTopRight : yTL;

    rings.push({
      arc: arcDist,
      w: Math.abs(latRight - latLeft),
      hL: Math.abs(yTL - yBot),
      hR: Math.abs(yTR - yBot),
      TL: [pt.x + rx * latLeft, yTL, pt.z + rz * latLeft],
      TR: [pt.x + rx * latRight, yTR, pt.z + rz * latRight],
      BR: [pt.x + rx * latRight, yBot, pt.z + rz * latRight],
      BL: [pt.x + rx * latLeft, yBot, pt.z + rz * latLeft],
    });
  }

  const pushQuad = (p0, p1, p2, p3, uv0, uv1, uv2, uv3) => {
    const base = positions.length / 3;
    positions.push(...p0, ...p1, ...p2, ...p3);
    uvs.push(...uv0, ...uv1, ...uv2, ...uv3);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  for (let i = 0; i < steps; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    const s0 = r0.arc * 0.25;
    const s1 = r1.arc * 0.25;
    const wUV = r0.w * 0.25;

    // Top (+Y)
    pushQuad(r0.TL, r0.TR, r1.TR, r1.TL, [0, s0], [wUV, s0], [wUV, s1], [0, s1]);
    // Bottom (-Y)
    pushQuad(r0.BL, r1.BR, r0.BR, r1.BL, [0, s0], [wUV, s1], [wUV, s0], [0, s1]);
    // Wait: fix Bottom quad winding -> (BL0, BL1, BR1, BR0) gives (BL1-BL0)x(BR1-BL0) = -F x (R-F) = -Y!
    const bIdx = indices.length - 6;
    const bBase = positions.length / 3 - 4;
    // Replace bottom vertices cleanly in CCW order (BL0, BL1, BR1, BR0):
    positions.splice(positions.length - 12, 12, ...r0.BL, ...r1.BL, ...r1.BR, ...r0.BR);
    uvs.splice(uvs.length - 8, 8, 0, s0, 0, s1, wUV, s1, wUV, s0);
    indices.splice(bIdx, 6, bBase, bBase + 1, bBase + 2, bBase, bBase + 2, bBase + 3);

    // Right (+R)
    pushQuad(
      r0.TR,
      r0.BR,
      r1.BR,
      r1.TR,
      [s0, r0.hR * 0.25],
      [s0, 0],
      [s1, 0],
      [s1, r1.hR * 0.25]
    );
    // Left (-R)
    pushQuad(
      r0.TL,
      r1.TL,
      r1.BL,
      r0.BL,
      [s0, r0.hL * 0.25],
      [s1, r1.hL * 0.25],
      [s1, 0],
      [s0, 0]
    );
  }

  // Start cap (uStart, -F) & End cap (uEnd, +F)
  const first = rings[0];
  pushQuad(first.TL, first.BL, first.BR, first.TR, [0, 1], [0, 0], [1, 0], [1, 1]);
  const last = rings[rings.length - 1];
  pushQuad(last.TL, last.TR, last.BR, last.BL, [0, 1], [1, 1], [1, 0], [0, 0]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the photo-accurate 2-lane curved Tiefgarage entrance (videos 17.11.21 59.1s-59.5s):
 * - Smooth spline-lofted 2-lane asphalt ramp (zero jagged boxes, zero grass/sky gaps!)
 * - Continuous curved Sichtbeton retaining walls + curved North glass balustrade
 * - Solid paved upper terrace roof behind the portal glass balustrade back to the Valser-stone wall
 * - Centered barrier median island with yellow bollard, snow pole, Salto reader & dual V-raised barriers
 * - Panelized Sichtbeton stairwell headhouse with chamfered glazed corner & red snow marker pole
 * - Enclosed LED-lit 3D underground concrete tunnel chamber behind the portal so normal Hotel View
 *   never shows sky or grass inside the garage opening!
 */
function buildExteriorTiefgarageEntrance(tg, materials, palette) {
  const g = new THREE.Group();
  g.name = 'TiefgarageExteriorEntrance';

  const rampAsphaltMat = new THREE.MeshStandardMaterial({
    color: '#383c42',
    roughness: 0.88,
  });
  const wallMat = materials.portalConcrete;
  const darkTunnelMat = new THREE.MeshStandardMaterial({
    color: '#4a4d52',
    roughness: 0.90,
  });
  const w = tg.rampWidth || 5.75;
  const halfW = w * 0.5; // 2.875 m

  const splinePts = (tg.rampCenterline || []).map((p) => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(splinePts, false, 'centripetal', 0.5);

  // 1. Continuous curved 2-lane asphalt roadbed slab (u = 0..1, tucked 0.25m deep inside both concrete walls!)
  const rampRoadGeo = createLoftedSplineBeamGeometry(curve, {
    uStart: 0.0,
    uEnd: 1.0,
    steps: 48,
    profileFn: (_u, pt) => ({
      latLeft: -halfW - 0.25,
      latRight: halfW + 0.25,
      yTopLeft: pt.y,
      yTopRight: pt.y,
      yBot: pt.y - 0.30,
    }),
  });
  const rampRoadMesh = new THREE.Mesh(rampRoadGeo, rampAsphaltMat);
  rampRoadMesh.receiveShadow = true;
  g.add(rampRoadMesh);

  // Crisp white dashed center lane divider separating Right Entry & Left Exit lanes!
  const laneLineMat = new THREE.MeshBasicMaterial({ color: '#e2e8f0' });
  for (let d = 0; d < 9; d++) {
    const u0 = 0.16 + d * 0.085;
    const u1 = u0 + 0.045;
    if (u1 > 0.96) break;
    const dashGeo = createLoftedSplineBeamGeometry(curve, {
      uStart: u0,
      uEnd: u1,
      steps: 3,
      profileFn: (_u, pt) => ({
        latLeft: -0.06,
        latRight: 0.06,
        yTopLeft: pt.y + 0.012,
        yTopRight: pt.y + 0.012,
        yBot: pt.y,
      }),
    });
    g.add(new THREE.Mesh(dashGeo, laneLineMat));
  }

  // 2. Smooth Curved Right (North / Terrace side, +lat) Sichtbeton Retaining Wall + Curved Glass Balustrade
  const northTopFn = (u) => THREE.MathUtils.lerp(0.38, 0.96, THREE.MathUtils.smoothstep(u, 0.01, 0.14));
  const northWallGeo = createLoftedSplineBeamGeometry(curve, {
    uStart: 0.015,
    uEnd: 0.66,
    steps: 32,
    profileFn: (u) => ({
      latLeft: halfW,
      latRight: halfW + 0.485,
      yTopLeft: northTopFn(u),
      yTopRight: northTopFn(u),
      yBot: -3.28,
    }),
  });
  const northWall = new THREE.Mesh(northWallGeo, wallMat);
  northWall.castShadow = true;
  northWall.receiveShadow = true;
  g.add(northWall);

  const northGlassGeo = createLoftedSplineBeamGeometry(curve, {
    uStart: 0.02,
    uEnd: 0.645,
    steps: 30,
    profileFn: (u) => {
      const base = northTopFn(u);
      return {
        latLeft: halfW + 0.21,
        latRight: halfW + 0.26,
        yTopLeft: base + 0.96,
        yTopRight: base + 0.96,
        yBot: base - 0.02,
      };
    },
  });
  const northGlass = new THREE.Mesh(northGlassGeo, materials.clearDoorGlass);
  g.add(northGlass);

  // Dark steel balustrade posts along the curved North retaining wall
  for (let p = 0; p <= 8; p++) {
    const u = THREE.MathUtils.lerp(0.025, 0.635, p / 8);
    const pt = curve.getPoint(u);
    const tan = curve.getTangent(u);
    const fLen = Math.hypot(tan.x, tan.z) || 1;
    const rx = -tan.z / fLen;
    const rz = tan.x / fLen;
    const yaw = Math.atan2(-tan.z, tan.x);
    const base = northTopFn(u);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.00, 0.065), materials.darkTrim);
    post.position.set(
      pt.x + rx * (halfW + 0.235),
      base + 0.48,
      pt.z + rz * (halfW + 0.235)
    );
    post.rotation.y = yaw;
    g.add(post);
  }

  // 3. Smooth Curved Left (South / Headhouse side, -lat) Sichtbeton Retaining Wall
  const southTopFn = (u) => THREE.MathUtils.lerp(0.32, 0.84, THREE.MathUtils.smoothstep(u, 0.01, 0.14));
  const southWallGeo = createLoftedSplineBeamGeometry(curve, {
    uStart: 0.015,
    uEnd: 0.66,
    steps: 32,
    profileFn: (u) => ({
      latLeft: -halfW - 0.485,
      latRight: -halfW,
      yTopLeft: southTopFn(u),
      yTopRight: southTopFn(u),
      yBot: -3.28,
    }),
  });
  const southWall = new THREE.Mesh(southWallGeo, wallMat);
  southWall.castShadow = true;
  southWall.receiveShadow = true;
  g.add(southWall);

  // 4. Watertight Enclosed 3D Underground Concrete Tunnel Chamber behind the Portal (u = 0.63 .. 1.00)
  // Inner side walls stay visible in both modes; ceiling slab hides in Cutaway mode!
  for (const [l0, l1] of [
    [-halfW - 0.55, -halfW],
    [halfW, halfW + 0.55],
  ]) {
    const tWallGeo = createLoftedSplineBeamGeometry(curve, {
      uStart: 0.63,
      uEnd: 1.0,
      steps: 18,
      profileFn: () => ({
        latLeft: l0,
        latRight: l1,
        yTopLeft: 0.08,
        yTopRight: 0.08,
        yBot: -3.28,
      }),
    });
    const tWall = new THREE.Mesh(tWallGeo, darkTunnelMat);
    tWall.receiveShadow = true;
    g.add(tWall);
  }

  // Tunnel Ceiling & Rear Sight-Blocker Group (active in Exterior mode so portal never shows skyDome;
  // hidden in Cutaway mode so the outdoor curved ramp opens seamlessly onto Floor -1!)
  const tunnelCeilingGroup = new THREE.Group();
  tunnelCeilingGroup.name = 'TiefgarageTunnelCeiling';

  const endPt = curve.getPoint(1.0);
  const floor1Apron = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 0.25, 11.5),
    rampAsphaltMat
  );
  floor1Apron.position.set(endPt.x + 1.2, -3.12, endPt.z - 2.6);
  floor1Apron.receiveShadow = true;
  tunnelCeilingGroup.add(floor1Apron);

  const sightBackWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 3.35, 12.5),
    darkTunnelMat
  );
  sightBackWall.position.set(13.9, -1.60, 12.2);
  tunnelCeilingGroup.add(sightBackWall);

  const sightNorthWall = new THREE.Mesh(
    new THREE.BoxGeometry(9.5, 3.35, 0.45),
    darkTunnelMat
  );
  sightNorthWall.position.set(18.4, -1.60, 5.8);
  tunnelCeilingGroup.add(sightNorthWall);

  const tCeilGeo = createLoftedSplineBeamGeometry(curve, {
    uStart: 0.70,
    uEnd: 1.0,
    steps: 18,
    profileFn: () => ({
      latLeft: -halfW - 0.55,
      latRight: halfW + 0.55,
      yTopLeft: 0.38,
      yTopRight: 0.38,
      yBot: 0.08,
    }),
  });
  tunnelCeilingGroup.add(new THREE.Mesh(tCeilGeo, darkTunnelMat));

  const apronCeil = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.35, 8.8), darkTunnelMat);
  apronCeil.position.set(16.8, 0.16, 10.2);
  tunnelCeilingGroup.add(apronCeil);

  // Warm glowing linear LED ceiling strip fixtures visible inside the dark portal throat!
  const ledStripMat = new THREE.MeshBasicMaterial({ color: '#fef3c7' });
  for (const uLed of [0.71, 0.80, 0.89, 0.98]) {
    const lp = curve.getPoint(uLed);
    const lt = curve.getTangent(uLed);
    const yaw = Math.atan2(-lt.z, lt.x);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.045, 0.18), ledStripMat);
    strip.position.set(lp.x, -0.03, lp.z);
    strip.rotation.y = yaw;
    tunnelCeilingGroup.add(strip);
  }

  // Solid paved granite upper terrace deck strictly BEHIND the concrete portal lintel face back to the Valser-stone podium wall!
  if (tg.portalRoofTerrace && tg.portalRoofTerrace.length >= 3) {
    const roofDeckGeo = createPlanExtrusion(tg.portalRoofTerrace, 0.18);
    const roofDeck = new THREE.Mesh(roofDeckGeo, materials.cobble);
    roofDeck.position.y = 0.78;
    roofDeck.castShadow = true;
    roofDeck.receiveShadow = true;
    tunnelCeilingGroup.add(roofDeck);
  }
  g.add(tunnelCeilingGroup);

  // 5. Open 3D Fair-Faced Concrete Portal Lintel, Regulatory Sign Row & Green Lane LED (u ≈ 0.64)
  const uPortal = 0.64;
  const pPt = curve.getPoint(uPortal);
  const pTan = curve.getTangent(uPortal);
  // Outward portal face looks back up the ramp (-tangent)
  const portalOutYaw = Math.atan2(-pTan.x, -pTan.z);

  const pGroup = new THREE.Group();
  pGroup.position.set(pPt.x, 0.0, pPt.z);
  pGroup.rotation.y = portalOutYaw;
  const pw = w;

  // Concrete portal headbeam (soffit y = -0.02m, top y = +0.96m -> flush with North retaining wall & roof deck!)
  const headBeam = new THREE.Mesh(new THREE.BoxGeometry(pw + 1.05, 0.98, 1.45), wallMat);
  headBeam.position.set(0, 0.47, -0.52);
  headBeam.castShadow = true;
  headBeam.receiveShadow = true;
  pGroup.add(headBeam);

  for (const side of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.52, 4.24, 1.45), wallMat);
    pier.position.set(side * (pw * 0.5 + 0.25), -1.16, -0.52);
    pier.castShadow = true;
    pier.receiveShadow = true;
    pGroup.add(pier);
  }

  // Regulatory sign strip ("2.1m", "10", "LPG", "P") + Green LED traffic light above Right Entry lane!
  const signPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 0.38),
    new THREE.MeshStandardMaterial({
      map: createGarageSignStripTexture(),
      transparent: true,
      roughness: 0.45,
    })
  );
  signPlane.position.set(-0.65, 0.46, 0.22);
  pGroup.add(signPlane);

  const signalBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.36, 0.10), materials.darkTrim);
  signalBox.position.set(pw * 0.26, 0.46, 0.22);
  pGroup.add(signalBox);

  const greenLed = new THREE.Mesh(
    new THREE.CircleGeometry(0.072, 14),
    new THREE.MeshBasicMaterial({ color: '#22c55e' })
  );
  greenLed.position.set(pw * 0.26, 0.46, 0.28);
  pGroup.add(greenLed);

  // Continuous glass guard balustrade across the top of the portal lintel + steel posts
  const portalGlass = new THREE.Mesh(
    new THREE.BoxGeometry(pw + 0.96, 0.96, 0.05),
    materials.clearDoorGlass
  );
  portalGlass.position.set(0, 1.44, 0.12);
  pGroup.add(portalGlass);

  for (let px = -pw * 0.5 - 0.42; px <= pw * 0.5 + 0.45; px += (pw + 0.84) / 4) {
    const pPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.00, 0.065), materials.darkTrim);
    pPost.position.set(px, 1.46, 0.12);
    pGroup.add(pPost);
  }
  g.add(pGroup);

  // 6. Centered 2-Lane Median Barrier Island: Yellow Bollard, Red Snow Pole, Salto Reader & Dual V-Raised Barriers!
  // (Exact match to video 17.11.21 frames 59.10s & 59.40s!)
  const uIsland = 0.13;
  const bPt = curve.getPoint(uIsland);
  const bTan = curve.getTangent(uIsland);
  const islandYaw = Math.atan2(-bTan.z, bTan.x);

  const bGroup = new THREE.Group();
  bGroup.position.set(bPt.x, bPt.y, bPt.z);
  bGroup.rotation.y = islandYaw;

  // Rounded concrete median curb island (length 3.35m along ramp, width 0.56m centered between lanes)
  const curb = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.20, 0.56), wallMat);
  curb.position.set(0.15, 0.08, 0);
  curb.castShadow = true;
  curb.receiveShadow = true;
  bGroup.add(curb);

  const noseCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.20, 16), wallMat);
  noseCyl.position.set(-1.52, 0.08, 0);
  bGroup.add(noseCyl);

  // Bright yellow steel crash-protection bollard at the front nose of the median island (59.10s!)
  const yellowBollard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 1.04, 14),
    new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.35, metalness: 0.2 })
  );
  yellowBollard.position.set(-1.42, 0.60, 0.05);
  yellowBollard.castShadow = true;
  bGroup.add(yellowBollard);

  // Tall thin orange-red winter snow marker pole beside the yellow bollard (59.10s!)
  const snowPoleMat = new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.38 });
  const medianSnowPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 1.62, 8),
    snowPoleMat
  );
  medianSnowPole.position.set(-1.50, 0.89, -0.10);
  bGroup.add(medianSnowPole);

  // Silver/anthracite Salto RFID keycard & ticket reader column
  const readerCol = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 1.18, 0.26),
    materials.silverMetal
  );
  readerCol.position.set(-0.72, 0.67, 0.08);
  readerCol.castShadow = true;
  bGroup.add(readerCol);

  const readerFace = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.38, 0.20),
    materials.darkTrim
  );
  readerFace.position.set(-0.72, 0.96, 0.11);
  bGroup.add(readerFace);

  // Two motorized barrier pedestals + Dual V-raised white/red striped barrier arms (Right Entry + Left Exit!)
  const whiteArmMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.32 });
  const redStripeMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.38 });

  const addBarrierUnit = (localX, localZ, sideSign, raiseDeg) => {
    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 1.04, 0.28),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.42, metalness: 0.35 })
    );
    ped.position.set(localX, 0.60, localZ);
    ped.castShadow = true;
    bGroup.add(ped);

    const pedCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.30), materials.darkTrim);
    pedCap.position.set(localX, 1.14, localZ);
    bGroup.add(pedCap);

    // Pivot at top of pedestal; arm extends across +Z (Right Entry) or -Z (Left Exit) raised in a V!
    const pivot = new THREE.Group();
    pivot.position.set(localX, 0.98, localZ + sideSign * 0.14);
    pivot.rotation.x = -sideSign * THREE.MathUtils.degToRad(raiseDeg);

    const armLen = 2.38;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, armLen), whiteArmMat);
    arm.position.set(0, 0, sideSign * (armLen * 0.5));
    arm.castShadow = true;
    pivot.add(arm);

    for (const dOff of [0.48, 1.12, 1.76, 2.24]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.085, 0.26), redStripeMat);
      band.position.set(0, 0, sideSign * dOff);
      pivot.add(band);
    }
    bGroup.add(pivot);
  };

  // Right Entry barrier (+Z local when heading +X along spline) & Left Exit barrier (-Z local), raised in iconic V!
  addBarrierUnit(0.28, 0.11, 1, 46);
  addBarrierUnit(0.88, -0.11, -1, 50);

  g.add(bGroup);

  // 7. Photo-Accurate Panelized Sichtbeton Garage Stairwell Headhouse + Corner Red Snow Pole (59.10s & front photo!)
  if (tg.stairHeadhouse) {
    const sh = new THREE.Group();
    sh.position.set(...tg.stairHeadhouse.pos);
    sh.rotation.y = THREE.MathUtils.degToRad(tg.stairHeadhouse.yawDeg || 19);

    // Main panelized concrete enclosure overlapping flush against the South ramp retaining wall (zero gap!)
    const shFootprint = [
      [-2.15, -0.96],
      [1.45, -0.96],
      [2.10, -0.38],
      [2.10, 0.92],
      [-2.15, 0.92],
    ];
    const shBodyGeo = createPlanExtrusion(shFootprint, 1.86);
    const shBody = new THREE.Mesh(shBodyGeo, wallMat);
    shBody.position.y = -0.12;
    shBody.castShadow = true;
    shBody.receiveShadow = true;
    sh.add(shBody);

    // Overhanging flat architectural concrete roof slab with drip edge (exact match to 59.10s & 59.40s!)
    const roofFootprint = [
      [-2.26, -1.05],
      [1.54, -1.05],
      [2.22, -0.42],
      [2.22, 1.02],
      [-2.26, 1.02],
    ];
    const shRoof = new THREE.Mesh(createPlanExtrusion(roofFootprint, 0.14), materials.roofCoping);
    shRoof.position.y = 1.74;
    shRoof.castShadow = true;
    shRoof.receiveShadow = true;
    sh.add(shRoof);

    // Dark-framed recessed stairwell glass door/window tucked on the chamfered ramp-facing corner
    const cornerDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 1.52, 0.08),
      materials.darkTrim
    );
    cornerDoor.position.set(1.78, 0.84, -0.66);
    cornerDoor.rotation.y = -0.72;
    sh.add(cornerDoor);

    const cornerGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.70, 1.38),
      materials.glass
    );
    cornerGlass.position.set(1.81, 0.84, -0.69);
    cornerGlass.rotation.y = -0.72 + Math.PI;
    sh.add(cornerGlass);

    // Tall red-orange snow marker pole standing right at the front-right concrete corner of the headhouse (59.10s!)
    const cornerSnowPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 1.88, 8),
      snowPoleMat
    );
    cornerSnowPole.position.set(1.62, 0.94, -1.02);
    sh.add(cornerSnowPole);

    g.add(sh);
  }

  return { group: g, tunnelCeilingGroup };
}
