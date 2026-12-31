import { createHotelScene } from './scene.js';
import { apartmentData } from '../data/apartmentData.js';
import { hotelData } from '../data/hotelData.js';

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('scene-container');
  const hotelPinEl = document.getElementById('hotel-apt-pin');
  const housePinsContainer = document.getElementById('house-pins-container');
  const poiPinsContainer = document.getElementById('poi-pins-container');
  const zonePinsContainer = document.getElementById('zone-pins-container');
  const roomPinsContainer = document.getElementById('room-pins-container');
  const routeButtonsContainer = document.getElementById('route-buttons-container');
  const levelFilterBar = document.getElementById('level-filter-bar');
  const wayfindingBar = document.getElementById('wayfinding-bar');
  const modeBadge = document.getElementById('mode-badge');
  const backHotelBtn = document.getElementById('btn-back-hotel');
  const hotelControls = document.getElementById('hotel-controls');
  const apartmentControls = document.getElementById('apartment-controls');

  const routeInfoCard = document.getElementById('route-info-card');
  const routeColorDot = document.getElementById('route-color-dot');
  const routeWalkTime = document.getElementById('route-walk-time');
  const routeInfoTitle = document.getElementById('route-info-title');
  const routeStepsList = document.getElementById('route-steps-list');
  const btnCloseRoute = document.getElementById('btn-close-route');
  const btnRouteEnterApt = document.getElementById('btn-route-enter-apt');

  const poiInfoCard = document.getElementById('poi-info-card');
  const poiInfoTitle = document.getElementById('poi-info-title');
  const poiInfoSub = document.getElementById('poi-info-sub');
  const poiInfoDesc = document.getElementById('poi-info-desc');
  const btnClosePoi = document.getElementById('btn-close-poi');

  const roomInfoCard = document.getElementById('room-info-card');
  const roomInfoName = document.getElementById('room-info-name');
  const roomInfoEn = document.getElementById('room-info-en');
  const roomInfoArea = document.getElementById('room-info-area');
  const roomInfoDesc = document.getElementById('room-info-desc');
  const interactionHint = document.getElementById('interaction-hint');

  const btnHotelOverview = document.getElementById('btn-hotel-overview');
  const btnHotelPhoto = document.getElementById('btn-hotel-photo');
  const btnToggleXray = document.getElementById('btn-toggle-xray');
  const btnToggleHouses = document.getElementById('btn-toggle-houses');
  const btnTogglePois = document.getElementById('btn-toggle-pois');
  const btnEnterApt = document.getElementById('btn-enter-apt');

  const btnAptTopDown = document.getElementById('btn-apt-topdown');
  const btnAptPlan = document.getElementById('btn-apt-plan');
  const btnAptPersp = document.getElementById('btn-apt-persp');
  const btnAptBack = document.getElementById('btn-apt-back');
  const aptViewBtns = [btnAptTopDown, btnAptPlan, btnAptPersp, btnAptBack];
  const btnToggleContext = document.getElementById('btn-toggle-context');
  const btnToggleLabels = document.getElementById('btn-toggle-labels');

  const levelBtns = Array.from(document.querySelectorAll('#level-filter-bar [data-level]'));

  let showRoomLabels = true;
  let showPois = true;
  let showHouses = true;
  let isXrayEnabled = false;
  let selectedRoomId = null;
  let selectedPoiId = null;

  // 1. Create Rooftop Badges for All 8 Houses (Haus A through Haus H)
  const housePinElements = new Map();
  for (const wing of hotelData.wings || []) {
    const badge = document.createElement('div');
    badge.className = 'house-pin hidden';
    badge.innerHTML = `${wing.shortLabel} <span class="text-slate-400 font-normal">· ${wing.attikaOg}</span>`;
    housePinsContainer.appendChild(badge);
    housePinElements.set(wing.id, badge);
  }

  // 2. Create Clickable Hotel Guide POI Pins (Exterior Mode)
  const poiPinElements = new Map();
  for (const poi of hotelData.pointsOfInterest || []) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'poi-pin pointer-events-auto';
    btn.innerHTML = `<span class="poi-dot"></span><span>${poi.label}</span>`;
    btn.addEventListener('click', () => {
      controller.focusHotelPoi(poi.id);
    });
    poiPinsContainer.appendChild(btn);
    poiPinElements.set(poi.id, btn);
  }

  // 3. Create One-Tap Renter Wayfinding Route Buttons
  const routeBtnElements = new Map();
  for (const route of hotelData.wayfindingRoutes || []) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'route-pill-btn';
    btn.innerHTML = `<span class="inline-block w-2 h-2 rounded-full" style="background:${route.color}"></span><span>${route.shortLabel}</span>`;
    btn.addEventListener('click', () => {
      const nextId = controller.getActiveRouteId() === route.id ? null : route.id;
      updatePoiCard(null);
      controller.selectWayfindingRoute(nextId);
    });
    routeButtonsContainer.appendChild(btn);
    routeBtnElements.set(route.id, btn);
  }

  // 4. Create Clickable Room Labels for Apartment A4.1
  const roomPinElements = new Map();
  for (const room of apartmentData.rooms) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'room-pin pointer-events-auto hidden';
    btn.innerHTML = `<div class="font-semibold">${room.name}</div><div class="text-[10px] text-rose-200">${room.area}</div>`;
    btn.addEventListener('click', () => {
      controller.focusRoom(room.id);
    });
    roomPinsContainer.appendChild(btn);
    roomPinElements.set(room.id, btn);
  }

  const zonePinElements = new Map();

  function setActiveButtons(group, activeBtn) {
    for (const b of group) {
      b.classList.toggle('active', b === activeBtn);
    }
  }

  function syncLevelFilterBar(activeLevel) {
    const showFilter = isXrayEnabled && typeof controller !== 'undefined' && controller.getMode() !== 'apartment';
    levelFilterBar.classList.toggle('hidden', !showFilter);
    levelFilterBar.classList.toggle('flex', showFilter);
    for (const btn of levelBtns) {
      btn.classList.toggle('active', btn.dataset.level === activeLevel);
    }
  }

  function updateRouteCard(route) {
    for (const [id, btn] of routeBtnElements.entries()) {
      btn.classList.toggle('active', Boolean(route && route.id === id));
    }
    if (!route) {
      routeInfoCard.classList.add('hidden');
      return;
    }
    routeColorDot.style.background = route.color;
    routeWalkTime.textContent = route.durationWalk || '';
    routeInfoTitle.textContent = route.label;
    routeStepsList.innerHTML = (route.steps || [])
      .map((s) => `<li class="pl-0.5">${s}</li>`)
      .join('');
    routeInfoCard.classList.remove('hidden');
  }

  function updatePoiCard(poi) {
    selectedPoiId = poi ? poi.id : null;
    for (const [id, el] of poiPinElements.entries()) {
      el.classList.toggle('active', id === selectedPoiId);
    }
    if (!poi) {
      poiInfoCard.classList.add('hidden');
      return;
    }
    poiInfoTitle.textContent = poi.label;
    poiInfoSub.textContent = poi.subtitle;
    poiInfoDesc.textContent = poi.details;
    poiInfoCard.classList.remove('hidden');
  }

  function updateRoomCard(room) {
    if (!room) {
      roomInfoCard.classList.add('hidden');
      return;
    }
    roomInfoName.textContent = room.name;
    roomInfoEn.textContent = room.nameEn;
    roomInfoArea.textContent = room.area;
    roomInfoDesc.textContent = room.details || '';
    roomInfoCard.classList.remove('hidden');
  }

  const controller = createHotelScene(container, {
    onModeChange(newMode) {
      const inApt = newMode === 'apartment';
      const inTransition = newMode === 'transition';

      if (inTransition) {
        modeBadge.textContent = 'Flying...';
        hotelPinEl.classList.add('hidden');
        for (const el of housePinElements.values()) el.classList.add('hidden');
        for (const el of poiPinElements.values()) el.classList.add('hidden');
        for (const el of zonePinElements.values()) el.classList.add('hidden');
        for (const el of roomPinElements.values()) el.classList.add('hidden');
        return;
      }

      modeBadge.textContent = inApt
        ? 'Apartment A4.1'
        : isXrayEnabled
          ? 'Inside Hotel (Cutaway)'
          : 'Hotel View';

      backHotelBtn.classList.toggle('hidden', !inApt);
      backHotelBtn.classList.toggle('inline-flex', inApt);

      wayfindingBar.classList.toggle('hidden', inApt);
      wayfindingBar.classList.toggle('flex', !inApt);

      hotelControls.classList.toggle('hidden', inApt);
      hotelControls.classList.toggle('flex', !inApt);

      apartmentControls.classList.toggle('hidden', !inApt);
      apartmentControls.classList.toggle('flex', inApt);

      syncLevelFilterBar(controller.getInteriorLevelFilter());

      if (inApt) {
        updatePoiCard(null);
        updateRouteCard(null);
        interactionHint.textContent =
          'Drag to tilt/rotate · Scroll to zoom · Click any room or "4 HAUS A Lift" · Esc to return';
      } else if (isXrayEnabled) {
        roomInfoCard.classList.add('hidden');
        interactionHint.textContent =
          'Dollhouse Cutaway · Filter floors above or click any room label to zoom in · Click red Apt. A4.1 to enter';
      } else {
        roomInfoCard.classList.add('hidden');
        interactionHint.textContent =
          'Drag to orbit · Scroll to zoom · Click a Route or "Inside Hotel (Cutaway)" to explore Spa, Lobby & Garages';
      }
    },

    onXrayChange(enabled) {
      isXrayEnabled = Boolean(enabled);
      btnToggleXray.classList.toggle('active', enabled);
      if (typeof controller !== 'undefined') {
        if (controller.getMode() === 'hotel') {
          modeBadge.textContent = enabled ? 'Inside Hotel (Cutaway)' : 'Hotel View';
        }
        syncLevelFilterBar(controller.getInteriorLevelFilter());
      }
      if (enabled) {
        setActiveButtons([btnHotelOverview, btnHotelPhoto], null);
        updatePoiCard(null);
      }
    },

    onLevelFilterChange(levelKey) {
      syncLevelFilterBar(levelKey);
    },

    onRouteChange(route) {
      updateRouteCard(route);
    },

    onPoiSelect(poi) {
      updatePoiCard(poi);
    },

    onTargetHover(hovered) {
      hotelPinEl.classList.toggle('hovered', hovered);
    },

    onRoomHover(room) {
      if (!selectedRoomId) {
        updateRoomCard(room);
      }
    },

    onRoomSelect(room) {
      selectedRoomId = room ? room.id : null;
      updateRoomCard(room);
      for (const [id, el] of roomPinElements.entries()) {
        el.classList.toggle('active', id === selectedRoomId);
      }
    },

    onFrameProjections({
      mode,
      xrayActive,
      interiorLevel,
      hotelPin,
      poiPins,
      housePins,
      zonePins,
      roomPins,
    }) {
      const inXray = Boolean(xrayActive);

      const showHotelPin = mode === 'hotel' && hotelPin.visible;
      hotelPinEl.classList.toggle('hidden', !showHotelPin);
      if (showHotelPin) {
        hotelPinEl.style.transform = `translate(${hotelPin.x}px, ${hotelPin.y}px) translate(-50%, -100%)`;
      }

      // Hide rooftop house badges during Cutaway mode so they never clutter the interior view
      const showHouseBadges = mode === 'hotel' && showHouses && !inXray;
      for (const { house, screen } of housePins || []) {
        const el = housePinElements.get(house.id);
        if (!el) continue;
        const vis = showHouseBadges && house.id !== 'haus-a' && screen.visible;
        el.classList.toggle('hidden', !vis);
        if (vis) {
          el.style.transform = `translate(${screen.x}px, ${screen.y}px) translate(-50%, -100%)`;
        }
      }

      // Exterior POI pins appear in Exterior Hotel View; Cutaway Zone Pins appear in Cutaway View!
      const showExteriorPois = mode === 'hotel' && showPois && !inXray;
      for (const { poi, screen } of poiPins || []) {
        const el = poiPinElements.get(poi.id);
        if (!el) continue;
        const vis = showExteriorPois && !poi.onlyInXray && screen.visible;
        el.classList.toggle('hidden', !vis);
        if (vis) {
          el.style.transform = `translate(${screen.x}px, ${screen.y}px) translate(-50%, -100%)`;
        }
      }

      const showZones = mode === 'hotel' && showPois && inXray;
      for (const { zone, screen } of zonePins || []) {
        const el = zonePinElements.get(zone.id);
        if (!el) continue;
        const matchesLevel = zone.levels.includes(interiorLevel);
        const vis = showZones && matchesLevel && screen.visible;
        el.classList.toggle('hidden', !vis);
        if (vis) {
          el.style.transform = `translate(${screen.x}px, ${screen.y}px) translate(-50%, -100%)`;
        }
      }

      const showRooms = mode === 'apartment' && showRoomLabels;
      for (const { room, screen } of roomPins) {
        const el = roomPinElements.get(room.id);
        if (!el) continue;
        const vis = showRooms && screen.visible;
        el.classList.toggle('hidden', !vis);
        if (vis) {
          el.style.transform = `translate(${screen.x}px, ${screen.y}px) translate(-50%, -50%)`;
        }
      }
    },
  });

  // 5. Create Clickable Interior Zone Badges from controller.interiorZones
  for (const zone of controller.interiorZones || []) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zone-pin pointer-events-auto hidden';
    btn.innerHTML = `<span class="inline-block w-2 h-2 rounded-full" style="background:${zone.color}"></span><span>${zone.label}</span>`;
    btn.addEventListener('click', () => {
      controller.focusInteriorZone(zone.id);
    });
    zonePinsContainer.appendChild(btn);
    zonePinElements.set(zone.id, btn);
  }

  // Wire Level Filter Buttons
  for (const btn of levelBtns) {
    btn.addEventListener('click', () => {
      const levelKey = btn.dataset.level || 'all';
      if (levelKey !== 'all' && controller.getActiveRouteId()) {
        controller.selectWayfindingRoute(null);
      }
      controller.setInteriorLevelFilter(levelKey, true);
    });
  }

  // Wire UI Events
  hotelPinEl.addEventListener('click', () => {
    setActiveButtons(aptViewBtns, btnAptTopDown);
    controller.flyToApartment('topDown');
  });

  btnEnterApt.addEventListener('click', () => {
    setActiveButtons(aptViewBtns, btnAptTopDown);
    controller.flyToApartment('topDown');
  });

  btnRouteEnterApt.addEventListener('click', () => {
    setActiveButtons(aptViewBtns, btnAptTopDown);
    controller.flyToApartment('topDown');
  });

  backHotelBtn.addEventListener('click', () => {
    setActiveButtons([btnHotelOverview, btnHotelPhoto], btnHotelOverview);
    controller.flyToHotel('overview');
  });

  btnHotelOverview.addEventListener('click', () => {
    setActiveButtons([btnHotelOverview, btnHotelPhoto], btnHotelOverview);
    updatePoiCard(null);
    controller.flyToHotel('overview');
  });

  btnHotelPhoto.addEventListener('click', () => {
    setActiveButtons([btnHotelOverview, btnHotelPhoto], btnHotelPhoto);
    updatePoiCard(null);
    controller.flyToHotel('photoAngle');
  });

  btnToggleXray.addEventListener('click', () => {
    const next = !controller.getXrayMode();
    controller.setXrayMode(next, true);
    if (!next) {
      setActiveButtons([btnHotelOverview, btnHotelPhoto], btnHotelOverview);
    }
  });

  btnToggleHouses.addEventListener('click', () => {
    showHouses = !showHouses;
    btnToggleHouses.classList.toggle('active', showHouses);
    btnToggleHouses.textContent = `Houses A–H: ${showHouses ? 'On' : 'Off'}`;
  });

  btnTogglePois.addEventListener('click', () => {
    showPois = !showPois;
    btnTogglePois.classList.toggle('active', showPois);
    btnTogglePois.textContent = `Guide: ${showPois ? 'On' : 'Off'}`;
    if (!showPois) updatePoiCard(null);
  });

  btnClosePoi.addEventListener('click', () => {
    updatePoiCard(null);
  });

  btnCloseRoute.addEventListener('click', () => {
    controller.selectWayfindingRoute(null);
  });

  btnAptTopDown.addEventListener('click', () => {
    setActiveButtons(aptViewBtns, btnAptTopDown);
    controller.flyToApartment('topDown');
  });

  btnAptPlan.addEventListener('click', () => {
    setActiveButtons(aptViewBtns, btnAptPlan);
    controller.flyToApartment('purePlan');
  });

  btnAptPersp.addEventListener('click', () => {
    setActiveButtons(aptViewBtns, btnAptPersp);
    controller.flyToApartment('perspective');
  });

  btnAptBack.addEventListener('click', () => {
    setActiveButtons(aptViewBtns, btnAptBack);
    controller.flyToApartment('backside');
  });

  btnToggleContext.addEventListener('click', () => {
    const next = !controller.getHotelContextVisible();
    controller.setHotelContextVisible(next);
    btnToggleContext.classList.toggle('active', next);
    btnToggleContext.textContent = `Hotel Context: ${next ? 'On' : 'Isolated'}`;
  });

  btnToggleLabels.addEventListener('click', () => {
    showRoomLabels = !showRoomLabels;
    btnToggleLabels.classList.toggle('active', showRoomLabels);
    btnToggleLabels.textContent = `Labels: ${showRoomLabels ? 'On' : 'Off'}`;
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (controller.getMode() === 'apartment') {
        setActiveButtons([btnHotelOverview, btnHotelPhoto], btnHotelOverview);
        controller.flyToHotel('overview');
      } else if (controller.getActiveRouteId()) {
        controller.selectWayfindingRoute(null);
      } else if (controller.getXrayMode()) {
        setActiveButtons([btnHotelOverview, btnHotelPhoto], btnHotelOverview);
        controller.setXrayMode(false, true);
      }
    }
  });

  // Support shareable renter deep-links & QA camera presets:
  // ?route=..., ?poi=..., ?view=forecourt|xray|cutaway|apt-..., ?level=all|level-m|level-zg|garage-1|garage-2,
  // ?zone=zone-snani, ?cam=x,y,z&target=tx,ty,tz, &instant=1
  const params = new URLSearchParams(window.location.search);
  const useInstant = params.get('instant') === '1';
  if (useInstant) {
    controller.setInstantTransitions(true);
  }
  const qRoute = params.get('route');
  const qPoi = params.get('poi');
  const qView = params.get('view');
  const qLevel = params.get('level');
  const qZone = params.get('zone');
  const qCam = params.get('cam');
  const qTarget = params.get('target');

  if (qRoute) {
    controller.selectWayfindingRoute(qRoute);
  } else if (qZone) {
    controller.focusInteriorZone(qZone);
  } else if (qLevel) {
    controller.setInteriorLevelFilter(qLevel, true);
  } else if (qPoi) {
    controller.focusHotelPoi(qPoi);
    if (params.get('xray') === '1') {
      controller.setXrayMode(true, false);
    }
  } else if (qView === 'forecourt') {
    setActiveButtons([btnHotelOverview, btnHotelPhoto], btnHotelPhoto);
    controller.flyToHotel('photoAngle');
  } else if (qView === 'xray' || qView === 'cutaway') {
    controller.setXrayMode(true, true);
  } else if (qView === 'apt-topdown') {
    setActiveButtons(aptViewBtns, btnAptTopDown);
    controller.flyToApartment('topDown');
  } else if (qView === 'apt-plan') {
    setActiveButtons(aptViewBtns, btnAptPlan);
    controller.flyToApartment('purePlan');
  } else if (qView === 'apt-persp') {
    setActiveButtons(aptViewBtns, btnAptPersp);
    controller.flyToApartment('perspective');
  } else if (qView === 'apt-back') {
    setActiveButtons(aptViewBtns, btnAptBack);
    controller.flyToApartment('backside');
  }

  if (qCam && qTarget) {
    const cNums = qCam.split(',').map(Number);
    const tNums = qTarget.split(',').map(Number);
    if (cNums.length === 3 && tNums.length === 3 && cNums.every(Number.isFinite) && tNums.every(Number.isFinite)) {
      controller.setCameraPose(cNums, tNums);
    }
  }

  if (useInstant) {
    requestAnimationFrame(() => controller.setInstantTransitions(false));
  }
});
