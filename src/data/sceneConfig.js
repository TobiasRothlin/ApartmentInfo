/**
 * Editable Scene, Lighting, Material Palette, and Camera Configuration.
 * Calibrated for Peaks Place Laax (8 Houses A-H, Podium, X-Ray Wayfinding & Apartment A4.1).
 */

export const sceneConfig = {
  // Crisp Swiss Alpine daylight sky & subtle mountain-valley haze
  atmosphere: {
    skyTopColor: '#3674b5',
    skyHorizonColor: '#d7e7f5',
    fogColor: '#d7e7f5',
    fogNear: 185,
    fogFar: 500,
  },

  // Lighting setup (warm afternoon Alpine sunlight + soft sky bounce)
  lighting: {
    ambientColor: '#e6f0fa',
    ambientIntensity: 0.80,
    hemiSkyColor: '#cce2f8',
    hemiGroundColor: '#667554',
    hemiIntensity: 0.72,
    sunColor: '#fff5e2',
    sunIntensity: 1.85,
    sunPosition: [62, 82, 88],
    fillLightColor: '#b4d2ef',
    fillLightIntensity: 0.58,
    fillLightPosition: [-68, 42, -45],
  },

  // Photo-, CAD-, and video-faithful material palette
  palette: {
    // Upper apartment houses A-H (raw architectural concrete fins/slabs, warm grey-taupe plaster, champagne-bronze mesh)
    concreteFinWall: '#c9c7c0',
    balconySlabConcrete: '#b6b4ae',
    timberFacade: '#ab9788',          // Warm blush-taupe mineral stucco facade (videos 17.11.21 & drone photo)
    timberBalconySlat: '#b59870',     // Warm champagne-bronze expanded diamond metal mesh railing (video 17.11.45)
    balconyHandrailSilver: '#d0d4d8', // Brushed silver tubular handrail hovering above bronze mesh
    oakWindowFrame: '#b5844e',        // Natural warm oak interior & reception frames
    lightOakDoor: '#c7a06e',          // Light-oak apartment entrance door (video 17.11.41)
    darkMetalTrim: '#2f3237',         // Anthracite/dark bronze exterior window frames, coping & mullions
    sedumRoof: '#6c7c48',             // Alpine green/ochre sedum roof
    roofMembrane: '#505356',
    penthouseDeck: '#8c8d8a',         // Recessed East penthouse roof-terrace paving slabs
    glassTint: '#233b4a',
    canopyGlassTint: '#8ebac0',       // Sea-green tempered Reception canopy glass (video 17.11.21 58s)
    frostedGlassTint: '#c6d4d6',      // Frosted satin glass balustrades (Wellness, Patio, Tiefgarage, Attika)
    glassWarmInterior: '#f6d19c',
    schematicEdgeLine: '#23201d',

    // Highlighted apartment A4.1 (schematic red highlight)
    highlightRed: '#e11d48',
    highlightRedRoof: '#f43f5e',
    highlightEmissive: '#be123c',

    // Lower podium & surroundings (Valser quartzite stone, green sedum roof, street, water, forest)
    stoneWall: '#989b94',
    greenRoof: '#6d844c',
    gravelPath: '#cbc4b4',
    pavement: '#52565c',
    roadAsphalt: '#43474d',
    roadMarking: '#e5e7eb',
    curbStone: '#b2afa7',
    pondWater: '#2c9398',
    terrainGrass: '#748d4d',
    terrainContour: '#54663d',
    pineTree: '#345536',
    pineTreeAlt: '#43683f',
    pineTrunk: '#523b29',

    // Interior Hotel & Underground Wayfinding palette (matched to videos 17.11.23..46)
    tunnelWallTaupe: '#9d8c7f',
    corridorCarpet: '#51565e',
    garageConcrete: '#72767c',
    garageYellowLine: '#facc15',
    garageRedStencil: '#ef4444',
    elevatorSteel: '#b8c0c8',
    elevatorShaftGlow: '#38bdf8',
    skiLockerOak: '#c69757',
    fireplaceGlow: '#fb923c',
    spaPoolAqua: '#2dd4bf',

    // Apartment A4.1 interior palette (matched to IMG_0627 4K walkthrough)
    interiorWall: '#f4f2ec',
    exteriorWallCut: '#d8d3c8',
    oakFloor: '#ba8952',              // Warm honey-oak planks
    bathroomWallTile: '#9b9185',      // Warm beige-grey horizontal stone tiles
    bathroomTile: '#4a4e54',          // Dark charcoal slate floor tiles
    balconyDeck: '#36393e',           // Dark slate balcony tiles
    kitchenWood: '#5c4c3f',           // Dark matte taupe upper cabinets
    kitchenLowerWood: '#b58b5c',      // Warm light-oak lower cabinets
    kitchenCounter: '#1f2124',        // Black granite countertop
    kitchenBacksplash: '#181d22',     // Dark reflective glass backsplash
    sofaFabric: '#45484d',            // Charcoal-grey living room sofa
    balconySofaFabric: '#9982a6',     // Lavender-mauve outdoor L-sofa
    diningChairBlue: '#3b677f',       // Petrol-blue molded shell chairs
    credenzaMint: '#9dc2c8',          // Pastel mint-blue sideboard
    sageCloth: '#87b0a2',             // Sage cloth accent table
    beddingWhite: '#f8f7f3',
    frostedGlass: '#dce2e6',
    darkOakDoor: '#6e523a',
    accentTextile: '#8f7d6a',
  },

  // Camera presets & fly-in animation settings
  camera: {
    fov: 42,
    near: 0.2,
    far: 740,

    // Full panoramic view of all 8 Houses (A-H) + Wellness + Forecourt + Roundabout + Lag Isla pier/tower
    hotelOverview: {
      position: [-58, 58, 140],
      target: [-2, 4, 12],
    },

    // Front approach angle across the turnaround plaza matching front exterior photography & video 17.11.21
    hotelPhotoAngle: {
      position: [48.5, 5.2, 26.5],
      target: [25.5, 3.5, -4.5],
    },

    // X-Ray Interior Wayfinding Cutaway overview showing Garages -1/-2, ZG Skiraum, M Lobby, Flat M Hallway, Spa & Haus A
    hotelInteriorAngle: {
      position: [2, 36, 86],
      target: [-6, 3.8, -15],
    },

    // Apartment A4.1 view settings (relative to apartment center in world space)
    apartmentTopDownOffset: {
      positionOffset: [0.8, 25.0, 7.2],
      targetOffset: [0.6, 0.8, 1.25],
    },
    apartmentPurePlanOffset: {
      positionOffset: [0.6, 27.8, 2.2],
      targetOffset: [0.6, 0.8, 0.45],
    },
    apartmentPerspectiveOffset: {
      positionOffset: [-9.2, 11.6, 17.2],
      targetOffset: [0.5, 0.9, 0.8],
    },
    apartmentBacksideOffset: {
      positionOffset: [3.2, 10.5, -21.5],
      targetOffset: [1.5, 0.8, -4.5],
    },

    flyDurationSec: 1.65,
    flyArcLift: 11,
  },
};
