import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { sceneConfig } from '../data/sceneConfig.js';
import { hotelData } from '../data/hotelData.js';
import { apartmentData } from '../data/apartmentData.js';
import { buildTerrain } from './builders/terrainBuilder.js';
import { buildHotel } from './builders/hotelBuilder.js';
import { buildHotelInterior } from './builders/interiorBuilder.js';
import { buildApartment } from './builders/apartmentBuilder.js';

function createSkyDome(topHex, horizonHex) {
  const geo = new THREE.SphereGeometry(460, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(topHex) },
      bottomColor: { value: new THREE.Color(horizonHex) },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        float t = pow(max(h, 0.0), 0.55);
        gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const LEVEL_CAMERA_PRESETS = {
  all: { pos: [4, 38, 86], target: [-6, 3.8, -14] },
  'level-m': { pos: [19, 30, 52], target: [11, 2.0, 9] },
  'level-zg': { pos: [48, 17, -4], target: [34, 0.6, -25] },
  'garage-1': { pos: [44, 24, 28], target: [30, -2.8, 1] },
  'garage-2': { pos: [46, 22, 16], target: [32, -5.8, -15] },
};

const INTERIOR_ZONES = [
  // Level M: Lobby, Bar, s'nani, Hallway & La Senda 850 m² Spa
  {
    id: 'zone-reception',
    label: 'Reception & Lobby',
    color: '#fbbf24',
    levels: ['all', 'level-m'],
    pos: [33.8, 2.7, -11.4],
    camPos: [42, 15, 4],
    camTarget: [30, 1.2, -9.5],
  },
  {
    id: 'zone-fireplace-bar',
    label: 'Fireplace & Bar',
    color: '#fb923c',
    levels: ['level-m'],
    pos: [25.2, 2.7, -4.4],
    camPos: [35, 14, 8],
    camTarget: [25.5, 1.2, -5.5],
  },
  {
    id: 'zone-snani',
    label: 'Restaurant s’nani',
    color: '#f59e0b',
    levels: ['all', 'level-m'],
    pos: [20.4, 2.7, 7.8],
    camPos: [34, 15, 17],
    camTarget: [20.5, 1.2, 6.5],
  },
  {
    id: 'zone-conference',
    label: 'Seminar Room',
    color: '#cbd5e1',
    levels: ['level-m'],
    pos: [12.2, 2.7, -6.2],
    camPos: [16, 16, 10],
    camTarget: [12.4, 1.1, -5.8],
  },
  {
    id: 'zone-hallway-m',
    label: 'Flat Hallway · Rear Lift Rooms (M)',
    color: '#38bdf8',
    levels: ['all', 'level-m'],
    pos: [-20.4, 4.1, -22.8],
    camPos: [-12, 20, 10],
    camTarget: [-20.4, 2.6, -23.5],
  },
  {
    id: 'zone-haus-a-lift',
    label: 'M HAUS A Rear Lift Room',
    color: '#fbbf24',
    levels: ['level-m'],
    pos: [-60.5, 4.1, -21.8],
    camPos: [-48, 22, 10],
    camTarget: [-60.5, 2.5, -21.2],
  },
  {
    id: 'zone-spa-pool',
    label: '15m Dark-Stone Pool',
    color: '#2dd4bf',
    levels: ['all', 'level-m'],
    pos: [0.6, 3.8, 19.6],
    camPos: [-5.5, 22.5, 44.5],
    camTarget: [2.2, 1.4, 19.8],
  },
  {
    id: 'zone-whirlpool',
    label: '35°C Fireplace Grotto',
    color: '#06b6d4',
    levels: ['level-m'],
    pos: [9.8, 3.9, 18.4],
    camPos: [14, 13, 32],
    camTarget: [9.2, 2.3, 18.4],
  },
  {
    id: 'zone-ruheraum',
    label: 'Ruheraum (Oak Daybeds)',
    color: '#f8fafc',
    levels: ['level-m'],
    pos: [-6.8, 3.9, 28.2],
    camPos: [-15, 14, 42],
    camTarget: [-5.5, 2.3, 25.5],
  },
  {
    id: 'zone-saunas',
    label: 'Saunas & Birch Court',
    color: '#f97316',
    levels: ['level-m'],
    pos: [-6.2, 3.9, 12.8],
    camPos: [-16, 15, 26],
    camTarget: [-4.5, 2.3, 13.0],
  },
  {
    id: 'zone-fitness',
    label: 'ATLETICA Fitness',
    color: '#a3e635',
    levels: ['level-m'],
    pos: [8.8, 3.9, 28.4],
    camPos: [18, 15, 42],
    camTarget: [7.8, 2.3, 26.5],
  },

  // Level ZG: Mailboxes & Heated Skiraum
  {
    id: 'zone-skiraum',
    label: 'Skiraum · Locker A4.1 (ZG)',
    color: '#fbbf24',
    levels: ['all', 'level-zg'],
    pos: [32.4, 2.3, -28.4],
    camPos: [46, 15, -8],
    camTarget: [33.5, 0.6, -26.5],
  },
  {
    id: 'zone-zg-lift',
    label: 'ZG HAUS F Lift Room',
    color: '#38bdf8',
    levels: ['level-zg'],
    pos: [26.8, 2.3, -29.8],
    camPos: [38, 14, -12],
    camTarget: [27.0, 0.6, -29.5],
  },

  // Garage -1 (1. UG)
  {
    id: 'zone-g1-visitor',
    label: 'Garage -1 · Visitor Bays',
    color: '#94a3b8',
    levels: ['garage-1'],
    pos: [43.5, -1.1, 7.4],
    camPos: [48, 20, 26],
    camTarget: [34, -2.8, 1],
  },
  {
    id: 'zone-g1-ramp',
    label: 'Ramp Down to -2',
    color: '#38bdf8',
    levels: ['garage-1'],
    pos: [33.0, -1.1, 2.7],
    camPos: [42, 18, 22],
    camTarget: [32, -3.5, 2.5],
  },

  // Garage -2 (2. UG · Stalls 105 & 106)
  {
    id: 'zone-stalls-105-106',
    label: 'Stalls 105 & 106 (A4.1)',
    color: '#facc15',
    levels: ['all', 'garage-2'],
    pos: [32.4, -4.0, -15.2],
    camPos: [44, 18, 8],
    camTarget: [32.4, -5.6, -16.5],
  },
  {
    id: 'zone-g2-lift',
    label: '-2 HAUS F Twin Lift',
    color: '#38bdf8',
    levels: ['garage-2'],
    pos: [26.8, -3.9, -29.2],
    camPos: [38, 16, -6],
    camTarget: [28.0, -5.4, -26.0],
  },
];

export function createHotelScene(container, callbacks = {}) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  const { atmosphere, lighting, palette, camera: camCfg } = sceneConfig;
  scene.fog = new THREE.Fog(atmosphere.fogColor, atmosphere.fogNear, atmosphere.fogFar);
  scene.add(createSkyDome(atmosphere.skyTopColor, atmosphere.skyHorizonColor));

  const camera = new THREE.PerspectiveCamera(camCfg.fov, width / height, camCfg.near, camCfg.far);
  camera.position.set(...camCfg.hotelOverview.position);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.target.set(...camCfg.hotelOverview.target);
  controls.minDistance = 14;
  controls.maxDistance = 205;
  controls.maxPolarAngle = Math.PI * 0.475;

  // Lighting
  scene.add(new THREE.AmbientLight(lighting.ambientColor, lighting.ambientIntensity));
  scene.add(
    new THREE.HemisphereLight(
      lighting.hemiSkyColor,
      lighting.hemiGroundColor,
      lighting.hemiIntensity
    )
  );

  const sun = new THREE.DirectionalLight(lighting.sunColor, lighting.sunIntensity);
  sun.position.set(...lighting.sunPosition);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 310;
  sun.shadow.camera.left = -135;
  sun.shadow.camera.right = 135;
  sun.shadow.camera.top = 105;
  sun.shadow.camera.bottom = -105;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight(lighting.fillLightColor, lighting.fillLightIntensity);
  fillLight.position.set(...lighting.fillLightPosition);
  scene.add(fillLight);

  // 1. Build 8-House Peaks Place Hotel & Podium (with Dollhouse Cutaway Perimeter Walls)
  const hotel = buildHotel(hotelData, palette);
  scene.add(hotel.group);

  // 2. Build Swisstopo-calibrated Terrain, Plaza, Roads & Lag Isla
  const terrain = buildTerrain(hotelData.terrain, palette, hotel.footprintRects);
  scene.add(terrain.group);

  // 3. Build Photo-Accurate 3D Interior & Subterranean Architecture (split into levelGroups)
  const interior = buildHotelInterior(hotelData, palette, hotel.elevatorCores);
  interior.group.visible = false;
  scene.add(interior.group);

  // 4. Build CAD-Exact Apartment A4.1 + "4 HAUS A" Landing inside Haus A Top-Floor Anchor
  const apartment = buildApartment(apartmentData, palette);
  if (hotel.apartmentAnchor) {
    hotel.apartmentAnchor.add(apartment.group);
  }

  // Separate tracked residential shells from ground/plaza meshes so above-ground Cutaway views
  // keep 100% solid Alpine meadow & forecourt asphalt!
  const shellTracked = (hotel.xrayShellMaterials || []).map((item) => ({
    mat: item.mat,
    baseTransparent: item.mat.transparent,
    baseOpacity: item.mat.opacity,
    baseDepthWrite: item.mat.depthWrite,
    xrayOpacity: item.xrayOpacity,
  }));

  const groundTracked = (terrain.xrayGroundMeshes || []).map((gMesh) => ({
    mat: gMesh.material,
    baseTransparent: gMesh.material.transparent,
    baseOpacity: gMesh.material.opacity,
    baseDepthWrite: gMesh.material.depthWrite,
    xrayOpacity: 0.13,
  }));

  // Compute Apartment A4.1 world transform
  scene.updateMatrixWorld(true);
  const aptWorldQuat = new THREE.Quaternion();
  const aptWorldCenter = apartment.centerLocal.clone();
  if (hotel.apartmentAnchor) {
    hotel.apartmentAnchor.getWorldQuaternion(aptWorldQuat);
    hotel.apartmentAnchor.localToWorld(aptWorldCenter);
  }

  const aptBadgeWorld = aptWorldCenter.clone().add(new THREE.Vector3(0, 3.6, 0));

  const poiWorldMarkers = (hotelData.pointsOfInterest || []).map((poi) => ({
    poi,
    worldPos: new THREE.Vector3(...poi.pos),
  }));

  const houseWorldMarkers = (hotel.houseMarkers || []).map((hm) => ({
    house: hm,
    worldPos: hm.worldPos.clone(),
  }));

  const zoneWorldMarkers = INTERIOR_ZONES.map((zone) => ({
    zone,
    worldPos: new THREE.Vector3(...zone.pos),
  }));

  function getApartmentPose(offsetCfg) {
    const posOff = new THREE.Vector3(...offsetCfg.positionOffset).applyQuaternion(aptWorldQuat);
    const tgtOff = new THREE.Vector3(...offsetCfg.targetOffset).applyQuaternion(aptWorldQuat);
    return {
      position: aptWorldCenter.clone().add(posOff),
      target: aptWorldCenter.clone().add(tgtOff),
    };
  }

  // State machine: 'hotel' | 'transition' | 'apartment'
  let mode = 'hotel';
  let activeRoomId = null;
  let hoveredRoomId = null;
  let isHoveringTarget = false;
  let showHotelContext = true;
  let xrayTarget = 0.0;
  let xrayCurrent = 0.0;
  let interiorLevel = 'all'; // 'all' | 'level-m' | 'level-zg' | 'garage-1' | 'garage-2'
  let activeRouteId = null;
  let instantTransitions = false;

  let anim = null;
  const clock = new THREE.Clock();

  function applyXrayBlend(amount) {
    const isCutaway = amount > 0.03;
    interior.group.visible = isCutaway && showHotelContext;

    const ct = hotel.cutawayTargets || {};
    for (const obj of ct.residentialClutter || []) {
      obj.visible = !isCutaway;
    }
    for (const obj of ct.podiumFullShell || []) {
      obj.visible = !isCutaway;
    }
    const showPodiumCutWalls =
      isCutaway && (interiorLevel === 'all' || interiorLevel === 'level-m');
    for (const obj of ct.podiumCutawayWalls || []) {
      obj.visible = showPodiumCutWalls;
    }

    // When isolating subterranean Garage -1 or Garage -2, hide above-ground y=0 surface props
    // so parking stalls & elevator rooms have 100% unobstructed floor-plan legibility!
    const isolatingGarage =
      isCutaway && (interiorLevel === 'garage-1' || interiorLevel === 'garage-2');
    for (const obj of ct.aboveGroundSurfaceProps || []) {
      obj.visible = !isolatingGarage;
    }
    if (terrain.plazaPropsGroup) {
      terrain.plazaPropsGroup.visible = !isolatingGarage;
    }
    if (ct.tgExteriorGroup) {
      ct.tgExteriorGroup.visible = !(isCutaway && interiorLevel === 'garage-2');
    }

    // Toggle clean interior floor sub-groups
    if (interior.levelGroups) {
      const lg = interior.levelGroups;
      lg.levelM.visible = isCutaway && (interiorLevel === 'all' || interiorLevel === 'level-m');
      lg.levelZG.visible = isCutaway && (interiorLevel === 'all' || interiorLevel === 'level-zg');
      lg.garage1.visible = isCutaway && (interiorLevel === 'all' || interiorLevel === 'garage-1');
      lg.garage2.visible = isCutaway && (interiorLevel === 'all' || interiorLevel === 'garage-2');
      lg.shafts.visible = isCutaway;
    }
    // Keep Floor -1 pitSkirt hidden in 'all' so Floor -2 below it remains visible!
    if (interior.levelGroups?.garage1?.children?.[0]?.children?.[0]) {
      interior.levelGroups.garage1.children[0].children[0].visible = interiorLevel === 'garage-1';
    }
    interior.setFloor1SlabSolid?.(interiorLevel === 'garage-1');

    // Fade upper residential wing massing shells to a whisper-clean frosted volume
    for (const entry of shellTracked) {
      const m = entry.mat;
      const wantTransparent = isCutaway ? true : entry.baseTransparent;
      if (m.transparent !== wantTransparent) {
        m.transparent = wantTransparent;
        m.needsUpdate = true;
      }
      m.depthWrite = isCutaway ? false : entry.baseDepthWrite;
      m.opacity = isCutaway
        ? THREE.MathUtils.lerp(entry.baseOpacity, entry.xrayOpacity, amount)
        : entry.baseOpacity;
    }

    // Surgically open ONLY the garage excavation patch while keeping 100% of the Alpine valley rich vibrant green!
    const needSubterraneanGround =
      isCutaway &&
      (interiorLevel === 'all' || interiorLevel === 'garage-1' || interiorLevel === 'garage-2');

    if (terrain.garageCoverMesh) {
      terrain.garageCoverMesh.visible = !needSubterraneanGround;
    }
    const needWestCorridorTrench =
      isCutaway && (interiorLevel === 'all' || interiorLevel === 'level-m');
    if (terrain.corridorCoverMesh) {
      terrain.corridorCoverMesh.visible = !needWestCorridorTrench;
    }

    for (const entry of groundTracked) {
      const m = entry.mat;
      const wantTransparent = needSubterraneanGround ? true : entry.baseTransparent;
      if (m.transparent !== wantTransparent) {
        m.transparent = wantTransparent;
        m.needsUpdate = true;
      }
      m.depthWrite = needSubterraneanGround ? false : entry.baseDepthWrite;
      m.opacity = needSubterraneanGround
        ? THREE.MathUtils.lerp(entry.baseOpacity, entry.xrayOpacity, amount)
        : entry.baseOpacity;
    }
  }

  function setInteriorLevelFilter(levelKey, flyCamera = true) {
    const nextLevel = LEVEL_CAMERA_PRESETS[levelKey] ? levelKey : 'all';
    interiorLevel = nextLevel;

    if (xrayTarget < 0.5) {
      xrayTarget = 1.0;
      callbacks.onXrayChange?.(true);
    }
    applyXrayBlend(Math.max(xrayCurrent, 0.99));
    callbacks.onLevelFilterChange?.(interiorLevel);

    if (flyCamera && mode === 'hotel') {
      const preset = LEVEL_CAMERA_PRESETS[interiorLevel] || LEVEL_CAMERA_PRESETS.all;
      startFlight({
        toPos: new THREE.Vector3(...preset.pos),
        toTarget: new THREE.Vector3(...preset.target),
        toMode: 'hotel',
        revealStart: 0,
        revealEnd: 0,
        duration: 0.95,
        arcLift: 3.5,
      });
    }
  }

  function focusInteriorZone(zoneId) {
    const zone = INTERIOR_ZONES.find((z) => z.id === zoneId);
    if (!zone) return;
    if (xrayTarget < 0.5) {
      xrayTarget = 1.0;
      callbacks.onXrayChange?.(true);
    }
    if (!zone.levels.includes(interiorLevel)) {
      const preferred = zone.levels.find((l) => l !== 'all') || 'all';
      interiorLevel = preferred;
      callbacks.onLevelFilterChange?.(interiorLevel);
    }
    applyXrayBlend(Math.max(xrayCurrent, 0.99));
    startFlight({
      toPos: new THREE.Vector3(...zone.camPos),
      toTarget: new THREE.Vector3(...zone.camTarget),
      toMode: 'hotel',
      revealStart: mode === 'apartment' ? 1 : 0,
      revealEnd: 0,
      duration: 0.9,
      arcLift: 2.5,
    });
  }

  function setXrayMode(enabled, flyCamera = false) {
    xrayTarget = enabled ? 1.0 : 0.0;
    if (!enabled) {
      setActiveRoute(null);
    }
    callbacks.onXrayChange?.(Boolean(enabled));
    callbacks.onLevelFilterChange?.(interiorLevel);

    if (flyCamera && mode === 'hotel') {
      const preset = enabled
        ? LEVEL_CAMERA_PRESETS[interiorLevel] || camCfg.hotelInteriorAngle
        : camCfg.hotelOverview;
      const toPosArr = preset.pos || preset.position;
      const toTgtArr = preset.target;
      startFlight({
        toPos: new THREE.Vector3(...toPosArr),
        toTarget: new THREE.Vector3(...toTgtArr),
        toMode: 'hotel',
        revealStart: 0,
        revealEnd: 0,
        duration: 1.05,
        arcLift: 4.5,
      });
    }
  }

  function setActiveRoute(routeId) {
    activeRouteId = routeId || null;
    for (const [id, grp] of interior.routeVisuals.entries()) {
      grp.visible = id === activeRouteId;
    }
    const routeObj =
      (hotelData.wayfindingRoutes || []).find((r) => r.id === activeRouteId) || null;
    callbacks.onRouteChange?.(routeObj);

    if (routeObj) {
      interiorLevel = 'all';
      callbacks.onLevelFilterChange?.('all');
      xrayTarget = 1.0;
      callbacks.onXrayChange?.(true);
      setHotelContextVisible(true);
      clearRoomSelection();
      startFlight({
        toPos: new THREE.Vector3(...routeObj.camPos),
        toTarget: new THREE.Vector3(...routeObj.camTarget),
        toMode: 'hotel',
        revealStart: mode === 'apartment' ? 1 : 0,
        revealEnd: 0,
        duration: 1.2,
        arcLift: 5.0,
      });
    }
  }

  function applyRoofAndHighlight(revealAmount) {
    const roofGroup = hotel.apartmentRoofGroup;
    const hlGroup = hotel.apartmentHighlightGroup;

    roofGroup.visible = revealAmount < 0.85;
    roofGroup.position.y = revealAmount * 6.0;
    roofGroup.traverse((obj) => {
      if (obj.material) {
        obj.material.transparent = true;
        obj.material.opacity = THREE.MathUtils.clamp((1 - revealAmount * 1.25) * 0.88, 0, 0.88);
      }
    });

    hlGroup.visible = revealAmount < 0.65;
    hlGroup.traverse((obj) => {
      if (obj.isMesh && !obj.userData?.isApartmentTarget && obj.material) {
        obj.material.opacity = THREE.MathUtils.clamp((1 - revealAmount * 1.6) * 0.38, 0, 0.38);
      }
      if (obj.isLineSegments && obj.material) {
        obj.material.opacity = THREE.MathUtils.clamp((1 - revealAmount * 1.6) * 0.92, 0, 0.92);
      }
    });
  }

  function startFlight({ toPos, toTarget, toMode, revealStart, revealEnd, duration, arcLift }) {
    if (instantTransitions) {
      camera.position.copy(toPos);
      controls.target.copy(toTarget);
      controls.update();
      applyRoofAndHighlight(revealEnd);
      xrayCurrent = xrayTarget;
      applyXrayBlend(xrayCurrent);
      mode = toMode;
      anim = null;
      controls.enabled = true;
      callbacks.onModeChange?.(mode);
      return;
    }
    mode = 'transition';
    controls.enabled = false;
    anim = {
      elapsed: 0,
      duration: duration ?? camCfg.flyDurationSec,
      fromPos: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPos: toPos.clone(),
      toTarget: toTarget.clone(),
      arcLift: arcLift ?? camCfg.flyArcLift,
      revealStart,
      revealEnd,
      toMode,
    };
    callbacks.onModeChange?.('transition');
  }

  function setCameraPose(posArr, targetArr) {
    camera.position.set(...posArr);
    controls.target.set(...targetArr);
    controls.update();
  }

  function flyToApartment(preset = 'topDown') {
    const offsetCfg =
      preset === 'purePlan'
        ? camCfg.apartmentPurePlanOffset
        : preset === 'perspective'
          ? camCfg.apartmentPerspectiveOffset
          : preset === 'backside' && camCfg.apartmentBacksideOffset
            ? camCfg.apartmentBacksideOffset
            : camCfg.apartmentTopDownOffset;

    const { position, target } = getApartmentPose(offsetCfg);
    const isAlreadyInApt = mode === 'apartment';

    setXrayMode(false, false);

    startFlight({
      toPos: position,
      toTarget: target,
      toMode: 'apartment',
      revealStart: isAlreadyInApt ? 1 : 0,
      revealEnd: 1,
      duration: isAlreadyInApt ? 0.75 : camCfg.flyDurationSec,
      arcLift: isAlreadyInApt ? 1.5 : camCfg.flyArcLift,
    });
  }

  function flyToHotel(preset = 'overview') {
    const cfg =
      preset === 'photoAngle'
        ? camCfg.hotelPhotoAngle
        : preset === 'interior'
          ? camCfg.hotelInteriorAngle
          : camCfg.hotelOverview;
    const toPos = new THREE.Vector3(...cfg.position);
    const toTarget = new THREE.Vector3(...cfg.target);
    const isAlreadyInHotel = mode === 'hotel';

    setHotelContextVisible(true);
    clearRoomSelection();
    if (preset !== 'interior') {
      setXrayMode(false, false);
    } else {
      setXrayMode(true, false);
    }

    startFlight({
      toPos,
      toTarget,
      toMode: 'hotel',
      revealStart: isAlreadyInHotel ? 0 : 1,
      revealEnd: 0,
      duration: isAlreadyInHotel ? 0.85 : camCfg.flyDurationSec,
      arcLift: isAlreadyInHotel ? 4.0 : camCfg.flyArcLift,
    });
  }

  function focusHotelPoi(poiId) {
    const poi = (hotelData.pointsOfInterest || []).find((p) => p.id === poiId);
    if (!poi) return;
    setHotelContextVisible(true);
    clearRoomSelection();
    if (poi.xrayOnSelect) {
      if (poi.id === 'parking-stalls') {
        interiorLevel = 'garage-2';
        callbacks.onLevelFilterChange?.('garage-2');
      } else {
        interiorLevel = 'all';
        callbacks.onLevelFilterChange?.('all');
      }
      xrayTarget = 1.0;
      callbacks.onXrayChange?.(true);
    } else if (xrayTarget > 0.5) {
      setXrayMode(false, false);
    }
    startFlight({
      toPos: new THREE.Vector3(...poi.camPos),
      toTarget: new THREE.Vector3(...poi.camTarget),
      toMode: 'hotel',
      revealStart: mode === 'apartment' ? 1 : 0,
      revealEnd: 0,
      duration: 1.0,
      arcLift: 3.2,
    });
    callbacks.onPoiSelect?.(poi);
  }

  function focusRoom(roomId) {
    const room = apartmentData.rooms.find((r) => r.id === roomId);
    if (!room || !hotel.apartmentAnchor) return;

    selectRoom(roomId);
    const [lx, lz] = room.labelPos;
    const roomWorld = new THREE.Vector3(lx, 1.0, -lz);
    hotel.apartmentAnchor.localToWorld(roomWorld);

    const camOff = new THREE.Vector3(0.2, 11.5, 4.2).applyQuaternion(aptWorldQuat);
    startFlight({
      toPos: roomWorld.clone().add(camOff),
      toTarget: roomWorld,
      toMode: 'apartment',
      revealStart: 1,
      revealEnd: 1,
      duration: 0.75,
      arcLift: 1.0,
    });
  }

  function setHotelContextVisible(visible) {
    showHotelContext = visible;
    for (const grp of hotel.contextGroups) {
      grp.visible = visible;
    }
    terrain.group.visible = visible;
    interior.group.visible = visible && xrayCurrent > 0.03;
  }

  function selectRoom(roomId) {
    activeRoomId = roomId;
    updateRoomOverlays();
    const room = apartmentData.rooms.find((r) => r.id === roomId) || null;
    callbacks.onRoomSelect?.(room);
  }

  function clearRoomSelection() {
    activeRoomId = null;
    hoveredRoomId = null;
    updateRoomOverlays();
    callbacks.onRoomSelect?.(null);
  }

  function updateRoomOverlays() {
    for (const [id, mesh] of apartment.roomOverlays.entries()) {
      if (id === activeRoomId) mesh.material.opacity = 0.22;
      else if (id === hoveredRoomId) mesh.material.opacity = 0.13;
      else mesh.material.opacity = 0.0;
    }
  }

  // Raycasting
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointer(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);

    if (mode === 'hotel') {
      const hits = raycaster.intersectObjects(hotel.clickTargets, false);
      const hit = hits.length > 0;
      if (hit !== isHoveringTarget) {
        isHoveringTarget = hit;
        renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
        callbacks.onTargetHover?.(hit);
      }
    } else if (mode === 'apartment') {
      const hits = raycaster.intersectObjects(apartment.roomMeshes, false);
      const hitId = hits.length > 0 ? hits[0].object.userData.roomId : null;
      if (hitId !== hoveredRoomId) {
        hoveredRoomId = hitId;
        updateRoomOverlays();
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
        const room = hitId ? hits[0].object.userData.room : null;
        callbacks.onRoomHover?.(room);
      }
    }
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (moved > 6) return;

    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);

    if (mode === 'hotel') {
      const hits = raycaster.intersectObjects(hotel.clickTargets, false);
      if (hits.length > 0) {
        flyToApartment('topDown');
      }
    } else if (mode === 'apartment') {
      const hits = raycaster.intersectObjects(apartment.roomMeshes, false);
      if (hits.length > 0) {
        const roomId = hits[0].object.userData.roomId;
        selectRoom(roomId === activeRoomId ? null : roomId);
      }
    }
  });

  const handleResize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  const projVec = new THREE.Vector3();
  function projectToScreen(worldVec) {
    projVec.copy(worldVec).project(camera);
    const w = container.clientWidth;
    const h = container.clientHeight;
    return {
      x: (projVec.x * 0.5 + 0.5) * w,
      y: (-projVec.y * 0.5 + 0.5) * h,
      visible: projVec.z < 1.0 && projVec.z > -1.0,
    };
  }

  const roomWorldLabels = apartment.roomLabels.map((item) => {
    const worldPos = item.localPos.clone();
    if (hotel.apartmentAnchor) {
      hotel.apartmentAnchor.localToWorld(worldPos);
    }
    return { room: item.room, worldPos };
  });

  let pulseTime = 0;
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    pulseTime += dt;

    if (Math.abs(xrayCurrent - xrayTarget) > 0.004) {
      xrayCurrent = THREE.MathUtils.lerp(xrayCurrent, xrayTarget, Math.min(1, dt * 8.0));
      if (Math.abs(xrayCurrent - xrayTarget) <= 0.004) xrayCurrent = xrayTarget;
      applyXrayBlend(xrayCurrent);
    }

    if (activeRouteId) {
      interior.updateWayfindingAnimation(pulseTime, activeRouteId);
    }

    if (anim) {
      anim.elapsed += dt;
      const rawT = Math.min(anim.elapsed / anim.duration, 1);
      const t = easeInOutCubic(rawT);

      const mid = anim.fromPos.clone().lerp(anim.toPos, 0.5);
      mid.y += anim.arcLift;

      const omt = 1 - t;
      camera.position
        .copy(anim.fromPos)
        .multiplyScalar(omt * omt)
        .addScaledVector(mid, 2 * omt * t)
        .addScaledVector(anim.toPos, t * t);

      controls.target.lerpVectors(anim.fromTarget, anim.toTarget, t);

      const rev = THREE.MathUtils.lerp(anim.revealStart, anim.revealEnd, t);
      applyRoofAndHighlight(rev);

      if (rawT >= 1) {
        mode = anim.toMode;
        anim = null;
        controls.enabled = true;

        if (mode === 'apartment') {
          controls.minDistance = 5.5;
          controls.maxDistance = 44;
          controls.minPolarAngle = 0.03;
          controls.maxPolarAngle = Math.PI * 0.46;
          renderer.domElement.style.cursor = 'grab';
        } else {
          controls.minDistance = 12;
          controls.maxDistance = 205;
          controls.minPolarAngle = 0.08;
          controls.maxPolarAngle = Math.PI * 0.475;
          renderer.domElement.style.cursor = 'grab';
        }

        callbacks.onModeChange?.(mode);
      }
    } else if (mode === 'hotel') {
      const pulse = 0.34 + Math.sin(pulseTime * 2.6) * 0.08 + (isHoveringTarget ? 0.16 : 0);
      hotel.apartmentHighlightGroup.traverse((obj) => {
        if (obj.isMesh && !obj.userData?.isApartmentTarget && obj.material) {
          obj.material.opacity = pulse;
        }
      });
    }

    controls.update();
    renderer.render(scene, camera);

    if (callbacks.onFrameProjections) {
      const hotelPin = projectToScreen(aptBadgeWorld);
      const poiPins = poiWorldMarkers.map((pm) => ({
        poi: pm.poi,
        screen: projectToScreen(pm.worldPos),
      }));
      const housePins = houseWorldMarkers.map((hm) => ({
        house: hm.house,
        screen: projectToScreen(hm.worldPos),
      }));
      const zonePins = zoneWorldMarkers.map((zm) => ({
        zone: zm.zone,
        screen: projectToScreen(zm.worldPos),
      }));
      const roomPins = roomWorldLabels.map((rl) => ({
        room: rl.room,
        screen: projectToScreen(rl.worldPos),
      }));
      callbacks.onFrameProjections({
        mode,
        xrayActive: xrayTarget > 0.5 || xrayCurrent > 0.2,
        interiorLevel,
        hotelPin,
        poiPins,
        housePins,
        zonePins,
        roomPins,
      });
    }
  }

  animate();

  return {
    interiorZones: INTERIOR_ZONES,
    flyToApartment,
    flyToHotel,
    focusHotelPoi,
    focusInteriorZone,
    focusRoom,
    setCameraPose,
    setXrayMode,
    getXrayMode: () => xrayTarget > 0.5,
    setInteriorLevelFilter,
    getInteriorLevelFilter: () => interiorLevel,
    selectWayfindingRoute: setActiveRoute,
    getActiveRouteId: () => activeRouteId,
    setHotelContextVisible: (v) => setHotelContextVisible(v),
    getHotelContextVisible: () => showHotelContext,
    setInstantTransitions: (v) => {
      instantTransitions = Boolean(v);
    },
    getMode: () => mode,
  };
}
