import * as THREE from 'three';
import {
  createParkingSignTexture,
  createMeadowTexture,
  createAsphaltTexture,
  createCobbleTexture,
  createCobbleBumpTexture,
  createStoneMasonryTexture,
} from '../utils/textures.js';

function distPointToSegment2D(px, pz, x1, z1, x2, z2) {
  const vx = x2 - x1;
  const vz = z2 - z1;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) return Math.hypot(px - x1, pz - z1);
  const t = THREE.MathUtils.clamp(((px - x1) * vx + (pz - z1) * vz) / lenSq, 0, 1);
  return Math.hypot(px - (x1 + t * vx), pz - (z1 + t * vz));
}

function minDistToPolyline(px, pz, pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = distPointToSegment2D(px, pz, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

function pointInPolygon2D(px, pz, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    const intersect =
      zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Evaluates the Alpine hillside elevation calibrated to Swisstopo swissALTI3D DEM:
 * - Flat ~0.0 m across Lag Isla (1060 m), Via Stradun, Roundabout & Forecourt Plaza (1061.5 m)
 * - Rising gently along the West meadow under Houses D..A (~7.4 m under Haus A, safely below baseY 7.85 m)
 * - Climbing steeply up the forested Spunda slope strictly behind the 8-house crescent (z < -35.5 m)
 */
export function sampleSlopeElevation(x, z) {
  const northRise = z < -35.5 ? Math.pow(-z - 35.5, 1.15) * 0.30 : 0;
  const westRise =
    z < 14 ? Math.max(0, -x + 16) * 0.080 * (1 - THREE.MathUtils.smoothstep(z, -4, 18)) : 0;
  const undulation =
    z < -37 || z > 18 ? Math.sin(x * 0.04) * 0.22 + Math.cos(z * 0.05) * 0.16 : 0;

  const plazaFlat =
    x > 16 && x < 72 && z > -18 && z < 48
      ? THREE.MathUtils.smoothstep(x, 16, 25) * (1 - THREE.MathUtils.smoothstep(z, -14, -22))
      : 0;
  const valleyFlat = Math.max(plazaFlat, THREE.MathUtils.smoothstep(z, 18, 34));
  const rawHeight = northRise + westRise + undulation - 0.12;
  return THREE.MathUtils.lerp(rawHeight, 0.0, THREE.MathUtils.clamp(valleyFlat, 0, 1));
}

/**
 * Builds the Swisstopo-calibrated hillside, Via Stradun, Roundabout, Via Uletsch,
 * Lag Isla reservoir (with connected 37m wooden pier & circular intake tower),
 * hotel turnaround plaza (with true 3D cutout for the descending Tiefgarage ramp),
 * distant mountains, and hotel-cleared Spunda forest.
 */
export function buildTerrain(terrainData, palette, hotelFootprintRects = []) {
  const group = new THREE.Group();
  group.name = 'AlpineSurroundings';
  const xrayGroundMeshes = [];

  // 1. Grassy Alpine Meadow Terrain (with exact geometric cutout over the Tiefgarage ramp pit!)
  const [width, depth] = terrainData.size;
  const geo = new THREE.PlaneGeometry(width, depth, 200, 170);
  geo.rotateX(-Math.PI / 2);

  const rampHole = terrainData.rampHolePolygon || null;
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, sampleSlopeElevation(x, z));
  }

  // Filter out every meadow triangle touching the sunken Tiefgarage ramp opening,
  // and split out the Tiefgarage subterranean excavation footprint into garageCoverMesh
  // so Cutaway views keep 100% of the Alpine valley rich vibrant green!
  const garageCutPoly = [
    [15.8, 18.8],
    [56.2, 14.2],
    [59.2, -32.2],
    [17.8, -34.2],
  ];
  // Surgical cutaway patch over the subterranean West hillside Level M corridor & rear elevator rooms (Houses E..A)
  const corridorCutPoly = [
    [-66.0, -11.8],
    [-38.0, -15.8],
    [-18.0, -16.8],
    [16.2, -17.5],
    [16.2, -32.2],
    [-18.0, -32.2],
    [-40.0, -31.6],
    [-66.0, -27.8],
  ];
  let garageCoverMesh = null;
  let corridorCoverMesh = null;
  const meadowTex = createMeadowTexture(palette.terrainGrass);
  const meadowMat = new THREE.MeshStandardMaterial({
    map: meadowTex,
    roughness: 0.95,
    metalness: 0.0,
  });

  if (geo.index) {
    const srcIdx = geo.index.array;
    const mainKept = [];
    const coverKept = [];
    const corridorKept = [];
    for (let t = 0; t < srcIdx.length; t += 3) {
      const i0 = srcIdx[t];
      const i1 = srcIdx[t + 1];
      const i2 = srcIdx[t + 2];
      const x0 = pos.getX(i0), z0 = pos.getZ(i0);
      const x1 = pos.getX(i1), z1 = pos.getZ(i1);
      const x2 = pos.getX(i2), z2 = pos.getZ(i2);
      const cx = (x0 + x1 + x2) / 3;
      const cz = (z0 + z1 + z2) / 3;
      if (
        rampHole &&
        (pointInPolygon2D(cx, cz, rampHole) ||
          pointInPolygon2D(x0, z0, rampHole) ||
          pointInPolygon2D(x1, z1, rampHole) ||
          pointInPolygon2D(x2, z2, rampHole))
      ) {
        continue;
      }
      if (pointInPolygon2D(cx, cz, garageCutPoly)) {
        coverKept.push(i0, i1, i2);
      } else if (pointInPolygon2D(cx, cz, corridorCutPoly)) {
        corridorKept.push(i0, i1, i2);
      } else {
        mainKept.push(i0, i1, i2);
      }
    }
    geo.setIndex(mainKept);
    geo.computeVertexNormals();

    if (coverKept.length > 0) {
      const coverGeo = new THREE.BufferGeometry();
      coverGeo.setAttribute('position', geo.attributes.position);
      coverGeo.setAttribute('normal', geo.attributes.normal);
      coverGeo.setAttribute('uv', geo.attributes.uv);
      coverGeo.setIndex(coverKept);
      garageCoverMesh = new THREE.Mesh(coverGeo, meadowMat);
      garageCoverMesh.receiveShadow = true;
      group.add(garageCoverMesh);
    }
    if (corridorKept.length > 0) {
      const corrGeo = new THREE.BufferGeometry();
      corrGeo.setAttribute('position', geo.attributes.position);
      corrGeo.setAttribute('normal', geo.attributes.normal);
      corrGeo.setAttribute('uv', geo.attributes.uv);
      corrGeo.setIndex(corridorKept);
      corridorCoverMesh = new THREE.Mesh(corrGeo, meadowMat);
      corridorCoverMesh.receiveShadow = true;
      group.add(corridorCoverMesh);
    }
  } else {
    geo.computeVertexNormals();
  }

  const groundMesh = new THREE.Mesh(geo, meadowMat);
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Subtle topographic contour lines (clipped cleanly outside the hotel & forecourt footprint)
  const contourMat = new THREE.LineBasicMaterial({
    color: palette.terrainContour,
    transparent: true,
    opacity: 0.22,
  });
  for (const ring of terrainData.contourRings || []) {
    let pts = [];
    for (let x = -135; x <= 140; x += 3) {
      const z = ring.zOffset + Math.sin(x * ring.freq) * ring.amplitude * 2.0;
      const inCourtyardOrHouses =
        (x > -72 && x < 75 && z > -37 && z < -8) || (x > -20 && x < 74 && z >= -10 && z < 48);
      if (inCourtyardOrHouses) {
        if (pts.length >= 2) {
          group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), contourMat));
        }
        pts = [];
        continue;
      }
      pts.push(new THREE.Vector3(x, sampleSlopeElevation(x, z) + 0.07, z));
    }
    if (pts.length >= 2) {
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), contourMat));
    }
  }

  // 2. Swisstopo Road Network: Via Stradun, Via Uletsch, Via Murschetg & Roundabout
  if (terrainData.mainStreet) {
    group.add(buildMainStreet(terrainData.mainStreet, palette));
  }

  // 3. Surveyed Paved Hotel Turnaround Plaza & Centerpiece Planter [45.42, 5.62]
  let plazaMesh = null;
  let plazaPropsGroup = null;
  if (terrainData.driveway) {
    const builtPlaza = buildDrivewayPlaza(terrainData.driveway, palette);
    group.add(builtPlaza.plazaGroup);
    plazaMesh = builtPlaza.plazaMesh;
    plazaPropsGroup = builtPlaza.plazaPropsGroup;
    if (plazaMesh) xrayGroundMeshes.push(plazaMesh);
  }

  // 4. Surveyed Lag Isla Elongated Turquoise Reservoir + Connected 37m Pier & Intake Tower
  if (terrainData.pond) {
    group.add(buildLagIslaPond(terrainData.pond, palette));
  }

  // 5. Dense Instanced Pine/Spruce Forest (cleared of 8 houses, podium, roads, pond & plaza)
  group.add(buildForest(terrainData, palette, hotelFootprintRects));

  // 6. Distant Surselva / Signina Alpine Mountain Horizon
  group.add(buildDistantMountains());

  return {
    group,
    xrayGroundMeshes,
    garageCoverMesh,
    corridorCoverMesh,
    plazaMesh,
    plazaPropsGroup,
  };
}

function buildRoadRibbon(
  pts,
  width,
  yOffset,
  roadMat,
  lineMat,
  curbMat,
  drawMarkings = true,
  addCurbs = false,
  roundabout = null
) {
  const g = new THREE.Group();
  const isJunctionClear = (px, pz) => {
    if (
      roundabout &&
      Math.hypot(px - roundabout.x, pz - roundabout.z) < roundabout.outerRadius + 1.5
    ) {
      return false;
    }
    if (px >= 29 && px <= 62 && pz >= 13 && pz <= 45) {
      return false;
    }
    return true;
  };

  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, z2 - z1);
    const angle = Math.atan2(-(z2 - z1), x2 - x1);
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;
    const my = Math.max(yOffset, sampleSlopeElevation(mx, mz) + yOffset);

    const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 1.2, 0.08, width), roadMat);
    seg.position.set(mx, my, mz);
    seg.rotation.y = angle;
    seg.receiveShadow = true;
    g.add(seg);

    if (i > 0) {
      const jy = Math.max(yOffset, sampleSlopeElevation(x1, z1) + yOffset);
      const joint = new THREE.Mesh(
        new THREE.CylinderGeometry(width * 0.5, width * 0.5, 0.08, 18),
        roadMat
      );
      joint.position.set(x1, jy, z1);
      joint.receiveShadow = true;
      g.add(joint);
    }

    if (addCurbs && curbMat) {
      const nx = Math.sin(angle);
      const nz = Math.cos(angle);
      const pieceLen = 4.0;
      const steps = Math.max(1, Math.ceil(len / pieceLen));
      const actualLen = len / steps;
      for (let s = 0; s < steps; s++) {
        const t = (s + 0.5) / steps;
        const px = THREE.MathUtils.lerp(x1, x2, t);
        const pz = THREE.MathUtils.lerp(z1, z2, t);
        const py = Math.max(yOffset, sampleSlopeElevation(px, pz) + yOffset);
        for (const side of [-1, 1]) {
          const curbOff = width * 0.5 + 0.22;
          const cx = px + nx * side * curbOff;
          const cz = pz + nz * curbOff * side;
          if (!isJunctionClear(cx, cz)) continue;

          const curb = new THREE.Mesh(
            new THREE.BoxGeometry(actualLen + 0.06, 0.14, 0.42),
            curbMat
          );
          curb.position.set(cx, py + 0.04, cz);
          curb.rotation.y = angle;
          curb.receiveShadow = true;
          g.add(curb);

          if (drawMarkings) {
            const edgeOff = width * 0.5 - 0.35;
            const edgeLine = new THREE.Mesh(
              new THREE.PlaneGeometry(actualLen + 0.04, 0.12),
              lineMat
            );
            edgeLine.rotation.x = -Math.PI / 2;
            edgeLine.rotation.z = angle;
            edgeLine.position.set(
              px + nx * side * edgeOff,
              py + 0.052,
              pz + nz * side * edgeOff
            );
            g.add(edgeLine);
          }
        }
      }
    }

    if (drawMarkings) {
      const dashCount = Math.floor(len / 5.5);
      for (let d = 0; d < dashCount; d++) {
        const t = (d + 0.5) / dashCount;
        const dx = THREE.MathUtils.lerp(x1, x2, t);
        const dz = THREE.MathUtils.lerp(z1, z2, t);
        if (
          roundabout &&
          Math.hypot(dx - roundabout.x, dz - roundabout.z) < roundabout.outerRadius + 0.6
        ) {
          continue;
        }
        const dy = Math.max(yOffset, sampleSlopeElevation(dx, dz) + yOffset);
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.16), lineMat);
        dash.rotation.x = -Math.PI / 2;
        dash.rotation.z = angle;
        dash.position.set(dx, dy + 0.05, dz);
        g.add(dash);
      }
    }
  }
  return g;
}

function buildMainStreet(street, palette) {
  const g = new THREE.Group();
  const roadAsphaltTex = createAsphaltTexture(palette.roadAsphalt, 6, 2);
  const sideAsphaltTex = createAsphaltTexture('#52575e', 5, 2);
  const roadMat = new THREE.MeshStandardMaterial({ map: roadAsphaltTex, roughness: 0.88 });
  const sideRoadMat = new THREE.MeshStandardMaterial({ map: sideAsphaltTex, roughness: 0.88 });
  const lineMat = new THREE.MeshBasicMaterial({ color: palette.roadMarking });
  const curbMat = new THREE.MeshStandardMaterial({ color: palette.curbStone, roughness: 0.86 });

  g.add(
    buildRoadRibbon(
      street.centerline,
      street.width,
      street.y,
      roadMat,
      lineMat,
      curbMat,
      true,
      true,
      street.roundabout
    )
  );
  if (street.viaUletsch) {
    g.add(
      buildRoadRibbon(
        street.viaUletsch,
        street.width * 0.74,
        street.y,
        sideRoadMat,
        lineMat,
        curbMat,
        false,
        true,
        street.roundabout
      )
    );
  }
  if (street.westLoop) {
    g.add(
      buildRoadRibbon(
        street.westLoop,
        street.width * 0.78,
        street.y,
        sideRoadMat,
        lineMat,
        curbMat,
        false,
        false,
        street.roundabout
      )
    );
  }

  if (street.roundabout) {
    const rb = street.roundabout;
    const rbAsphaltTex = createAsphaltTexture(palette.roadAsphalt, 4, 4);
    const ringGeo = new THREE.RingGeometry(rb.innerRadius, rb.outerRadius, 36);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshStandardMaterial({ map: rbAsphaltTex, roughness: 0.88 })
    );
    ring.position.set(rb.x, 0.09, rb.z);
    ring.receiveShadow = true;
    g.add(ring);

    const cobbleTex = createCobbleTexture(3.5, 3.5);
    const apronGeo = new THREE.RingGeometry(rb.innerRadius - 0.1, rb.innerRadius + 1.35, 32);
    apronGeo.rotateX(-Math.PI / 2);
    const apron = new THREE.Mesh(
      apronGeo,
      new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.9 })
    );
    apron.position.set(rb.x, 0.11, rb.z);
    apron.receiveShadow = true;
    g.add(apron);

    const centerIsland = new THREE.Mesh(
      new THREE.CylinderGeometry(rb.innerRadius, rb.innerRadius, 0.34, 28),
      new THREE.MeshStandardMaterial({ color: palette.terrainGrass, roughness: 0.9 })
    );
    centerIsland.position.set(rb.x, 0.18, rb.z);
    centerIsland.receiveShadow = true;
    g.add(centerIsland);

    const monument = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 2.8), curbMat);
    monument.position.set(rb.x, 0.52, rb.z);
    monument.rotation.y = 0.28;
    monument.castShadow = true;
    g.add(monument);

    const rimGeo = new THREE.TorusGeometry(rb.innerRadius, 0.18, 6, 32);
    rimGeo.rotateX(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeo, curbMat);
    rim.position.set(rb.x, 0.25, rb.z);
    g.add(rim);
  }

  return g;
}

function buildDrivewayPlaza(driveway, palette) {
  const g = new THREE.Group();
  const plazaAsphaltTex = createAsphaltTexture(palette.pavement, 0.16, 0.16);
  const plazaMat = new THREE.MeshStandardMaterial({
    map: plazaAsphaltTex,
    roughness: 0.87,
    metalness: 0.04,
  });
  const curbMat = new THREE.MeshStandardMaterial({ color: palette.curbStone, roughness: 0.86 });
  let plazaMesh = null;

  if (driveway.outline) {
    const shape = new THREE.Shape();
    driveway.outline.forEach(([x, z], idx) => {
      if (idx === 0) shape.moveTo(x, -z);
      else shape.lineTo(x, -z);
    });
    shape.closePath();

    // Punch exact hole over the sunken Tiefgarage ramp pit so the 3D ramp descends cleanly below grade!
    if (driveway.rampHolePolygon && driveway.rampHolePolygon.length >= 3) {
      const hole = new THREE.Path();
      driveway.rampHolePolygon.forEach(([hx, hz], idx) => {
        if (idx === 0) hole.moveTo(hx, -hz);
        else hole.lineTo(hx, -hz);
      });
      hole.closePath();
      shape.holes.push(hole);
    }

    const plazaGeo = new THREE.ShapeGeometry(shape);
    plazaGeo.rotateX(-Math.PI / 2);
    plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
    plazaMesh.position.y = driveway.y;
    plazaMesh.receiveShadow = true;
    g.add(plazaMesh);
  }

  if (driveway.frontParkPath) {
    const pathMat = new THREE.MeshStandardMaterial({ color: '#b8b4aa', roughness: 0.9 });
    const pts = driveway.frontParkPath;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i];
      const [x2, z2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const angle = Math.atan2(-(z2 - z1), x2 - x1);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 0.5, 0.06, 1.5), pathMat);
      seg.position.set((x1 + x2) * 0.5, driveway.y + 0.02, (z1 + z2) * 0.5);
      seg.rotation.y = angle;
      seg.receiveShadow = true;
      g.add(seg);
    }
  }

  if (driveway.crosswalk) {
    const cw = driveway.crosswalk;
    const cwGroup = new THREE.Group();
    cwGroup.position.set(cw.center[0], 0.115, cw.center[1]);
    cwGroup.rotation.y = THREE.MathUtils.degToRad(cw.yawDeg || 0);
    const stripeMat = new THREE.MeshBasicMaterial({ color: '#eab308' });
    const count = cw.stripes || 6;
    for (let i = 0; i < count; i++) {
      const x = THREE.MathUtils.lerp(-cw.width * 0.44, cw.width * 0.44, i / (count - 1));
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.35), stripeMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(x, 0, 0);
      cwGroup.add(stripe);
    }
    g.add(cwGroup);
  }

  if (driveway.planterIsland) {
    const propsGrp = new THREE.Group();
    propsGrp.name = 'PlazaSurfaceProps';
    g.add(propsGrp);
    g.userData.plazaPropsGroup = propsGrp;
  }
  const propsTarget = g.userData.plazaPropsGroup || g;

  if (driveway.planterIsland) {
    const { x, z, radius, centralTree = false, multiPots = true } = driveway.planterIsland;
    const outerRing = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius + 0.10, 0.05, 28),
      curbMat
    );
    outerRing.position.set(x, driveway.y + 0.025, z);
    outerRing.receiveShadow = true;
    propsTarget.add(outerRing);

    const islandCobbleTex = createCobbleTexture(2.2, 2.2);
    const islandCobbleBump = createCobbleBumpTexture(2.2, 2.2);
    const innerPad = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.80, radius * 0.80, 0.06, 24),
      new THREE.MeshStandardMaterial({
        map: islandCobbleTex,
        bumpMap: islandCobbleBump,
        bumpScale: 0.02,
        roughness: 0.88,
      })
    );
    innerPad.position.set(x, driveway.y + 0.03, z);
    innerPad.receiveShadow = true;
    propsTarget.add(innerPad);

    const potMat = new THREE.MeshStandardMaterial({ color: '#9c8b7a', roughness: 0.82 });
    const shrubMat = new THREE.MeshStandardMaterial({ color: '#274628', roughness: 0.86 });

    const addPottedSpruce = (px, pz, s = 1.0) => {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42 * s, 0.32 * s, 0.46 * s, 14),
        potMat
      );
      pot.position.set(px, driveway.y + 0.26 * s, pz);
      pot.castShadow = true;
      propsTarget.add(pot);

      for (const [ry, rRad, rH] of [
        [0.86, 0.62, 0.92],
        [1.34, 0.46, 0.78],
        [1.76, 0.28, 0.64],
      ]) {
        const tier = new THREE.Mesh(new THREE.ConeGeometry(rRad * s, rH * s, 9), shrubMat);
        tier.position.set(px, driveway.y + ry * s, pz);
        tier.castShadow = true;
        propsTarget.add(tier);
      }
    };

    if (multiPots) {
      // 4 potted spruces on the cobblestone island matching front_zoom_ruler.png foreground!
      for (const [ox, oz, sc] of [
        [-1.05, 0.95, 0.95],
        [0.15, -1.05, 1.0],
        [1.15, 0.35, 0.96],
        [-0.35, -0.10, 1.04],
      ]) {
        addPottedSpruce(x + ox, z + oz, sc);
      }
    } else if (centralTree) {
      addPottedSpruce(x, z, 1.25);
    }
  }

  // Surveyed 11-stall curved Car Park around [45.42, 5.62]
  if (driveway.carParkArc) {
    const cp = driveway.carParkArc;
    const lineMat = new THREE.MeshBasicMaterial({ color: '#e2e8f0' });
    const startRad = THREE.MathUtils.degToRad(cp.startDeg);
    const endRad = THREE.MathUtils.degToRad(cp.endDeg);
    const stallLen = cp.outerRadius - cp.innerRadius;
    const midR = (cp.innerRadius + cp.outerRadius) * 0.5;

    for (let i = 0; i <= cp.stalls; i++) {
      const a = THREE.MathUtils.lerp(startRad, endRad, i / cp.stalls);
      const mx = cp.centerX + Math.cos(a) * midR;
      const mz = cp.centerZ + Math.sin(a) * midR;
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(stallLen, 0.14), lineMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.rotation.z = -a;
      stripe.position.set(mx, driveway.y + 0.028, mz);
      propsTarget.add(stripe);
    }

    const curbStoneTex = createStoneMasonryTexture(palette.stoneWall, 0.28, 0.55);
    const curbShape = new THREE.Shape();
    curbShape.absarc(0, 0, cp.outerRadius + 0.65, -endRad, -startRad, false);
    curbShape.absarc(0, 0, cp.outerRadius + 0.10, -startRad, -endRad, true);
    curbShape.closePath();
    const curbGeo = new THREE.ExtrudeGeometry(curbShape, {
      depth: 0.72,
      bevelEnabled: false,
      curveSegments: 32,
    });
    curbGeo.rotateX(-Math.PI / 2);
    const curb = new THREE.Mesh(
      curbGeo,
      new THREE.MeshStandardMaterial({ map: curbStoneTex, roughness: 0.88 })
    );
    curb.position.set(cp.centerX, driveway.y, cp.centerZ);
    curb.castShadow = true;
    curb.receiveShadow = true;
    propsTarget.add(curb);

    if (cp.hedgeWall) {
      const hedgeEndRad = THREE.MathUtils.degToRad(Math.min(cp.endDeg, 22));
      const hShape = new THREE.Shape();
      hShape.absarc(0, 0, cp.outerRadius + 0.56, -hedgeEndRad, -startRad, false);
      hShape.absarc(0, 0, cp.outerRadius + 0.30, -startRad, -hedgeEndRad, true);
      hShape.closePath();
      const hGeo = new THREE.ExtrudeGeometry(hShape, {
        depth: 0.72,
        bevelEnabled: false,
        curveSegments: 28,
      });
      hGeo.rotateX(-Math.PI / 2);
      const hedge = new THREE.Mesh(
        hGeo,
        new THREE.MeshStandardMaterial({ color: '#1c533c', roughness: 0.85 })
      );
      hedge.position.set(cp.centerX, driveway.y + 0.72, cp.centerZ);
      hedge.castShadow = true;
      propsTarget.add(hedge);
    }

    if (cp.parkingSigns) {
      const signTex = createParkingSignTexture();
      const signMat = new THREE.MeshStandardMaterial({
        map: signTex,
        roughness: 0.4,
        side: THREE.DoubleSide,
      });
      const poleMat = new THREE.MeshStandardMaterial({
        color: '#cbd5e1',
        metalness: 0.65,
        roughness: 0.35,
      });
      for (const sIdx of cp.parkingSigns) {
        const a = THREE.MathUtils.lerp(startRad, endRad, (sIdx + 0.5) / cp.stalls);
        const sx = cp.centerX + Math.cos(a) * (cp.outerRadius + 0.25);
        const sz = cp.centerZ + Math.sin(a) * (cp.outerRadius + 0.25);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.9, 6), poleMat);
        pole.position.set(sx, driveway.y + 0.95, sz);
        propsTarget.add(pole);

        const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), signMat);
        plate.position.set(sx, driveway.y + 1.75, sz);
        plate.rotation.y = -a - Math.PI / 2;
        propsTarget.add(plate);
      }
    }

    const carConfigs = [
      { idx: 8, color: '#f8fafc', isVan: true, stripeColor: '#e11d48' },
      { idx: 3, color: '#3b424c', isVan: false },
      { idx: 6, color: '#475569', isVan: false },
    ];
    for (const cfg of carConfigs) {
      if (cfg.idx >= cp.stalls) continue;
      const a = THREE.MathUtils.lerp(startRad, endRad, (cfg.idx + 0.5) / cp.stalls);
      const car = new THREE.Group();
      car.position.set(
        cp.centerX + Math.cos(a) * midR,
        driveway.y,
        cp.centerZ + Math.sin(a) * midR
      );
      car.rotation.y = -a + Math.PI / 2;

      const bodyH = cfg.isVan ? 1.18 : 0.68;
      const bodyLen = cfg.isVan ? 4.6 : 4.15;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.82, bodyH, bodyLen),
        new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.38, metalness: 0.4 })
      );
      body.position.y = bodyH * 0.5 + 0.16;
      body.castShadow = true;
      car.add(body);

      if (cfg.isVan) {
        const accent = new THREE.Mesh(
          new THREE.BoxGeometry(1.85, 0.36, 2.0),
          new THREE.MeshStandardMaterial({ color: cfg.stripeColor, roughness: 0.45 })
        );
        accent.position.set(0, 0.58, 0.65);
        car.add(accent);
      } else {
        const cabin = new THREE.Mesh(
          new THREE.BoxGeometry(1.52, 0.52, 2.0),
          new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.2, metalness: 0.5 })
        );
        cabin.position.set(0, 1.0, -0.15);
        car.add(cabin);
      }
      propsTarget.add(car);
    }
  }

  return { plazaGroup: g, plazaMesh, plazaPropsGroup: g.userData.plazaPropsGroup || null };
}

function makeRoundedRectShape(L, W, r) {
  const hw = L * 0.5;
  const hh = W * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0, false);
  s.lineTo(hw, hh - r);
  s.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false);
  s.lineTo(-hw + r, hh);
  s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hh + r);
  s.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5, false);
  s.closePath();
  return s;
}

function buildLagIslaPond(pond, palette) {
  const outer = new THREE.Group();

  const basin = new THREE.Group();
  basin.position.set(pond.x, 0.05, pond.z);
  basin.rotation.y = THREE.MathUtils.degToRad(pond.yawDeg || 0);

  const rimShape = makeRoundedRectShape(pond.length + 5.0, pond.width + 5.0, 16);
  const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
    depth: 0.36,
    bevelEnabled: false,
    curveSegments: 24,
  });
  rimGeo.rotateX(-Math.PI / 2);
  const rim = new THREE.Mesh(
    rimGeo,
    new THREE.MeshStandardMaterial({ color: '#8f8e86', roughness: 0.9 })
  );
  rim.receiveShadow = true;
  basin.add(rim);

  const waterShape = makeRoundedRectShape(pond.length, pond.width, 14);
  const waterGeo = new THREE.ExtrudeGeometry(waterShape, {
    depth: 0.40,
    bevelEnabled: false,
    curveSegments: 24,
  });
  waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(
    waterGeo,
    new THREE.MeshPhysicalMaterial({
      color: palette.pondWater,
      roughness: 0.12,
      metalness: 0.1,
      reflectivity: 0.85,
    })
  );
  water.position.y = 0.04;
  water.receiveShadow = true;
  basin.add(water);
  outer.add(basin);

  if (pond.pierFromWorld && pond.towerWorld) {
    const [x1, z1] = pond.pierFromWorld;
    const [x2, z2] = pond.towerWorld;
    const len = Math.hypot(x2 - x1, z2 - z1);
    const yaw = Math.atan2(-(z2 - z1), x2 - x1);

    const pier = new THREE.Mesh(
      new THREE.BoxGeometry(len, 0.28, 1.9),
      new THREE.MeshStandardMaterial({ color: '#8a6f52', roughness: 0.85 })
    );
    pier.position.set((x1 + x2) * 0.5, 0.62, (z1 + z2) * 0.5);
    pier.rotation.y = yaw;
    pier.castShadow = true;
    outer.add(pier);

    const towerR = pond.towerRadius || 2.35;
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(towerR, towerR * 1.08, 1.45, 20),
      new THREE.MeshStandardMaterial({ color: '#9c9a92', roughness: 0.82 })
    );
    tower.position.set(x2, 0.72, z2);
    tower.castShadow = true;
    outer.add(tower);

    const towerCap = new THREE.Mesh(
      new THREE.ConeGeometry(towerR * 0.92, 0.55, 20),
      new THREE.MeshStandardMaterial({ color: '#645c53', roughness: 0.85 })
    );
    towerCap.position.set(x2, 1.72, z2);
    outer.add(towerCap);
  }

  return outer;
}

function buildForest(terrainData, palette, hotelFootprintRects) {
  const g = new THREE.Group();

  const isTreeBlocked = (x, z, scale) => {
    const pad = 2.6 * scale;
    for (const r of hotelFootprintRects) {
      if (Math.hypot(x - r.cx, z - r.cz) < r.radius + pad) return true;
    }
    if (terrainData.mainStreet) {
      if (minDistToPolyline(x, z, terrainData.mainStreet.centerline) < 7.8 + pad) return true;
      if (
        terrainData.mainStreet.viaUletsch &&
        minDistToPolyline(x, z, terrainData.mainStreet.viaUletsch) < 6.8 + pad
      ) {
        return true;
      }
      if (
        terrainData.mainStreet.westLoop &&
        minDistToPolyline(x, z, terrainData.mainStreet.westLoop) < 6.8 + pad
      ) {
        return true;
      }
      const rb = terrainData.mainStreet.roundabout;
      if (rb && Math.hypot(x - rb.x, z - rb.z) < rb.outerRadius + 4.5 + pad) return true;
    }
    if (terrainData.pond) {
      const pd = terrainData.pond;
      const rad = THREE.MathUtils.degToRad(-(pd.yawDeg || 0));
      const dx = x - pd.x;
      const dz = z - pd.z;
      const lx = dx * Math.cos(rad) - dz * Math.sin(rad);
      const lz = dx * Math.sin(rad) + dz * Math.cos(rad);
      if (
        Math.abs(lx) < pd.length * 0.5 + 5.0 + pad &&
        Math.abs(lz) < pd.width * 0.5 + 5.0 + pad
      ) {
        return true;
      }
    }
    if (x >= -18 && x <= 74 && z >= -24 && z <= 48) return true;
    return false;
  };

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const placements = [];
  for (const zone of terrainData.forestZones || []) {
    for (let i = 0; i < zone.count; i++) {
      const x = THREE.MathUtils.lerp(zone.xMin, zone.xMax, rand());
      const z = THREE.MathUtils.lerp(zone.zMin, zone.zMax, rand());
      const scale = THREE.MathUtils.lerp(zone.minScale, zone.maxScale, rand());
      if (!isTreeBlocked(x, z, scale)) {
        placements.push({ x, z, scale });
      }
    }
  }
  for (const t of terrainData.trees || []) {
    const s = t.scale || 1.4;
    if (!isTreeBlocked(t.x, t.z, s)) {
      placements.push({ x: t.x, z: t.z, scale: s });
    }
  }

  const count = placements.length;
  if (count === 0) return g;

  const trunkMat = new THREE.MeshStandardMaterial({ color: palette.pineTrunk, roughness: 0.9 });
  const foliageMat = new THREE.MeshStandardMaterial({
    color: palette.pineTree,
    roughness: 0.88,
    flatShading: true,
  });

  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.4, 2.4, 6);
  const tier1Geo = new THREE.ConeGeometry(2.2, 4.4, 7);
  const tier2Geo = new THREE.ConeGeometry(1.75, 3.8, 7);
  const tier3Geo = new THREE.ConeGeometry(1.2, 3.2, 7);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const t1Inst = new THREE.InstancedMesh(tier1Geo, foliageMat, count);
  const t2Inst = new THREE.InstancedMesh(tier2Geo, foliageMat, count);
  const t3Inst = new THREE.InstancedMesh(tier3Geo, foliageMat, count);

  for (const inst of [trunkInst, t1Inst, t2Inst, t3Inst]) {
    inst.castShadow = true;
    inst.receiveShadow = true;
  }

  const dummy = new THREE.Object3D();
  const c1 = new THREE.Color(palette.pineTree);
  const c2 = new THREE.Color(palette.pineTreeAlt);
  const tint = new THREE.Color();

  placements.forEach((p, i) => {
    const baseY = sampleSlopeElevation(p.x, p.z);
    const s = p.scale;
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);

    dummy.position.set(p.x, baseY + 1.2 * s, p.z);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, baseY + 3.6 * s, p.z);
    dummy.updateMatrix();
    t1Inst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, baseY + 5.8 * s, p.z);
    dummy.updateMatrix();
    t2Inst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, baseY + 7.8 * s, p.z);
    dummy.updateMatrix();
    t3Inst.setMatrixAt(i, dummy.matrix);

    tint.copy(c1).lerp(c2, rand());
    t1Inst.setColorAt(i, tint);
    t2Inst.setColorAt(i, tint);
    t3Inst.setColorAt(i, tint);
  });

  for (const inst of [trunkInst, t1Inst, t2Inst, t3Inst]) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    g.add(inst);
  }

  return g;
}

function buildDistantMountains() {
  const g = new THREE.Group();
  const mountainSpecs = [
    { x: -165, z: -215, r: 95, h: 66, color: '#6b8278' },
    { x: -20, z: -235, r: 115, h: 78, color: '#617873' },
    { x: 135, z: -210, r: 100, h: 70, color: '#6c837a' },
    { x: -195, z: 165, r: 115, h: 58, color: '#7a9195' },
    { x: -45, z: 225, r: 135, h: 68, color: '#758c94' },
    { x: 145, z: 215, r: 125, h: 62, color: '#7d9398' },
  ];

  for (const m of mountainSpecs) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(m.r, m.h, 7),
      new THREE.MeshStandardMaterial({ color: m.color, roughness: 0.95, flatShading: true })
    );
    cone.position.set(m.x, m.h * 0.42, m.z);
    g.add(cone);

    const snowCap = new THREE.Mesh(
      new THREE.ConeGeometry(m.r * 0.34, m.h * 0.35, 7),
      new THREE.MeshStandardMaterial({ color: '#eef5fa', roughness: 0.85, flatShading: true })
    );
    snowCap.position.set(m.x, m.h * 0.76, m.z);
    g.add(snowCap);
  }
  return g;
}
