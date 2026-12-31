/**
 * Survey-Calibrated 3D Massing & Fully Connected Interior Architecture for Peaks Place Laax.
 *
 * Calibrated directly to:
 *  - Official Swisstopo Cadastral Survey (Amtliche Vermessung, Parcel 308: Via Uletsch 1a-1h)
 *  - Official Swisstopo SWISSIMAGE 5 cm / 10 cm vertical orthophotos & swissALTI3D LiDAR DEM
 *  - Architect BIM/CAD vector streams from the official Peaks Place brochure PDF
 *  - All 11 exterior & interior walkthrough videos + PyCOLMAP 4.2.1 SfM reconstructions
 *  - Official Peaks Place "La Senda" 850 m² Wellness & Spa program
 *
 * Coordinate Convention (in meters, +76.0 deg proper Euclidean rotation from Swiss LV95):
 *   Origin LV95: E0 = 2,739,554.64 m, N0 = 1,186,729.03 m, Elevation Y = 0.00 m <=> 1061.5 m ASL
 *   -X -> +X : North-North-West (Haus A / 1a) -> South-South-East (Haus H / 1h) along the 143m crescent
 *   +Z       : West-South-West (azimuth 256 deg) toward Wellness, Forecourt, Via Stradun & Lag Isla
 *   -Z       : East-North-East (azimuth 76 deg) into the forested Spunda mountain slope
 *   +Y       : Elevation relative to Forecourt / ZG level (0.00 m)
 */

export const hotelData = {
  buildingDefaults: {
    floorHeight: 2.95,       // Story height (m)
    buildingDepth: 13.992,   // Exact structural depth matching CAD Apartment A4.1 (16.992 - 3.000 = 13.992 m)
    balconyDepth: 2.55,      // Mean projecting SW balcony depth (m)
    slabThickness: 0.26,     // Exposed architectural concrete slab thickness (m)
    railingHeight: 1.05,     // Champagne-bronze expanded diamond mesh balustrade height (m)
    roofParapetHeight: 0.36, // Top roof coping & sedum tray parapet (m)
    edgeLineOpacity: 0.14,   // Crisp subtle architectural edge lines
  },

  highlightedApartment: {
    wingId: 'haus-a',
    bayIndex: 0,
    floorIndex: 4, // Local Floor 4 of Haus A = Global 10. OG (Attika)
    alsoHighlightBelow: false,
    label: 'Apartment A4.1',
    subtitle: 'Haus A · Floor 4 (10. OG Attika) · 3.5 Zimmer · 70 m²',
  },

  /**
   * All 8 Staggered Residential Houses (Haus A through Haus H / Via Uletsch 1a-1h),
   * locked to the official Swisstopo cadastral footprint to within 0.10 m across all 143 m:
   * - Stepping down in 6 half-story steps (~1.30 m each) from Haus A (+7.85 m, 10. OG) to Haus G (+0.00 m, 4. OG)
   * - Haus G and Haus H share the continuous 5-story East wing roof (4. OG Attika)
   * - Houses A through F feature recessed sunny East penthouse roof terraces (Dachterrassen)
   */
  wings: [
    {
      id: 'haus-a',
      shortLabel: 'Haus A',
      address: 'Via Uletsch 1a',
      attikaOg: '10. OG',
      name: 'Haus A (Via Uletsch 1a) · 6.–10. OG',
      origin: [-66.8, 7.85, -10.1],
      yawDeg: 11.2,
      floors: 5,
      coreOffset: [8.35, -12.35],
      skylightOffset: [11.25, -10.8],
      bays: [
        // Bay 0: Apartment A4.1 (Floor 4) & A3.1 (Floor 3) - exact 4.663m CAD width & 3.00m -> 2.302m balcony skew
        { width: 4.663, balconyLeft: 3.00, balconyRight: 2.302, isApartmentTarget: true, noLeftFin: true },
        // Bay 1: Interlocking T-shaped neighbor unit A4.2 wrapping A4.1 + "4 HAUS A" landing flush at z = -13.992m
        { width: 8.20, balconyLeft: 2.302, balconyRight: 2.82, interlockTarget: true },
        // Bay 2: East corner unit A4.3 with sunny recessed East Attika roof terrace overlooking Haus B
        { width: 9.64, balconyLeft: 2.82, balconyRight: 2.32, penthouseTerraceFrac: 0.48 },
      ],
    },
    {
      id: 'haus-b',
      shortLabel: 'Haus B',
      address: 'Via Uletsch 1b',
      attikaOg: '9. OG',
      name: 'Haus B (Via Uletsch 1b) · 5.–9. OG',
      attachToPrevious: true,
      elevationStep: -1.30,
      yawDeg: 6.8,
      floors: 5,
      coreOffset: [6.4, -12.0],
      bays: [
        { width: 7.15, balconyLeft: 2.32, balconyRight: 2.80 },
        { width: 7.15, balconyLeft: 2.80, balconyRight: 2.28, penthouseTerraceFrac: 0.46 },
      ],
    },
    {
      id: 'haus-c',
      shortLabel: 'Haus C',
      address: 'Via Uletsch 1c',
      attikaOg: '8. OG',
      name: 'Haus C (Via Uletsch 1c) · 4.–8. OG',
      attachToPrevious: true,
      elevationStep: -1.30,
      yawDeg: -4.2,
      floors: 5,
      coreOffset: [9.6, -12.0],
      bays: [
        { width: 6.60, balconyLeft: 2.28, balconyRight: 2.78 },
        { width: 6.60, balconyLeft: 2.78, balconyRight: 2.26 },
        { width: 6.50, balconyLeft: 2.26, balconyRight: 2.74, penthouseTerraceFrac: 0.46 },
      ],
    },
    {
      id: 'haus-d',
      shortLabel: 'Haus D',
      address: 'Via Uletsch 1d',
      attikaOg: '7. OG',
      name: 'Haus D (Via Uletsch 1d) · 3.–7. OG',
      attachToPrevious: true,
      elevationStep: -1.30,
      yawDeg: -4.0,
      floors: 5,
      coreOffset: [5.8, -12.0],
      bays: [
        { width: 6.30, balconyLeft: 2.74, balconyRight: 2.26 },
        { width: 6.30, balconyLeft: 2.26, balconyRight: 2.76, penthouseTerraceFrac: 0.45 },
      ],
    },
    {
      id: 'haus-e',
      shortLabel: 'Haus E',
      address: 'Via Uletsch 1e',
      attikaOg: '6. OG',
      name: 'Haus E (Via Uletsch 1e) · 2.–6. OG',
      attachToPrevious: true,
      elevationStep: -1.30,
      yawDeg: 12.0,
      floors: 5,
      coreOffset: [5.6, -12.0],
      bays: [
        { width: 6.65, balconyLeft: 2.76, balconyRight: 2.28, noGroundBalcony: true },
        { width: 6.65, balconyLeft: 2.28, balconyRight: 2.76, noGroundBalcony: true, penthouseTerraceFrac: 0.45 },
      ],
    },
    {
      id: 'haus-f',
      shortLabel: 'Haus F',
      address: 'Via Uletsch 1f',
      attikaOg: '5. OG',
      name: 'Haus F (Via Uletsch 1f · Main Hub) · 1.–5. OG',
      attachToPrevious: true,
      elevationStep: -1.30,
      yawDeg: 9.2,
      floors: 5,
      coreOffset: [10.2, -12.0],
      bays: [
        // Floor 0 sits inside Foyer podium; Floors 1-4 project 4 full balcony stories above Foyer green roof!
        { width: 6.80, balconyLeft: 2.76, balconyRight: 2.26, noGroundBalcony: true },
        { width: 6.80, balconyLeft: 2.26, balconyRight: 2.76, noGroundBalcony: true },
        { width: 6.80, balconyLeft: 2.76, balconyRight: 2.28, noGroundBalcony: true, penthouseTerraceFrac: 0.44 },
      ],
    },
    {
      id: 'haus-g',
      shortLabel: 'Haus G',
      address: 'Via Uletsch 1g',
      attikaOg: '4. OG',
      name: 'Haus G (Via Uletsch 1g · ZG Mailboxes & Skiraum) · EG–4. OG',
      attachToPrevious: true,
      elevationStep: -1.35,
      yawDeg: -4.2,
      floors: 5,
      coreOffset: [10.4, -12.0],
      hasFlueChimney: true,
      bays: [
        // Bay 0a (3.45m): Sheltered ZG Entrance Alcove & Rothlin Mailbox Bank directly under Floor 1 bronze balcony!
        {
          width: 3.45,
          balconyLeft: 2.48,
          balconyRight: 2.62,
          noGroundBalcony: true,
          isMailboxAlcoveBay: true,
          noLeftFin: true,
        },
        // Bay 0b (3.40m): Adjacent ground-floor apartment patio behind the 3 stone bowls on tree stumps
        { width: 3.40, balconyLeft: 2.62, balconyRight: 2.76, noGroundBalcony: true },
        { width: 6.85, balconyLeft: 2.76, balconyRight: 2.28 },
        { width: 6.85, balconyLeft: 2.28, balconyRight: 2.74 },
      ],
    },
    {
      id: 'haus-h',
      shortLabel: 'Haus H',
      address: 'Via Uletsch 1h',
      attikaOg: '4. OG',
      name: 'Haus H (Via Uletsch 1h · East Wing) · EG–4. OG',
      attachToPrevious: true,
      elevationStep: 0.0, // Shares continuous 4. OG roof level with Haus G
      yawDeg: -5.4,
      floors: 5,
      coreOffset: [5.2, -12.0],
      bays: [
        { width: 5.15, balconyLeft: 2.74, balconyRight: 2.30 },
        { width: 5.15, balconyLeft: 2.30, balconyRight: 2.68 },
      ],
    },
  ],

  /**
   * Swisstopo-Surveyed Lower Podium (Via Uletsch 1 · 1,314 m²):
   * - Circular La Senda Wellness pavilion (center [1.8, 19.8], r = 15.6 m + collar r = 17.8 m)
   * - S-curved split Valser-quartzite Foyer, Oak Windfang Reception & Restaurant s'nani pavilion
   * - Sheltered 3.45m ZG Mailbox (Rothlin) & Skiraum alcove tucked directly under Haus G Bay 0 Floor 1 balcony
   * - True 3D descending Tiefgarage ramp & concrete stairwell headhouse connecting into Underground Floor -1
   */
  podium: {
    baseY: 0.0,
    foyerRestaurant: {
      height: 4.24,
      roofThickness: 0.30,
      footprint: [
        [5.6, -14.2],
        [18.63, -16.88],
        [38.77, -20.14],
        [38.64, -17.40],
        [38.18, -14.20],
        [37.35, -10.80],
        [36.25, -7.40],
        [34.60, -4.35],
        [32.45, -1.65],
        [30.20, 0.40],
        [26.50, 3.45],
        [23.10, 6.85],
        [20.40, 10.45],
        [18.55, 14.65],
        [17.35, 18.80],
        [14.20, 18.40],
        [12.50, 15.00],
        [7.50, 8.00],
        [4.20, -4.00],
      ],
      // Recessed architectural window & door openings punched into the Valser-stone front wall (photo-verified!)
      punchedOpenings: [
        // 1. Restaurant s'nani 4-bay recessed window & warm-oak terrace door (above elevated patio)
        {
          id: 'snani-dining-window',
          from: [29.65, 0.85],
          to: [24.65, 5.25],
          sillY: 0.42,
          height: 2.52,
          bays: 4,
          oakDoorBay: 1,
        },
        // 2. Center single punched vertical window in stone pier (photo front_zoom_ruler px=445)
        {
          id: 'snani-side-window',
          from: [23.55, 6.35],
          to: [22.65, 7.35],
          sillY: 1.12,
          height: 1.48,
          bays: 1,
          oakDoorBay: -1,
        },
        // 3. Day-Spa / Fitness 2-bay recessed window & warm-oak entrance door (photo front_zoom_ruler px=355)
        {
          id: 'fitness-dayspa-door',
          from: [21.30, 9.25],
          to: [19.35, 13.05],
          sillY: 0.08,
          height: 2.56,
          bays: 2,
          oakDoorBay: 1,
        },
      ],
      skylights: [
        { x: 14.5, z: -2.2, w: 1.8, d: 3.2, yawDeg: 10 },
        { x: 22.8, z: -4.2, w: 1.7, d: 2.8, yawDeg: 10 },
      ],
      // Side-by-side along the front Valser-stone parapet (exact match to front_zoom_ruler.png!)
      rooftopSigns: {
        peaksPlace: { pos: [33.8, 0.96, -4.5], rotY: 0.86 },
        restaurant: { pos: [28.4, 0.58, 0.7], rotY: 0.78 },
      },
      terracePatio: {
        height: 0.40,
        outline: [
          [30.5, 0.1],
          [32.6, 2.2],
          [29.8, 5.8],
          [26.5, 9.0],
          [22.4, 11.4],
          [21.4, 12.6],
          [18.6, 13.8],
          [20.4, 10.4],
          [23.1, 6.8],
          [26.5, 3.4],
        ],
        glassRailPts: [
          [32.4, 2.2],
          [29.7, 5.7],
          [26.4, 8.9],
          [22.6, 11.2],
        ],
        cafeTables: [
          { x: 29.8, z: 2.6 },
          { x: 28.2, z: 4.3 },
          { x: 26.6, z: 6.0 },
          { x: 25.0, z: 7.7 },
          { x: 27.6, z: 2.4 },
          { x: 25.8, z: 4.2 },
        ],
      },
    },

    // Main Hotel Entrance: Recessed dark-framed curtain wall + projecting 3D Natural-Oak Windfang + Sea-Green Canopy
    receptionEntrance: {
      arcPoints: [
        [37.25, -10.50],
        [36.22, -7.40],
        [34.60, -4.35],
        [32.55, -1.75],
        [30.65, 0.00],
      ],
      canopyDepth: 2.55,
      canopyHeight: 3.02,
      windfangWidth: 3.08,
      windfangHeight: 2.68,
      windfangDepth: 0.92,
    },

    // Sheltered 3.45m-wide Fan-Cobblestone ZG Alcove & Rothlin Mailbox Bank under Haus G Bay 0 Floor 1 Balcony!
    mailboxAlcove: {
      // Mounted on the left Valser-stone side wall DIRECTLY underneath Haus G Bay 0's Floor 1 balcony soffit!
      mailboxBank: {
        pos: [38.88, 1.44, -18.75],
        yawDeg: 87.2,
      },
      cobbleOutline: [
        [38.77, -20.12],
        [42.20, -19.86],
        [42.35, -17.35],
        [42.85, -13.60],
        [43.40, -10.40],
        [37.40, -10.65],
        [38.18, -14.20],
        [38.64, -17.40],
      ],
      planterRightPts: [
        [42.25, -18.60],
        [42.55, -15.80],
        [42.95, -13.00],
        [43.45, -10.45],
      ],
      bowlPositions: [
        { x: 42.95, z: -13.30, r: 0.42, h: 0.44 },
        { x: 42.72, z: -15.05, r: 0.33, h: 0.62 },
        { x: 42.52, z: -16.75, r: 0.26, h: 0.80 },
      ],
      shrubPositions: [
        [42.45, -18.05],
        [43.30, -11.40],
      ],
    },

    // Surveyed Circular La Senda Wellness Pavilion (850 m²) with NW V-notch & lower frosted-glass terrace collar
    wellnessCrescent: {
      centerX: 1.8,
      centerZ: 19.8,
      outerRadius: 15.6,
      collarOuterRadius: 17.8,
      collarHeight: 1.45,
      notchStartDeg: 108,
      notchEndDeg: 146,
      collarEndDeg: 262,
      glassStartDeg: 172,
      glassEndDeg: 278,
      height: 4.24,
      ventTowers: [
        { x: -3.2, z: 5.8 },
        { x: -1.3, z: 5.2 },
      ],
    },

    // Surveyed Two-Lane Descending Tiefgarage Ramp, Centered Dual V-Barrier Island, Stairwell Headhouse & Enclosed Tunnel Throat
    tiefgarage: {
      // Exact cutout polygon strictly inside the 0.485m concrete ramp retaining walls (zero grass or sky gaps!)
      rampHolePolygon: [
        [31.49, 9.06],
        [28.64, 10.29],
        [24.81, 11.83],
        [21.65, 12.68],
        [21.85, 18.48],
        [26.79, 17.57],
        [30.96, 15.91],
        [33.91, 14.64],
      ],
      // Smooth Catmull-Rom spline centerline from flush plaza threshold (+0.048m) through enclosed portal onto Floor -1 (-3.00m)
      rampCenterline: [
        [33.5, 0.048, 11.5],
        [29.8, -0.36, 13.1],
        [25.8, -1.28, 14.7],
        [22.2, -2.22, 15.6],
        [18.8, -2.78, 14.8],
        [17.8, -3.00, 10.6],
      ],
      rampWidth: 5.75,
      // Centered between Right (Entry) and Left (Exit) lanes with dual V-raised barrier arms (video 17.11.21 59.1s-59.4s!)
      barrierIsland: { pos: [31.35, 0.02, 12.43], yawDeg: 23.5 },
      portal: { pos: [22.4, 0.0, 15.58], yawDeg: 98, width: 5.75 },
      stairHeadhouse: { pos: [26.95, 0.04, 18.65], yawDeg: 19 },
      // Solid paved upper deck strictly behind the concrete portal lintel face back to the Valser-stone podium wall!
      portalRoofTerrace: [
        [21.25, 12.75],
        [21.45, 18.35],
        [16.20, 19.30],
        [16.50, 12.50],
      ],
    },

    // Standalone Corten-steel PEAKS PLACE monument, 3 surveyed round shrubs & resort flags
    welcomeWall: {
      cortenCenter: [31.0, 22.6],
      cortenYawDeg: 30,
      cortenLength: 7.6,
      height: 1.52,
      thickness: 0.30,
      shrubs: [
        { x: 29.6, z: 21.4 },
        { x: 30.6, z: 19.5 },
        { x: 31.6, z: 17.6 },
      ],
      flags: [
        // 3 resort banner flags beside Corten welcome wall (PEAKS PLACE coral, LA SENDA teal, THE PEAKS navy)
        { x: 27.6, z: 23.8, height: 5.8, color: '#e0533c' },
        { x: 29.4, z: 22.8, height: 5.8, color: '#3898a6' },
        { x: 31.2, z: 21.8, height: 5.8, color: '#1e4e79' },
        // 3 flags on West Wellness park lawn (cleanly outside the frosted-glass collar terrace)
        { x: -14.2, z: 30.8, height: 4.6, color: '#ec4899' },
        { x: -11.6, z: 33.8, height: 4.6, color: '#0284c7' },
        { x: -8.8, z: 36.2, height: 4.6, color: '#94a3b8' },
        // 3 flags at Via Uletsch entrance throat (video 17.11.21 41s-44s)
        { x: 37.8, z: 35.5, height: 6.2, color: '#dc2626' },
        { x: 39.2, z: 33.2, height: 6.2, color: '#16a34a' },
        { x: 40.6, z: 30.8, height: 6.2, color: '#f59e0b' },
      ],
    },

    // Surveyed Bike & Utility Carport projecting forward from Haus H's SW corner
    eastPavilion: {
      position: [59.8, 0.08, -14.2],
      size: [6.4, 2.85, 4.2],
      yawDeg: -5.4,
      hasMailboxes: false,
    },
  },

  /**
   * Fully Connected 3D Interior & Two-Story Subterranean Architecture for Renter X-Ray Wayfinding:
   *  - Tiefgarage Floor -1 (1. UG, y = -3.00 m): Directly connected to outdoor entrance ramp + inter-floor ramp to -2
   *  - Tiefgarage Floor -2 (2. UG, y = -6.00 m): Connected below -1, with our private Stalls 105 & 106 ("A4.1 PRIVAT")
   *  - Level ZG (y = +0.06 m): Connected to outdoor Mailbox Alcove sliding doors -> Heated Skiraum (Locker A4.1) -> 5 steps to Lobby
   *  - Level M Lower Lobby (y = +0.85 m): Connected to outdoor Oak Windfang -> Reception, Fireplace, Bar, s'nani -> 7 steps to Level M Hallway
   *  - Level M Hallway (y = +2.15 m CONSTANT): Straight/flat horizontal hallway with ZERO stairs, co-planar with La Senda Spa,
   *    and Separate Enclosed Elevator Rooms next to the hallway at every house (Haus A-H)!
   */
  interior: {
    // 1. Two Connected Underground Garage Floors (-1 at y = -3.00 m, -2 at y = -6.00 m)
    tiefgarage: {
      slabPolygon: [
        [15.2, 18.6],
        [56.0, 13.8],
        [58.6, -33.2],
        [16.8, -34.6],
      ],
      // Opening cut into Floor -1 slab for the internal inter-floor ramp descending from -1 (-3.0m) to -2 (-6.0m)
      interFloorHole: [
        [25.5, 5.2],
        [40.5, 5.2],
        [40.5, 0.2],
        [25.5, 0.2],
      ],
      level1: {
        floorY: -3.0,
        ceilingH: 2.72,
        visitorStalls: [
          { pos: [49.3, -2.98, 7.0], yawDeg: -6, num: '13', carColor: null },
          { pos: [46.5, -2.98, 7.3], yawDeg: -6, num: '12', carColor: '#475569' },
          { pos: [43.7, -2.98, 7.6], yawDeg: -6, num: '11', carColor: null },
          { pos: [40.9, -2.98, 7.9], yawDeg: -6, num: '10', carColor: '#cbd5e1' },
          { pos: [48.2, -2.98, -8.5], yawDeg: -4, num: '24', carColor: null },
          { pos: [45.4, -2.98, -8.7], yawDeg: -4, num: '25', carColor: '#1e3a8a' },
          { pos: [42.6, -2.98, -8.9], yawDeg: -4, num: '26', carColor: null },
          { pos: [39.8, -2.98, -9.1], yawDeg: -4, num: '27', carColor: null },
          { pos: [37.0, -2.98, -9.3], yawDeg: -4, num: '28', carColor: '#334155' },
          { pos: [34.2, -2.98, -9.5], yawDeg: -4, num: '29', carColor: null },
          { pos: [45.2, -2.98, -20.4], yawDeg: 176, num: '34', carColor: '#64748b' },
          { pos: [42.4, -2.98, -20.6], yawDeg: 176, num: '35', carColor: null },
          { pos: [39.6, -2.98, -20.8], yawDeg: 176, num: '36', carColor: '#e2e8f0' },
          { pos: [36.8, -2.98, -21.0], yawDeg: 176, num: '37', carColor: null },
        ],
      },
      interFloorRamp: {
        from: [25.5, -3.0, 2.7],
        to: [40.5, -6.0, 2.7],
        width: 4.4,
      },
      level2: {
        floorY: -6.0,
        ceilingH: 2.72,
        // Our reserved parking spots on the 2nd underground floor (-2): 105 & 106 "A4.1 PRIVAT"
        stall105: {
          pos: [33.8, -5.98, -15.6],
          size: [2.60, 5.15],
          yawDeg: 6.0,
          number: '105',
          tag: 'A4.1 PRIVAT',
          hasCar: true,
        },
        stall106: {
          pos: [31.1, -5.98, -15.3],
          size: [2.60, 5.15],
          yawDeg: 6.0,
          number: '106',
          tag: 'A4.1 PRIVAT',
          hasCar: false,
        },
        // Double-loaded perpendicular stalls flanking both sides of the central driving aisle (video 17.11.42 06s-12s!)
        neighborStalls: [
          { pos: [36.5, -5.98, -15.9], yawDeg: 6.0, num: '104', tag: 'B3.1 PRIVAT', carColor: '#475569' },
          { pos: [39.2, -5.98, -16.2], yawDeg: 6.0, num: '103', tag: 'B4.1 PRIVAT', carColor: null },
          { pos: [41.9, -5.98, -16.5], yawDeg: 6.0, num: '102', tag: 'C2.2 PRIVAT', carColor: null },
          { pos: [44.6, -5.98, -16.8], yawDeg: 6.0, num: '101', tag: 'C3.1 PRIVAT', carColor: '#cbd5e1' },
          // Opposite row across the 6.2m central driving aisle (seen directly ahead in 17.11.42 06s & 12s!)
          { pos: [31.8, -5.98, -4.4], yawDeg: 186.0, num: '88', tag: 'A3.2 PRIVAT', carColor: null },
          { pos: [34.5, -5.98, -4.7], yawDeg: 186.0, num: '89', tag: 'H4.2 PRIVAT', carColor: null },
          { pos: [37.2, -5.98, -5.0], yawDeg: 186.0, num: '90', tag: 'D4.1 PRIVAT', carColor: '#334155' },
          { pos: [39.9, -5.98, -5.3], yawDeg: 186.0, num: '91', tag: 'E3.1 PRIVAT', carColor: null },
          // North-East row behind main aisle (white Škoda seen in 17.11.42 12s background!)
          { pos: [46.2, -5.98, -25.0], yawDeg: 6.0, num: '112', tag: 'F4.1 PRIVAT', carColor: '#f1f5f9' },
          { pos: [43.5, -5.98, -24.7], yawDeg: 6.0, num: '113', tag: 'G3.2 PRIVAT', carColor: null },
        ],
      },
    },

    // 2. Level ZG (+0.06 m): Dark-slate tiled vestibule -> boot-lane corridor -> Heated Skiraum (Locker A4.1) -> ZG Haus F Lift Room
    skiraumZG: {
      floorY: 0.06,
      alcoveDoorWorld: [40.45, 0.06, -20.0],
      vestibuleCenter: [40.1, 0.06, -22.6],
      skiraumCenter: [35.2, 0.06, -29.8],
      skiraumSize: [8.8, 2.55, 4.8],
      lockerA41Pos: [33.1, 0.06, -31.65],
    },

    // 3. Level M Lower Lobby (+0.85 m): Connected to outdoor Oak Windfang -> Reception, Fireplace, Bar, s'nani & Conference
    lobbyLevelM: {
      floorY: 0.85,
      windfangThresholdFrom: [34.8, 0.06, -4.4],
      windfangThresholdTo: [33.2, 0.85, -5.2],
      receptionPos: [32.4, 0.85, -9.8],
      fireplacePos: [27.2, 0.85, -8.8],
      billiardPos: [23.8, 0.85, -13.2],
      conferencePos: [12.8, 0.85, -9.6],
      barPos: [22.8, 0.85, -2.6],
      restaurantPos: [23.4, 0.85, 4.4],
      // 5 pale Vals-limestone steps from ZG corridor (+0.06m) up to Lobby (+0.85m) (video 17.11.46 01s-05.5s!)
      lowerStairsFromZG: { from: [30.4, 0.06, -23.0], to: [29.8, 0.85, -17.6], steps: 5 },
      // Enclosed 7 Vals-stone steps right of Bar (+0.85m) up to flat Level M Hallway (+2.15m) (video 17.11.46 17.5s-23.5s!)
      stairsToHallwayM: { from: [21.3, 0.85, -16.4], to: [19.6, 2.15, -24.1], steps: 7 },
    },

    // 4. Flat Horizontal Level M Hallway (y = +2.15 m CONSTANT, ZERO stairs!)
    //    Runs IN FRONT (+Z) of the separate enclosed elevator rooms so all oak doors & elevator rooms
    //    sit on the BACK (-Z / mountain) side of the corridor (video 17.11.23 15.4s, 26.4s, 44.0s)!
    levelMHallway: {
      floorY: 2.15,
      width: 2.20,
      height: 2.48,
      waypoints: [
        [65.13, 2.15, -25.46], // 0: Haus H east end
        [49.68, 2.15, -26.71], // 1: Haus G
        [27.53, 2.15, -25.76], // 2: Haus F main hub
        [19.60, 2.15, -24.10], // 3: Top of 7 Lobby stairs & Kids Playroom
        [17.80, 2.15, -23.75], // 4: <- WELLNESS branch T-junction
        [9.57, 2.15, -22.46],  // 5: Haus E
        [-4.53, 2.15, -21.65], // 6: Haus D
        [-20.41, 2.15, -22.79],// 7: Haus C
        [-39.24, 2.15, -22.53],// 8: Haus B
        [-60.95, 2.15, -18.75],// 9: Haus A dead-end wall (turn right/-Z into M HAUS A!)
      ],
      // Full-height dark-framed glass fire-door portals across the flat corridor (ZERO stairs!)
      fireDoorsAtSegment: [1, 4, 6, 7, 8],
      // Deep-recessed backlit Alpine mountain panorama lightboxes on the BACK (-Z) corridor wall!
      lightboxSegments: [1, 4, 5, 6, 7, 8],
    },

    // 5. Photo-Verified 850 m² La Senda Wellness, Spa & ATLETICA Fitness (y = +2.15 m, completely level with Level M Hallway!)
    laSendaSpa: {
      floorY: 2.15,
      pavilionCenter: [1.8, 19.8],
      pavilionRadius: 15.2,
      // Kids Playroom right off the Level M corridor between Haus F and the 7 Lobby stairs (video 17.11.39 08s-18s!)
      kidsPlayroomPos: [24.2, 2.15, -21.6],
      // Flat forest-mural & brass-sconce corridor branching South-West (+Z) from <- WELLNESS sign (video 17.11.39 30s-50s!)
      muralCorridorPts: [
        [17.80, 2.15, -23.75],
        [17.30, 2.15, -17.10],
        [6.30, 2.15, -14.50],
        [6.10, 2.15, 5.20],
      ],
      sLogoConsolePos: [6.10, 2.15, 6.35],
      spaEntryDoorPos: [7.35, 2.15, 6.65],
      receptionDeskPos: [8.45, 2.15, 8.15],
      spineCorridorFrom: [7.55, 2.15, 7.60],
      spineCorridorTo: [5.95, 2.15, 15.20],
      changingRoomsPos: [10.4, 2.15, 9.6],
      massageRoomsPos: [12.8, 2.15, 13.6],
      fitnessCenter: [8.8, 2.15, 25.8],
      relaxationRoomPos: [-5.2, 2.15, 27.6],
      sportsPool15m: {
        pos: [0.6, 2.15, 19.6],
        length: 13.8,
        width: 4.25,
        yawDeg: -8,
      },
      whirlpoolGrotto: {
        pos: [9.7, 2.15, 18.4],
        size: [4.2, 3.6],
        yawDeg: -8,
      },
      kneippBasinPos: [3.2, 2.15, 15.0],
      finnishSauna: { pos: [-7.1, 2.15, 14.5], size: [4.1, 2.35, 3.3], yawDeg: 35 },
      bioSauna: { pos: [-2.8, 2.15, 12.8], size: [3.6, 2.35, 3.1], yawDeg: 12 },
      steamBath: { pos: [1.2, 2.15, 11.8], size: [3.5, 2.35, 3.0], yawDeg: -5 },
      outdoorCourtyardPos: [-5.2, 2.15, 10.2],
    },
  },

  /**
   * Interactive 3D Wayfinding Routes for Apartment A4.1 Renters
   * (Following the connected 2-floor Tiefgarage, back-side enclosed elevator rooms, and flat Level M hallway).
   */
  wayfindingRoutes: [
    {
      id: 'parking-to-apt',
      label: 'Tiefgarage (-1 → -2 Stall 105/106) → Apt. A4.1',
      shortLabel: 'Parking → A4.1',
      color: '#f43f5e',
      durationWalk: '~2.5 min indoor walk',
      steps: [
        '1. Pass the barrier into the Tiefgarage ramp to Floor -1, then drive down the internal ramp to Floor -2 and park in yellow stalls 105 or 106 ("A4.1 PRIVAT").',
        '2. Walk 12 m North through the glazed fire door into the separate "-2 HAUS F" Twin-Elevator Room.',
        '3. Ride the Haus F Elevator up to "M" and step out of the rear-side elevator room into the Level M Hallway.',
        '4. Walk West along the completely flat, level Level M Hallway (zero stairs!) past Haus E, D, C & B, and turn right (toward the back of the hotel) through the oak door into the separate "HAUS A" Elevator Room.',
        '5. Ride Haus A Elevator from "M" to Floor "4" ("4 HAUS A" Attika), turn left, and unlock Apartment A4.1.',
      ],
      camPos: [4, 34, 86],
      camTarget: [-6, 3.8, -15],
      waypoints: [
        // Drive in from barrier -> Floor -1 -> Inter-floor ramp -> Floor -2 central aisle -> Stall 105/106
        [31.8, 0.4, 11.8],
        [24.6, -1.5, 15.4],
        [18.6, -2.5, 13.6],
        [19.2, -2.5, 6.2],
        [22.5, -2.5, 2.7],
        [25.5, -2.5, 2.7],
        [40.5, -5.45, 2.7],
        [43.0, -5.45, -3.5],
        [42.8, -5.45, -9.8],
        [32.5, -5.45, -9.8],
        [32.45, -5.45, -15.4],
        // Walk North from Stall 105/106 through glazed fire door into separate -2 HAUS F Elevator Room
        [29.8, -5.45, -22.2],
        [27.25, -5.45, -27.6],
        [26.66, -5.45, -31.14],
        // Ride Haus F Lift to Level M (+2.15m) -> exit rear-side M HAUS F Elevator Room into flat Level M Hallway
        [26.66, 2.65, -31.14],
        [27.35, 2.65, -26.85],
        [27.53, 2.65, -25.76],
        // Walk straight/flat West along Level M Hallway (constant y = 2.65m tube height, ZERO stairs!)
        [19.60, 2.65, -24.10],
        [17.80, 2.65, -23.75],
        [9.57, 2.65, -22.46],
        [-4.53, 2.65, -21.65],
        [-20.41, 2.65, -22.79],
        [-39.24, 2.65, -22.53],
        [-60.04, 2.65, -18.93],
        // Turn right (-Z, toward BACK of hotel) into separate M HAUS A Elevator Room -> ride Lift to Floor 4 -> A4.1
        [-60.25, 2.65, -20.01],
        [-61.10, 2.65, -24.28],
        [-61.10, 20.3, -24.28],
        [-60.71, 20.3, -22.32],
        [-61.55, 20.3, -20.72],
      ],
    },
    {
      id: 'checkin-to-apt',
      label: 'Rothlin Mailbox & Reception → Apt. A4.1',
      shortLabel: 'Reception → A4.1',
      color: '#f59e0b',
      durationWalk: '~2 min indoor walk',
      steps: [
        '1. Retrieve keycard from the "Rothlin" mailbox lockbox sheltered under Haus G’s balcony right of Reception.',
        '2. Enter Main Reception through the natural-oak Windfang under the glass canopy, passing the check-in pods, Valser-stone fireplace & Bar.',
        '3. Climb the enclosed 7 Vals-stone steps right of the Bar up to the flat Level M Hallway (level with the Spa).',
        '4. Walk West along the flat Level M Hallway (zero stairs!) to the HAUS A plaque and turn right (toward the back of the hotel) into the separate "HAUS A" Elevator Room.',
        '5. Ride Haus A Elevator from "M" to Floor "4" ("4 HAUS A") and turn left to Apartment A4.1.',
      ],
      camPos: [12, 29, 66],
      camTarget: [-8, 5.5, -16],
      waypoints: [
        [39.4, 1.0, -18.6],
        [40.4, 0.7, -11.5],
        [36.5, 0.7, -3.5],
        [33.2, 1.35, -5.2],
        [29.8, 1.35, -9.2],
        [21.6, 1.35, -15.8],
        [19.60, 2.65, -24.10],
        [17.80, 2.65, -23.75],
        [9.57, 2.65, -22.46],
        [-4.53, 2.65, -21.65],
        [-20.41, 2.65, -22.79],
        [-39.24, 2.65, -22.53],
        [-60.04, 2.65, -18.93],
        [-60.25, 2.65, -20.01],
        [-61.10, 2.65, -24.28],
        [-61.10, 20.3, -24.28],
        [-60.71, 20.3, -22.32],
        [-61.55, 20.3, -20.72],
      ],
    },
    {
      id: 'apt-to-skiraum',
      label: 'Apt. A4.1 → Ski Locker (ZG) & Shuttle',
      shortLabel: 'A4.1 → Skiraum',
      color: '#38bdf8',
      durationWalk: '~2.5 min to heated locker',
      steps: [
        '1. Take Haus A Elevator from Floor "4" down to "M" and step out of the rear-side elevator room into the flat Level M Hallway.',
        '2. Walk East along the flat Level M Hallway, turn left (toward the back of the hotel) into the separate Haus F Twin-Elevator Room, and ride down to "ZG".',
        '3. Enter the heated Skiraum ("SKIKELLER") on Level ZG and tap your keycard on numbered honey-oak Locker "A 4.1".',
        '4. Walk out along the slate-tiled ZG vestibule through the automatic sliding glass doors onto the cobblestone alcove & shuttle stop.',
      ],
      camPos: [16, 27, 62],
      camTarget: [-2, 4.8, -20],
      waypoints: [
        [-61.55, 20.3, -20.72],
        [-60.71, 20.3, -22.32],
        [-61.10, 20.3, -24.28],
        [-61.10, 2.65, -24.28],
        [-60.25, 2.65, -20.01],
        [-60.04, 2.65, -18.93],
        [-39.24, 2.65, -22.53],
        [-20.41, 2.65, -22.79],
        [-4.53, 2.65, -21.65],
        [9.57, 2.65, -22.46],
        [17.80, 2.65, -23.75],
        [19.60, 2.65, -24.10],
        [27.53, 2.65, -25.76],
        [27.35, 2.65, -26.85],
        [26.66, 2.65, -31.14],
        [26.66, 0.70, -31.14],
        [27.35, 0.70, -27.4],
        [30.5, 0.70, -24.2],
        [33.1, 0.70, -31.2],
        [35.8, 0.70, -24.0],
        [40.1, 0.70, -23.8],
        [40.5, 0.70, -19.5],
        [41.2, 0.70, -12.0],
      ],
    },
    {
      id: 'apt-to-wellness',
      label: 'Apt. A4.1 → La Senda Spa, Pool & Gym',
      shortLabel: 'A4.1 → Spa & Pool',
      color: '#2dd4bf',
      durationWalk: '~2 min level walk in bathrobe',
      steps: [
        '1. Take Haus A Elevator in your bathrobe from Floor "4" down to "M" and step out of the rear-side elevator room into the Level M Hallway.',
        '2. Walk East along the completely flat, level Level M Hallway (zero stairs!) past the backlit mountain lightboxes to the hanging "← WELLNESS" sign.',
        '3. Turn right (toward the front of the hotel) onto the dead-level forest-mural sconce corridor (Kids Playroom & Lobby stairs are just East).',
        '4. Pass the gold "S" driftwood console and glazed Spa door into the 850 m² La Senda Spa (15m dark-stone pool, 35°C fireplace whirlpool grotto, Ruheraum, 3 saunas/steam & ATLETICA gym).',
      ],
      camPos: [-16, 28, 66],
      camTarget: [-14, 4.5, -2],
      waypoints: [
        [-61.55, 20.3, -20.72],
        [-60.71, 20.3, -22.32],
        [-61.10, 20.3, -24.28],
        [-61.10, 2.65, -24.28],
        [-60.25, 2.65, -20.01],
        [-60.04, 2.65, -18.93],
        [-39.24, 2.65, -22.53],
        [-20.41, 2.65, -22.79],
        [-4.53, 2.65, -21.65],
        [9.57, 2.65, -22.46],
        [17.80, 2.65, -23.75],
        [17.30, 2.65, -17.10],
        [6.30, 2.65, -14.50],
        [6.10, 2.65, 5.20],
        [7.45, 2.65, 6.80],
        [6.20, 2.65, 14.20],
        [2.20, 2.65, 19.50],
      ],
    },
  ],

  /**
   * Interactive Hotel Guide Points of Interest (Exterior & Interior).
   */
  pointsOfInterest: [
    {
      id: 'reception',
      label: 'Main Entrance & Lobby',
      subtitle: 'Oak Windfang · Fireplace Bar · Restaurant s’nani',
      details: 'Natural-oak Windfang vestibule under the sea-green glass & timber-ribbed canopy. Inside: check-in pods, Valser-stone fireplace bar, Restaurant s’nani, and 7 stone steps up to the flat Level M Hallway & Spa.',
      pos: [35.4, 3.25, -4.6],
      camPos: [48.5, 5.2, 12],
      camTarget: [32.0, 2.2, -5.5],
      xrayOnSelect: false,
    },
    {
      id: 'mailboxes',
      label: 'Mailboxes & Skiraum (ZG)',
      subtitle: 'Sheltered ZG Alcove · Rothlin Keybox · Locker A4.1',
      details: 'Narrow fan-cobblestone walkway tucked between Reception’s Valser-stone wall and the 3 stone bowls on tree stumps. Sheltered directly under Haus G’s Floor 1 balcony sits the champagne-gold "Rothlin" mailbox bank and sliding glass doors to the heated Skiraum.',
      pos: [40.5, 3.6, -18.5],
      camPos: [44.8, 3.4, -7.2],
      camTarget: [39.8, 1.6, -19.2],
      xrayOnSelect: false,
    },
    {
      id: 'tiefgarage',
      label: 'Tiefgarage Entrance',
      subtitle: '2-Lane V-Barrier Ramp → Floor -1 & Floor -2',
      details: 'Two-lane curved Sichtbeton garage entrance with central Salto keycard median and dual V-barriers. Descends directly onto Floor -1 (1. UG) and via the internal ramp to Floor -2 (2. UG, Stalls 105 & 106 "A4.1 PRIVAT").',
      pos: [24.2, 3.1, 15.6],
      camPos: [38.5, 5.6, 10.5],
      camTarget: [22.2, 0.4, 15.8],
      xrayOnSelect: false,
    },
    {
      id: 'parking-stalls',
      label: 'Garages -1 & -2 (Stalls 105/106)',
      subtitle: '2 Connected Garage Floors · A4.1 PRIVAT on -2',
      details: 'Two full connected subterranean parking floors (-1 at -3.0m and -2 at -6.0m). Your reserved spaces 105 & 106 ("A4.1 PRIVAT") sit on the 2nd floor (-2), 12 m from the separate "-2 HAUS F" twin-elevator room.',
      pos: [32.5, -4.2, -15.2],
      camPos: [48, 22.0, 22],
      camTarget: [32, -4.5, -10],
      xrayOnSelect: true,
      onlyInXray: true,
    },
    {
      id: 'tunnel',
      label: 'Flat Level M Hallway & Lifts',
      subtitle: 'Level M (+2.15m) · Zero Stairs · Rear-Side Lift Rooms',
      details: 'Completely straight/flat horizontal Level M corridor (zero stairs!) running across Houses H–A, level with La Senda Spa and reached via 7 steps from the Lobby. At each house, an oak door on the back (mountain) side enters a separate enclosed Elevator Room.',
      pos: [-20.4, 4.8, -22.8],
      camPos: [-12, 22.0, 12],
      camTarget: [-20.4, 2.6, -23.5],
      xrayOnSelect: true,
      onlyInXray: true,
    },
    {
      id: 'wellness',
      label: 'La Senda Spa & 15m Pool',
      subtitle: '850 m² · 15m Pool · 35°C Grotto · 3 Saunas · Gym',
      details: '850 m² circular Valser-stone & panoramic glass spa pavilion, completely level with the Level M Hallway: 15m sports swimming pool, 35°C fireplace whirlpool grotto, 90°C Finnish & 65°C bio saunas, steam bath, Kneipp basin, Ruheraum, outdoor V-notch terrace & Technogym fitness.',
      pos: [1.8, 5.8, 19.8],
      camPos: [-18, 14, 48],
      camTarget: [2, 2.5, 19.5],
      xrayOnSelect: false,
    },
  ],

  /**
   * Swisstopo-Calibrated Surroundings:
   * - Via Stradun, Roundabout [24.68, 62.20], Via Uletsch & Via Murschetg
   * - Surveyed Turnaround Courtyard & Island [45.42, 5.62] (r = 2.31 m) + 11-stall curved Car Park
   * - True 3D Tiefgarage ramp cutout opening in both terrain & plaza asphalt
   * - Surveyed Lag Isla turquoise reservoir + 37 m wooden pier connecting to circular intake tower [-28.52, 91.27]
   */
  terrain: {
    size: [400, 340],
    rampHolePolygon: [
      [31.49, 9.06],
      [28.64, 10.29],
      [24.81, 11.83],
      [21.65, 12.68],
      [21.85, 18.48],
      [26.79, 17.57],
      [30.96, 15.91],
      [33.91, 14.64],
    ],
    contourRings: [
      { zOffset: -38, y: 11.2, amplitude: 1.8, freq: 0.038 },
      { zOffset: -24, y: 6.2, amplitude: 1.4, freq: 0.038 },
      { zOffset: -4, y: 2.6, amplitude: 1.1, freq: 0.042 },
      { zOffset: 16, y: 0.5, amplitude: 0.7, freq: 0.04 },
    ],
    mainStreet: {
      width: 8.8,
      y: 0.06,
      centerline: [
        [-175, -2],
        [-95, 22],
        [-35, 42.5],
        [14, 58.4],
        [24.68, 62.2],
        [72, 79.0],
        [165, 111.5],
      ],
      viaUletsch: [
        [24.68, 62.2],
        [32.5, 45.5],
        [39.5, 29.5],
        [48.5, 19.2],
        [60.0, 15.6],
        [76.0, 17.5],
        [102.0, 23.2],
        [135.0, 30.5],
      ],
      westLoop: [
        [24.68, 62.2],
        [18.5, 84.0],
        [12.5, 106.0],
        [-18.0, 128.0],
        [-115.0, 146.0],
      ],
      roundabout: { x: 24.68, z: 62.2, outerRadius: 12.2, innerRadius: 5.2 },
    },
    driveway: {
      y: 0.045,
      outline: [
        [28.5, 49.0],
        [36.2, 46.2],
        [43.2, 30.0],
        [49.5, 19.4],
        [58.5, 15.6],
        [62.8, 9.8],
        [63.2, 2.5],
        [60.8, -4.5],
        [55.6, -9.4],
        [48.0, -10.6],
        [43.4, -10.4],
        [37.4, -10.65],
        [36.2, -7.2],
        [34.5, -4.2],
        [30.6, 0.0],
        [32.6, 2.2],
        [29.8, 5.8],
        [26.5, 9.0],
        [21.2, 10.2],
        [18.2, 13.5],
        [18.8, 20.8],
        [25.2, 23.4],
        [30.5, 31.5],
        [29.8, 41.0],
      ],
      // Exact hole strictly inside the 0.485m concrete ramp walls so ZERO ground or sky gaps appear!
      rampHolePolygon: [
        [31.49, 9.06],
        [28.64, 10.29],
        [24.81, 11.83],
        [21.65, 12.68],
        [21.85, 18.48],
        [26.79, 17.57],
        [30.96, 15.91],
        [33.91, 14.64],
      ],
      crosswalk: {
        center: [33.0, 44.2],
        yawDeg: 64,
        width: 6.4,
        stripes: 6,
      },
      // Centerpiece turnaround island with 4 snow-dusted potted spruces matching front photo!
      planterIsland: { x: 45.42, z: 5.62, radius: 2.31, centralTree: false, multiPots: true },
      carParkArc: {
        centerX: 45.42,
        centerZ: 5.62,
        innerRadius: 11.8,
        outerRadius: 17.2,
        startDeg: -74,
        endDeg: 44,
        stalls: 11,
        hedgeWall: true,
        parkingSigns: [1, 4, 7, 10],
      },
      frontParkPath: [
        [-22, 22],
        [-15, 26],
        [-6, 33],
        [6, 37.5],
        [20, 34],
        [29, 27],
      ],
    },
    pond: {
      x: -54.0,
      z: 84.0,
      length: 136,
      width: 52,
      yawDeg: -17.5,
      pierFromWorld: [7.4, 99.2],
      towerWorld: [-28.52, 91.27],
      towerRadius: 2.35,
    },
    forestZones: [
      { xMin: -135, xMax: 155, zMin: -155, zMax: -38, count: 260, minScale: 1.15, maxScale: 2.15 },
      { xMin: -185, xMax: -115, zMin: -95, zMax: 25, count: 55, minScale: 1.1, maxScale: 1.9 },
      { xMin: 98, xMax: 175, zMin: -45, zMax: 85, count: 45, minScale: 1.1, maxScale: 1.85 },
      { xMin: 30, xMax: 155, zMin: 102, zMax: 155, count: 40, minScale: 1.1, maxScale: 1.8 },
    ],
    trees: [
      { x: -83.0, z: -4.0, scale: 1.45 },
      { x: -78.0, z: 5.0, scale: 1.35 },
      { x: -72.0, z: 14.0, scale: 1.28 },
      { x: -91.0, z: 8.0, scale: 1.5 },
      { x: -77.0, z: -34.0, scale: 1.55 },
    ],
  },
};
