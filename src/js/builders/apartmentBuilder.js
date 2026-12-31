import * as THREE from 'three';
import {
  createOakParquetTexture,
  createTileFloorTexture,
  createTimberFacadeTexture,
  createBalconySlatTexture,
  createConcreteTexture,
  createWoodenPlaqueTexture,
} from '../utils/textures.js';

function makePlanShape(pointsPlan) {
  const shape = new THREE.Shape();
  pointsPlan.forEach(([x, zPlan], idx) => {
    if (idx === 0) shape.moveTo(x, zPlan);
    else shape.lineTo(x, zPlan);
  });
  shape.closePath();
  return shape;
}

function createExtrudedPlan(pointsPlan, height) {
  const shape = makePlanShape(pointsPlan);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createFlatPlan(pointsPlan) {
  const shape = makePlanShape(pointsPlan);
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/**
 * Builds the millimeter-exact 1:100 CAD + 4K video Apartment A4.1 inside `apartmentAnchor`,
 * including the adjacent "4 HAUS A" top-floor elevator landing (video 17.11.41).
 */
export function buildApartment(apartmentData, palette) {
  const root = new THREE.Group();
  root.name = 'ApartmentA41Interior';

  const { wallHeight, slabThickness } = apartmentData.meta;

  const oakTex = createOakParquetTexture(palette.oakFloor);
  const tileTex = createTileFloorTexture(palette.bathroomTile);
  const balconyTileTex = createTileFloorTexture(palette.balconyDeck);
  const plasterExtTex = createTimberFacadeTexture(palette.timberFacade);
  plasterExtTex.repeat.set(0.32, 0.36);
  const concreteFinTex = createConcreteTexture(palette.concreteFinWall, 1.0, 1.0);
  const slabConcreteTex = createConcreteTexture(
    palette.balconySlabConcrete || palette.concreteFinWall,
    0.24,
    0.24
  );
  const balconyMeshTex = createBalconySlatTexture(palette.timberBalconySlat, '#5b462c');

  const mats = {
    slab: new THREE.MeshStandardMaterial({
      map: slabConcreteTex,
      roughness: 0.84,
      metalness: 0.04,
    }),
    oak: new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.62, side: THREE.DoubleSide }),
    tile: new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.55, side: THREE.DoubleSide }),
    balcony: new THREE.MeshStandardMaterial({ map: balconyTileTex, roughness: 0.72, side: THREE.DoubleSide }),
    corridorCarpet: new THREE.MeshStandardMaterial({
      color: palette.corridorCarpet || '#51565e',
      roughness: 0.92,
      side: THREE.DoubleSide,
    }),
    wallInt: new THREE.MeshStandardMaterial({ color: palette.interiorWall, roughness: 0.85 }),
    wallExt: new THREE.MeshStandardMaterial({ map: plasterExtTex, roughness: 0.86 }),
    concreteFin: new THREE.MeshStandardMaterial({ map: concreteFinTex, roughness: 0.84 }),
    tunnelTaupe: new THREE.MeshStandardMaterial({
      color: palette.tunnelWallTaupe || '#9d8c7f',
      roughness: 0.86,
    }),
    wallBathTile: new THREE.MeshStandardMaterial({ color: palette.bathroomWallTile, roughness: 0.65 }),
    wallCap: new THREE.MeshStandardMaterial({ color: palette.exteriorWallCut, roughness: 0.7 }),
    oakFrame: new THREE.MeshStandardMaterial({ color: palette.oakWindowFrame, roughness: 0.65 }),
    lightOakDoor: new THREE.MeshStandardMaterial({
      color: palette.lightOakDoor || '#c7a06e',
      roughness: 0.62,
    }),
    darkFrame: new THREE.MeshStandardMaterial({ color: palette.darkMetalTrim, roughness: 0.45, metalness: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#b8dff5',
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    }),
    mirror: new THREE.MeshStandardMaterial({ color: '#d8e6f2', roughness: 0.06, metalness: 0.88 }),
    woodDoor: new THREE.MeshStandardMaterial({ color: palette.darkOakDoor, roughness: 0.65 }),
    kitchenUpper: new THREE.MeshStandardMaterial({ color: palette.kitchenWood, roughness: 0.65 }),
    kitchenLower: new THREE.MeshStandardMaterial({ color: palette.kitchenLowerWood, roughness: 0.68 }),
    counter: new THREE.MeshStandardMaterial({ color: palette.kitchenCounter, roughness: 0.3, metalness: 0.15 }),
    backsplash: new THREE.MeshStandardMaterial({ color: palette.kitchenBacksplash, roughness: 0.15, metalness: 0.5 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#d4d8dd', roughness: 0.24, metalness: 0.86 }),
    elevatorSteel: new THREE.MeshStandardMaterial({ color: '#b8c0c8', roughness: 0.32, metalness: 0.78 }),
    ceramic: new THREE.MeshStandardMaterial({ color: '#faf9f6', roughness: 0.22 }),
    stoneBasin: new THREE.MeshStandardMaterial({ color: '#9c958a', roughness: 0.8 }),
    sofa: new THREE.MeshStandardMaterial({ color: palette.sofaFabric, roughness: 0.9 }),
    balconySofa: new THREE.MeshStandardMaterial({ color: palette.balconySofaFabric, roughness: 0.88 }),
    blueChair: new THREE.MeshStandardMaterial({ color: palette.diningChairBlue, roughness: 0.6 }),
    mint: new THREE.MeshStandardMaterial({ color: palette.credenzaMint, roughness: 0.55 }),
    sage: new THREE.MeshStandardMaterial({ color: palette.sageCloth, roughness: 0.85 }),
    bedding: new THREE.MeshStandardMaterial({ color: palette.beddingWhite, roughness: 0.85 }),
    frosted: new THREE.MeshStandardMaterial({ color: palette.frostedGlass, roughness: 0.35, metalness: 0.08 }),
    darkWood: new THREE.MeshStandardMaterial({ color: '#6b4c32', roughness: 0.68 }),
    lightWood: new THREE.MeshStandardMaterial({ color: '#b68956', roughness: 0.68 }),
    balconyMesh: new THREE.MeshStandardMaterial({
      map: balconyMeshTex,
      transparent: true,
      alphaTest: 0.22,
      side: THREE.DoubleSide,
      roughness: 0.62,
      metalness: 0.35,
    }),
  };

  // 1. Structural Base Floor Slab (Interior + Skewed Balcony + "4 HAUS A" Elevator Landing)
  root.add(new THREE.Mesh(createExtrudedPlan(apartmentData.interiorOutline, slabThickness), mats.slab));
  root.add(new THREE.Mesh(createExtrudedPlan(apartmentData.balconyPolygon, slabThickness), mats.slab));
  if (apartmentData.corridorLanding) {
    root.add(
      new THREE.Mesh(
        createExtrudedPlan(apartmentData.corridorLanding.polygon, slabThickness),
        mats.slab
      )
    );
  }

  const floorY = slabThickness + 0.015;

  // 2. Room Floor Zones & Hitboxes
  const roomMeshes = [];
  const roomOverlays = new Map();
  const roomLabels = [];

  for (const room of apartmentData.rooms) {
    const floorGeo = createFlatPlan(room.polygon);
    const floorMat = mats[room.floorType] || mats.oak;
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = floorY;
    floorMesh.receiveShadow = true;
    floorMesh.userData = { roomId: room.id, room };
    root.add(floorMesh);
    roomMeshes.push(floorMesh);

    const overlayGeo = createFlatPlan(room.polygon);
    const overlayMat = new THREE.MeshBasicMaterial({
      color: '#e11d48',
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const overlay = new THREE.Mesh(overlayGeo, overlayMat);
    overlay.position.y = floorY + 0.008;
    root.add(overlay);
    roomOverlays.set(room.id, overlay);

    const [lx, lz] = room.labelPos;
    roomLabels.push({
      room,
      localPos: new THREE.Vector3(lx, floorY + 0.35, -lz),
    });
  }

  // 3. CAD-Exact Walls, Concrete Balcony Fin & Oak-Framed Openings
  root.add(buildWalls(apartmentData.walls, wallHeight, floorY, mats));

  // 4. Open West/South Bronze Expanded-Mesh Balcony Railing, Drainage Grate & Downspout
  root.add(buildBalconyRailing(apartmentData.balcony, wallHeight, floorY, mats));

  // 5. "4 HAUS A" Elevator Landing (Stainless Elevator Door & Wooden Mountain Plaque, video 17.11.41)
  if (apartmentData.corridorLanding) {
    root.add(buildCorridorLanding(apartmentData.corridorLanding, wallHeight, floorY, mats));
  }

  // 6. 4K Video-Accurate 3D Furniture & Bathroom/Kitchen Fixtures
  root.add(buildFurniture(apartmentData.furniture, floorY, mats));

  return {
    group: root,
    roomMeshes,
    roomOverlays,
    roomLabels,
    centerLocal: new THREE.Vector3(
      apartmentData.meta.footprintWidth * 0.48,
      floorY + 1.0,
      -apartmentData.meta.footprintDepth * 0.52
    ),
  };
}

function buildCorridorLanding(landing, wallHeight, floorY, mats) {
  const g = new THREE.Group();
  g.name = 'HausA4Landing';

  // Carved mountain wooden plaque "4 HAUS A" mounted on interior South landing wall facing elevator (video 17.11.41 05s)
  const [px, pz] = landing.plaquePos || [8.35, 11.88];
  const plaqueTex = createWoodenPlaqueTexture('4', 'HAUS A');
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.24, 0.03),
    new THREE.MeshStandardMaterial({ map: plaqueTex, transparent: true, roughness: 0.65 })
  );
  plaque.position.set(px, floorY + 1.54, -pz - 0.03);
  g.add(plaque);

  // Stainless-steel Haus A Elevator doors mounted strictly on the INSIDE face of the 0.40m North exterior wall
  // (never protruding beyond z = -16.992, so the rear North facade of Haus A stays 100% flush!)
  const [ex, ez] = landing.elevatorDoorPos || [8.35, 16.51];
  const elevFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 2.14, 0.08),
    mats.darkFrame
  );
  elevFrame.position.set(ex, floorY + 1.07, -ez);
  g.add(elevFrame);

  for (const dx of [-0.25, 0.25]) {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 2.04, 0.05),
      mats.elevatorSteel
    );
    panel.position.set(ex + dx, floorY + 1.02, -ez + 0.03);
    g.add(panel);
  }

  const indicator = new THREE.Mesh(
    new THREE.BoxGeometry(0.10, 0.22, 0.03),
    new THREE.MeshBasicMaterial({ color: '#ef4444' })
  );
  indicator.position.set(ex + 0.68, floorY + 1.75, -ez + 0.03);
  g.add(indicator);

  return g;
}

function buildWalls(walls, wallHeight, floorY, mats) {
  const group = new THREE.Group();
  group.name = 'ApartmentWalls';

  const doorSwingMat = new THREE.LineBasicMaterial({
    color: '#94a3b8',
    transparent: true,
    opacity: 0.5,
  });

  for (const wall of walls) {
    const [x1, z1] = wall.from;
    const [x2, z2] = wall.to;
    const dx = x2 - x1;
    const dz = z2 - z1;
    const totalLen = Math.hypot(dx, dz);
    if (totalLen < 0.01) continue;

    const angle = Math.atan2(dz, dx);
    const wContainer = new THREE.Group();
    wContainer.position.set(x1, floorY, -z1);
    wContainer.rotation.y = angle;
    group.add(wContainer);

    const isBathWall = wall.id === 'wall-baths-divider' || wall.id === 'wall-baths-east';
    const wallMat =
      wall.kind === 'concreteFin'
        ? mats.concreteFin
        : wall.kind === 'exterior'
          ? mats.wallExt
          : isBathWall
            ? mats.wallBathTile
            : mats.wallInt;
    const t = wall.thickness;
    const openings = [...(wall.openings || [])].sort((a, b) => a.start - b.start);

    let cursor = 0;
    const baseWallBottom = wall.kind === 'exterior' ? -0.015 : 0;
    const addSolidSegment = (start, end, bottomY, topY) => {
      const actualBottom = bottomY === 0 ? baseWallBottom : bottomY;
      const len = end - start;
      const h = topY - actualBottom;
      if (len <= 0.005 || h <= 0.005) return;

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, h, t), wallMat);
      mesh.position.set(start + len * 0.5, actualBottom + h * 0.5, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      wContainer.add(mesh);

      if (wall.kind === 'exterior') {
        const innerSideMap = {
          'wall-west': 1,
          'wall-south-living': -1,
          'wall-north-bedrooms': 1,
          'wall-east-living': -1,
          'wall-reduit-south': -1,
          'wall-reduit-east': -1,
          'wall-entrance-step': -1,
          'wall-east-bedrooms': -1,
        };
        const innerSide = innerSideMap[wall.id] ?? 1;
        const liner = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.02, h - 0.02), mats.wallInt);
        liner.position.set(start + len * 0.5, bottomY + h * 0.5, innerSide * (t * 0.5 + 0.003));
        if (innerSide < 0) liner.rotation.y = Math.PI;
        wContainer.add(liner);
      }

      if (Math.abs(topY - wallHeight) < 0.02) {
        const cap = new THREE.Mesh(new THREE.PlaneGeometry(len, t), mats.wallCap);
        cap.rotation.x = -Math.PI / 2;
        cap.position.set(start + len * 0.5, wallHeight + 0.004, 0);
        wContainer.add(cap);
      }
    };

    for (const op of openings) {
      if (op.start > cursor) addSolidSegment(cursor, op.start, 0, wallHeight);

      const opEnd = Math.min(totalLen, op.start + op.width);
      const opW = opEnd - op.start;
      const cx = op.start + opW * 0.5;
      const opTop = op.sill + op.height;

      if (op.sill > 0) addSolidSegment(op.start, opEnd, 0, op.sill);
      if (opTop < wallHeight) addSolidSegment(op.start, opEnd, opTop, wallHeight);

      if (op.type === 'window' || op.type === 'slidingDoor') {
        const frameDepth = Math.min(t * 0.65, 0.16);
        const glass = new THREE.Mesh(
          new THREE.PlaneGeometry(opW - 0.1, op.height - 0.1),
          mats.glass
        );
        glass.position.set(cx, op.sill + op.height * 0.5, 0);
        wContainer.add(glass);

        const sillBar = new THREE.Mesh(
          new THREE.BoxGeometry(opW + 0.04, 0.055, frameDepth + 0.08),
          mats.oakFrame
        );
        sillBar.position.set(cx, op.sill + 0.025, 0);
        wContainer.add(sillBar);

        const valanceH = op.type === 'window' ? 0.16 : 0.08;
        const headBox = new THREE.Mesh(
          new THREE.BoxGeometry(opW + 0.04, valanceH, frameDepth + 0.06),
          mats.oakFrame
        );
        headBox.position.set(cx, opTop - valanceH * 0.5, 0);
        wContainer.add(headBox);

        const mulXs =
          op.panes === 2 ? [op.start + 0.04, cx, opEnd - 0.04] : [op.start + 0.04, opEnd - 0.04];
        for (const mx of mulXs) {
          const mul = new THREE.Mesh(
            new THREE.BoxGeometry(0.065, op.height, frameDepth),
            mats.oakFrame
          );
          mul.position.set(mx, op.sill + op.height * 0.5, 0);
          wContainer.add(mul);
        }
      } else if (op.type === 'door') {
        const doorMat = op.lightOak ? mats.lightOakDoor : mats.woodDoor;
        for (const jx of [op.start + 0.02, opEnd - 0.02]) {
          const jamb = new THREE.Mesh(
            new THREE.BoxGeometry(0.045, op.height, t + 0.03),
            mats.woodDoor
          );
          jamb.position.set(jx, op.height * 0.5, 0);
          wContainer.add(jamb);
        }

        const leafW = opW - 0.06;
        const pivot = new THREE.Group();
        pivot.position.set(op.start + 0.03, 0, 0);
        pivot.rotation.y = THREE.MathUtils.degToRad(op.openAngleDeg ?? 50);

        const leaf = new THREE.Mesh(
          new THREE.BoxGeometry(leafW, op.height - 0.04, 0.045),
          doorMat
        );
        leaf.position.set(leafW * 0.5, (op.height - 0.04) * 0.5, 0);
        leaf.castShadow = true;
        pivot.add(leaf);
        wContainer.add(pivot);

        const swingRad = THREE.MathUtils.degToRad(op.openAngleDeg ?? 50);
        if (Math.abs(swingRad) > 0.05) {
          const arcPts = [];
          for (let i = 0; i <= 12; i++) {
            const a = (swingRad * i) / 12;
            arcPts.push(
              new THREE.Vector3(
                op.start + 0.03 + Math.cos(a) * leafW,
                0.02,
                -Math.sin(a) * leafW
              )
            );
          }
          wContainer.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), doorSwingMat));
        }
      }

      cursor = opEnd;
    }

    if (cursor < totalLen) addSolidSegment(cursor, totalLen, 0, wallHeight);
  }

  return group;
}

function buildBalconyRailing(balconyData, wallHeight, floorY, mats) {
  const group = new THREE.Group();
  const h = balconyData.railingHeight;

  for (const seg of balconyData.edgeSegments) {
    const [x1, z1] = seg.from;
    const [x2, z2] = seg.to;
    const len = Math.hypot(x2 - x1, z2 - z1);
    const angle = Math.atan2(z2 - z1, x2 - x1);

    const panel = new THREE.Mesh(new THREE.PlaneGeometry(len, h - 0.06), mats.balconyMesh);
    panel.position.set((x1 + x2) * 0.5, floorY + (h - 0.06) * 0.5, -(z1 + z2) * 0.5);
    panel.rotation.y = angle;
    panel.castShadow = true;
    group.add(panel);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.042, 0.055), mats.chrome);
    rail.position.set((x1 + x2) * 0.5, floorY + h + 0.02, -(z1 + z2) * 0.5);
    rail.rotation.y = angle;
    group.add(rail);

    const grate = new THREE.Mesh(new THREE.BoxGeometry(len - 0.08, 0.012, 0.14), mats.chrome);
    grate.position.set((x1 + x2) * 0.5, floorY + 0.008, -(z1 + z2) * 0.5);
    grate.rotation.y = angle;
    group.add(grate);
  }

  // Stainless rainwater downspout at SW balcony tip (CAD WallBox 94 & IMG_0627 00:03!)
  if (balconyData.downspoutPos) {
    const [dx, dz] = balconyData.downspoutPos;
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, wallHeight, 10),
      mats.chrome
    );
    pipe.position.set(dx, floorY + wallHeight * 0.5, -dz);
    pipe.castShadow = true;
    group.add(pipe);
  }

  return group;
}

function buildFurniture(items, floorY, mats) {
  const group = new THREE.Group();
  group.name = 'ApartmentFurniture';

  for (const item of items) {
    const fg = new THREE.Group();
    const [px, pz] = item.pos;
    fg.position.set(px, floorY, -pz);
    fg.rotation.y = item.rotY || 0;

    switch (item.type) {
      case 'balconyLShapeSofa': {
        const seatNorth = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.38, 0.84), mats.balconySofa);
        seatNorth.position.set(0.95, 0.21, 0.42);
        seatNorth.castShadow = true;
        fg.add(seatNorth);

        const seatWest = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.38, 1.08), mats.balconySofa);
        seatWest.position.set(0.42, 0.21, 1.38);
        seatWest.castShadow = true;
        fg.add(seatWest);

        const backNorth = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.34, 0.20), mats.balconySofa);
        backNorth.position.set(0.95, 0.54, 0.10);
        fg.add(backNorth);

        const backWest = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.34, 1.92), mats.balconySofa);
        backWest.position.set(0.10, 0.54, 0.96);
        fg.add(backWest);

        const tableTop = new THREE.Mesh(
          new THREE.CylinderGeometry(0.38, 0.38, 0.045, 3),
          mats.lightWood
        );
        tableTop.position.set(1.38, 0.42, 1.36);
        tableTop.rotation.y = 0.4;
        tableTop.castShadow = true;
        fg.add(tableTop);

        const tableLeg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.03, 0.12, 0.40, 8),
          mats.lightWood
        );
        tableLeg.position.set(1.38, 0.20, 1.36);
        fg.add(tableLeg);
        break;
      }

      case 'sideTable': {
        const [w, h, d] = item.size;
        const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), mats.stoneBasin);
        top.position.y = h;
        fg.add(top);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.06), mats.darkFrame);
        leg.position.y = h * 0.5;
        fg.add(leg);
        break;
      }

      case 'slidingPortalTrack': {
        const [w, h, d] = item.size;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), mats.ceramic);
        rail.position.y = h;
        fg.add(rail);
        break;
      }

      case 'kitchenUnit': {
        const [w, h, d] = item.size;
        const base = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.05, d), mats.kitchenLower);
        base.position.y = (h - 0.05) * 0.5;
        base.castShadow = true;
        fg.add(base);

        const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.05, d + 0.02), mats.counter);
        top.position.y = h - 0.025;
        fg.add(top);

        const splash = new THREE.Mesh(new THREE.BoxGeometry(w, 0.62, 0.03), mats.backsplash);
        splash.position.set(0, h + 0.31, -d * 0.5 + 0.02);
        fg.add(splash);

        const stove = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.02, 0.50),
          new THREE.MeshStandardMaterial({ color: '#101214', roughness: 0.2 })
        );
        stove.position.set(-0.42, h + 0.006, 0);
        fg.add(stove);

        const sink = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.02, 0.42), mats.chrome);
        sink.position.set(0.55, h + 0.006, 0);
        fg.add(sink);

        const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 8), mats.chrome);
        tap.position.set(0.55, h + 0.11, -0.18);
        fg.add(tap);

        const upper = new THREE.Mesh(new THREE.BoxGeometry(w, 0.72, 0.38), mats.kitchenUpper);
        upper.position.set(0, 1.88, -d * 0.5 + 0.19);
        upper.castShadow = true;
        fg.add(upper);
        break;
      }

      case 'diningTable': {
        const [w, h, d] = item.size;
        const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.055, d), mats.lightWood);
        top.position.y = h - 0.025;
        top.castShadow = true;
        fg.add(top);

        for (const [lx, lz] of [
          [-w * 0.43, -d * 0.4],
          [w * 0.43, -d * 0.4],
          [-w * 0.43, d * 0.4],
          [w * 0.43, d * 0.4],
        ]) {
          const leg = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, h - 0.05, 0.06),
            mats.lightWood
          );
          leg.position.set(lx, (h - 0.05) * 0.5, lz);
          fg.add(leg);
        }

        const chairSlots = [
          [-0.60, -d * 0.5 - 0.24, 0],
          [0.00, -d * 0.5 - 0.24, 0],
          [0.60, -d * 0.5 - 0.24, 0],
          [-0.60, d * 0.5 + 0.24, Math.PI],
          [0.00, d * 0.5 + 0.24, Math.PI],
          [0.60, d * 0.5 + 0.24, Math.PI],
        ];
        for (const [cx, cz, cr] of chairSlots) {
          const ch = makeChair(mats.lightWood, mats.blueChair);
          ch.position.set(cx, 0, cz);
          ch.rotation.y = cr;
          fg.add(ch);
        }

        for (const pxOff of [-0.45, 0.45]) {
          const shade = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 14), mats.ceramic);
          shade.position.set(pxOff, 1.72, 0);
          fg.add(shade);
        }
        break;
      }

      case 'sofa': {
        const [w, h, d] = item.size;
        const seat = new THREE.Mesh(new THREE.BoxGeometry(w, 0.36, d), mats.sofa);
        seat.position.y = 0.24;
        seat.castShadow = true;
        fg.add(seat);

        const back = new THREE.Mesh(new THREE.BoxGeometry(0.22, h - 0.18, d), mats.sofa);
        back.position.set(-w * 0.5 + 0.11, h * 0.5, 0);
        back.castShadow = true;
        fg.add(back);

        for (const az of [-d * 0.5 + 0.09, d * 0.5 - 0.09]) {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(w, 0.56, 0.16), mats.sofa);
          arm.position.set(0, 0.28, az);
          fg.add(arm);
        }
        break;
      }

      case 'floorLamp': {
        const base = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 0.03, 12),
          mats.darkFrame
        );
        base.position.y = 0.015;
        fg.add(base);
        const pole = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.015, 1.48, 8),
          mats.darkFrame
        );
        pole.position.y = 0.74;
        fg.add(pole);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.08), mats.darkFrame);
        head.position.set(0.05, 1.48, 0);
        fg.add(head);
        break;
      }

      case 'sageCabinetBench': {
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.95), mats.sage);
        cab.position.set(0, 0.27, -0.35);
        cab.castShadow = true;
        fg.add(cab);

        const bench = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.55), mats.darkFrame);
        bench.position.set(0.02, 0.22, 0.42);
        fg.add(bench);
        break;
      }

      case 'openBookcase': {
        const [w, h, d] = item.size;
        for (const sz of [-d * 0.48, d * 0.48]) {
          for (const sx of [-w * 0.45, w * 0.45]) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.025, h, 0.025), mats.darkFrame);
            post.position.set(sx, h * 0.5, sz);
            fg.add(post);
          }
        }
        for (let s = 0; s < 4; s++) {
          const shelf = new THREE.Mesh(new THREE.BoxGeometry(w, 0.025, d), mats.darkWood);
          shelf.position.y = 0.12 + s * 0.48;
          fg.add(shelf);
        }
        break;
      }

      case 'mintCredenza': {
        const [w, h, d] = item.size;
        const body = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.18, d), mats.mint);
        body.position.y = 0.18 + (h - 0.18) * 0.5;
        body.castShadow = true;
        fg.add(body);

        const micro = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.44), mats.darkFrame);
        micro.position.set(0, h + 0.12, -0.32);
        fg.add(micro);
        break;
      }

      case 'doubleBed':
      case 'twinJoinedBeds': {
        const [w, h, d] = item.size;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), mats.darkWood);
        frame.position.y = 0.14;
        frame.castShadow = true;
        fg.add(frame);

        const headX = item.type === 'doubleBed' ? -w * 0.5 + 0.06 : w * 0.5 - 0.06;
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, d + 0.04), mats.darkWood);
        head.position.set(headX, 0.46, 0);
        head.castShadow = true;
        fg.add(head);

        if (item.type === 'doubleBed') {
          const mat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.24, d - 0.06), mats.bedding);
          mat.position.y = 0.36;
          mat.castShadow = true;
          fg.add(mat);
          for (const pzOff of [-d * 0.24, d * 0.24]) {
            const pil = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.58), mats.bedding);
            pil.position.set(-w * 0.5 + 0.28, 0.51, pzOff);
            fg.add(pil);
          }
        } else {
          for (const pzOff of [-d * 0.25, d * 0.25]) {
            const mat = new THREE.Mesh(
              new THREE.BoxGeometry(w - 0.08, 0.24, d * 0.47),
              mats.bedding
            );
            mat.position.set(0, 0.36, pzOff);
            mat.castShadow = true;
            fg.add(mat);
            const pil = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.55), mats.bedding);
            pil.position.set(w * 0.5 - 0.28, 0.51, pzOff);
            fg.add(pil);
          }
        }
        break;
      }

      case 'barCartNightstand': {
        const ring = new THREE.Mesh(
          new THREE.CylinderGeometry(item.radius, item.radius, 0.04, 14),
          mats.darkFrame
        );
        ring.position.y = item.height;
        fg.add(ring);
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.16, item.height, 10),
          mats.darkFrame
        );
        leg.position.y = item.height * 0.5;
        fg.add(leg);
        break;
      }

      case 'lowShelfBench': {
        const [w, h, d] = item.size;
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.lightWood);
        box.position.y = h * 0.5;
        box.castShadow = true;
        fg.add(box);
        break;
      }

      case 'blackChair': {
        const ch = makeChair(mats.darkFrame, mats.darkFrame);
        fg.add(ch);
        break;
      }

      case 'frostedWardrobe': {
        const [w, h, d] = item.size;
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.frosted);
        box.position.y = h * 0.5;
        box.castShadow = true;
        fg.add(box);
        const edge = new THREE.LineSegments(
          new THREE.EdgesGeometry(box.geometry),
          new THREE.LineBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.45 })
        );
        box.add(edge);
        break;
      }

      case 'entranceCloset': {
        const [w, h, d] = item.size;
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.woodDoor);
        box.position.y = h * 0.5;
        box.castShadow = true;
        fg.add(box);
        for (const hx of [-0.30, -0.05, 0.42]) {
          const handle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.76, 0.03), mats.darkFrame);
          handle.position.set(hx, 1.15, -d * 0.5 - 0.015);
          fg.add(handle);
        }
        break;
      }

      case 'doormat': {
        const [w, h, d] = item.size;
        const mat = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          new THREE.MeshStandardMaterial({ color: '#585c62', roughness: 0.95 })
        );
        mat.position.y = h * 0.5;
        fg.add(mat);
        break;
      }

      case 'coatRack': {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.42, 0.34), mats.darkFrame);
        bench.position.y = 0.21;
        fg.add(bench);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.75, 0.05), mats.darkFrame);
        frame.position.set(0, 0.88, -0.14);
        fg.add(frame);
        break;
      }

      case 'chalkboardFridge': {
        const [w, h, d] = item.size;
        const lower = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.35, d), mats.ceramic);
        lower.position.y = h * 0.175;
        fg.add(lower);
        const upper = new THREE.Mesh(
          new THREE.BoxGeometry(w, h * 0.65, d),
          new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.6 })
        );
        upper.position.y = h * 0.35 + h * 0.325;
        upper.castShadow = true;
        fg.add(upper);
        break;
      }

      case 'laundryShelving': {
        const [w, h, d] = item.size;
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.darkWood);
        box.position.y = h * 0.5;
        box.castShadow = true;
        fg.add(box);
        break;
      }

      case 'bathtub': {
        const [w, h, d] = item.size;
        const outer = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.wallBathTile);
        outer.position.y = h * 0.5;
        outer.castShadow = true;
        fg.add(outer);

        const basin = new THREE.Mesh(
          new THREE.BoxGeometry(w - 0.14, 0.08, d - 0.18),
          mats.ceramic
        );
        basin.position.y = h - 0.02;
        fg.add(basin);
        break;
      }

      case 'showerTray': {
        const [w, h, d] = item.size;
        const tray = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.tile);
        tray.position.y = h * 0.5;
        fg.add(tray);

        const glass = new THREE.Mesh(new THREE.BoxGeometry(0.025, 2.05, d * 0.68), mats.glass);
        glass.position.set(w * 0.5, 1.04, d * 0.16);
        fg.add(glass);

        // Overhead rain shower disc (IMG_0627 00:23)
        const rainHead = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.14, 0.02, 14),
          mats.chrome
        );
        rainHead.position.set(0, 2.15, 0.35);
        fg.add(rainHead);
        break;
      }

      case 'vanity': {
        const [w, h, d] = item.size;
        const cab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.54, d), mats.lightWood);
        cab.position.y = 0.52;
        cab.castShadow = true;
        fg.add(cab);

        const basin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.15, 0.15, 10),
          mats.stoneBasin
        );
        basin.position.y = 0.86;
        fg.add(basin);

        const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8), mats.chrome);
        tap.position.set(0, 0.88, -d * 0.35);
        fg.add(tap);

        // Oak-framed illuminated mirror cabinet above stone vessel sink (IMG_0627 00:21 & 00:31)
        const mirBox = new THREE.Mesh(new THREE.BoxGeometry(w, 0.72, 0.12), mats.woodDoor);
        mirBox.position.set(0, 1.48, -d * 0.5 + 0.06);
        fg.add(mirBox);

        const mirFace = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, 0.64), mats.mirror);
        mirFace.position.set(0, 1.48, -d * 0.5 + 0.125);
        fg.add(mirFace);
        break;
      }

      case 'toilet': {
        const bowl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.52), mats.ceramic);
        bowl.position.y = 0.26;
        bowl.castShadow = true;
        fg.add(bowl);
        break;
      }
    }

    group.add(fg);
  }

  return group;
}

function makeChair(frameMat, seatMat) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), seatMat);
  seat.position.y = 0.45;
  seat.castShadow = true;
  g.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.05), seatMat);
  back.position.set(0, 0.66, -0.19);
  back.castShadow = true;
  g.add(back);

  for (const [lx, lz] of [
    [-0.17, -0.17],
    [0.17, -0.17],
    [-0.17, 0.17],
    [0.17, 0.17],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.012, 0.44, 6), frameMat);
    leg.position.set(lx, 0.22, lz);
    g.add(leg);
  }
  return g;
}
