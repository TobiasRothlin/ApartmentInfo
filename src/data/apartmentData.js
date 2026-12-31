/**
 * Exact 1:100 CAD & 4K Walkthrough Data for Apartment A4.1 (Haus A · Floor 4 / 10. OG Attika).
 *
 * Extracted directly from the architect vector PDF stream (28.34646 pt = 1.000 m)
 * and cross-verified against IMG_0627_8936.MOV (4K walkthrough) & 17.11.41.mp4 (4 HAUS A landing).
 *
 * Local Apartment Coordinates (in meters):
 *   x : 0.000 m (West outer gable face) -> 7.212 m (East corridor wall outer face)
 *       [+ 7.212..9.480 m: "4 HAUS A" top-floor elevator landing, sharing the exact co-planar North rear facade!]
 *   y : 0.000 m (Slab base) -> 2.950 m (Top of exterior walls = exact match to Haus A Floor 4 story height!)
 *   z : 0.000 m (SW balcony tip) -> 16.992 m (North bedrooms & 4 HAUS A outer rear facade = z_wing -13.992 m!)
 */

export const apartmentData = {
  meta: {
    id: 'A4.1',
    title: 'Apartments A3.1 + A4.1',
    floor: 'Haus A · Floor 4 (10. OG Attika)',
    livingSpace: '70 m²',
    balconySpace: '11.85 m²',
    roomsCount: '3.5 Zimmer',
    wallHeight: 2.675, // 0.26 slab + 0.015 finish + 2.675 wall = 2.950 m (exact match to Haus A floorHeight!)
    slabThickness: 0.26,
    footprintWidth: 7.212,
    footprintDepth: 16.992,
    frontBalconyWestDepth: 3.00,
    frontBalconyEastDepth: 2.302,
  },

  interiorOutline: [
    [0.0, 3.00],
    [4.693, 3.00],
    [4.693, 9.411],
    [6.632, 9.411],
    [6.632, 11.605],
    [7.212, 11.605],
    [7.212, 16.992],
    [0.0, 16.992],
  ],

  balconyPolygon: [
    [0.0, 0.0],
    [4.663, 0.70],
    [4.663, 3.00],
    [0.0, 3.00],
  ],

  // Top-floor "4 HAUS A" elevator landing flush with both A4.1 (z = 16.992) and Neighbor Bay 1 (x = 9.48)!
  corridorLanding: {
    polygon: [
      [7.212, 11.605],
      [9.48, 11.605],
      [9.48, 16.992],
      [7.212, 16.992],
    ],
    // Mounted cleanly on the interior face (z = 16.51) of the 0.40m North exterior wall (16.592..16.992)
    elevatorDoorPos: [8.35, 16.51],
    plaquePos: [8.35, 11.88],
  },

  rooms: [
    {
      id: 'living',
      name: 'Wohnen / Kochen',
      nameEn: 'Living, Dining & Kitchen',
      area: '22.85 m²',
      details: 'Open-plan living & dining area with 6-seat solid oak table, induction kitchen, sofa, and full-width oak sliding glass doors to the SW balcony.',
      floorType: 'oak',
      polygon: [
        [0.40, 3.40],
        [4.413, 3.40],
        [4.413, 9.206],
        [0.40, 9.206],
      ],
      labelPos: [2.42, 6.05],
    },
    {
      id: 'balcony',
      name: 'Balkon',
      nameEn: 'SW Panorama Balcony',
      area: '11.85 m²',
      details: 'Trapezoidal 3.00m -> 2.30m covered loggia facing WSW over Lag Isla & Crap Sogn Gion, with lavender L-sofa, oak coffee table & bronze mesh balustrade.',
      floorType: 'balcony',
      polygon: [
        [0.05, 0.06],
        [4.443, 0.72],
        [4.443, 3.00],
        [0.05, 3.00],
      ],
      labelPos: [2.22, 1.65],
    },
    {
      id: 'shower',
      name: 'Dusche / WC',
      nameEn: 'Walk-In Shower / WC',
      area: '3.7 m²',
      details: 'Walk-in glass rain shower, carved river-stone vessel sink on oak vanity, mirrored cabinet, wall-hung WC, and oak-framed West window.',
      floorType: 'tile',
      polygon: [
        [0.40, 9.356],
        [2.829, 9.356],
        [2.829, 10.895],
        [0.40, 10.895],
      ],
      labelPos: [1.62, 10.12],
    },
    {
      id: 'bath',
      name: 'Bad / WC',
      nameEn: 'Bathtub / WC',
      area: '4.4 m²',
      details: 'Full-size bathtub beneath wide 2-pane oak West window, carved river-stone vessel sink on oak vanity, mirrored cabinet, and wall-hung WC.',
      floorType: 'tile',
      polygon: [
        [0.40, 11.175],
        [2.829, 11.175],
        [2.829, 13.014],
        [0.40, 13.014],
      ],
      labelPos: [1.62, 12.10],
    },
    {
      id: 'entrance',
      name: 'Entrée',
      nameEn: 'Entrance Hall & Garderobe',
      area: '9.55 m²',
      details: 'Entered via RFID keycard from 4 HAUS A landing. Features a flush 3-door dark-oak built-in wardrobe alcove, coat/shoe bench, and central hallway.',
      floorType: 'oak',
      polygon: [
        [2.979, 9.206],
        [4.413, 9.206],
        [4.413, 11.794],
        [6.932, 11.794],
        [6.932, 13.014],
        [2.979, 13.014],
      ],
      labelPos: [4.85, 12.25],
    },
    {
      id: 'reduit',
      name: 'Reduit',
      nameEn: 'Pantry & Utility Room',
      area: '1.85 m²',
      details: 'Private storage & pantry room with full-size chalkboard refrigerator/freezer and 5-tier utility shelving.',
      floorType: 'oak',
      polygon: [
        [4.538, 9.690],
        [6.352, 9.690],
        [6.352, 11.070],
        [4.538, 11.070],
      ],
      labelPos: [5.45, 10.38],
    },
    {
      id: 'bedroom1',
      name: 'Zimmer 1',
      nameEn: 'Master Bedroom',
      area: '12.1 m²',
      details: 'King double bed with dark-wood headboard, 3-panel frosted-glass sliding wardrobe, low oak window credenza, and wide 2-pane forest-view window.',
      floorType: 'oak',
      polygon: [
        [0.40, 13.164],
        [3.938, 13.164],
        [3.938, 16.592],
        [0.40, 16.592],
      ],
      labelPos: [2.15, 14.88],
    },
    {
      id: 'bedroom2',
      name: 'Zimmer 2',
      nameEn: 'Twin / Guest Bedroom',
      area: '9.8 m²',
      details: 'Two joined twin boxspring beds, frosted-glass & open-oak wardrobe, corner TV side table, and wide 2-pane forest-view North window.',
      floorType: 'oak',
      polygon: [
        [4.063, 13.164],
        [6.932, 13.164],
        [6.932, 16.592],
        [4.063, 16.592],
      ],
      labelPos: [5.50, 14.88],
    },
    {
      id: 'landing',
      name: '4 HAUS A Lift',
      nameEn: 'Haus A Floor 4 Elevator Room',
      area: 'Landing',
      details: 'Top-floor Haus A elevator lobby (Floor 4 = 10. OG Attika). Exit elevator facing "4 HAUS A" wooden plaque and turn left to unlock Apartment A4.1.',
      floorType: 'corridorCarpet',
      polygon: [
        [7.212, 11.88],
        [9.34, 11.88],
        [9.34, 16.59],
        [7.212, 16.59],
      ],
      labelPos: [8.32, 13.95],
    },
  ],

  /**
   * Millimeter-Exact CAD Walls & Openings (28.34646 pt = 1.000 m),
   * with a continuous flush North rear facade (z_outer = 16.992 m -> z_wing = -13.992 m) across x = 0..9.48 m!
   */
  walls: [
    // --- EXTERIOR & PARTY WALLS ---
    {
      id: 'wall-west',
      from: [0.20, 3.00],
      to: [0.20, 16.992],
      thickness: 0.40,
      kind: 'exterior',
      openings: [
        { type: 'window', start: 1.558, width: 2.00, sill: 0.90, height: 1.32, panes: 2 },
        { type: 'window', start: 6.356, width: 0.91, sill: 0.95, height: 1.30, panes: 1 },
        { type: 'window', start: 8.275, width: 1.66, sill: 0.95, height: 1.30, panes: 2 },
      ],
    },
    {
      id: 'wall-south-living',
      from: [0.0, 3.20],
      to: [4.693, 3.20],
      thickness: 0.40,
      kind: 'exterior',
      openings: [
        { type: 'slidingDoor', start: 0.895, width: 3.018, sill: 0.04, height: 2.28, panes: 2 },
      ],
    },
    // Continuous, unbroken North rear exterior wall across Zimmer 1, Zimmer 2 AND 4 HAUS A Lift (x = 0.0..9.48 m)!
    {
      id: 'wall-north-bedrooms',
      from: [0.0, 16.792],
      to: [9.48, 16.792],
      thickness: 0.40,
      kind: 'exterior',
      openings: [
        { type: 'window', start: 1.159, width: 2.00, sill: 0.85, height: 1.35, panes: 2 },
        { type: 'window', start: 4.853, width: 2.079, sill: 0.85, height: 1.35, panes: 2 },
      ],
    },
    {
      id: 'wall-east-bedrooms',
      from: [7.072, 11.605],
      to: [7.072, 16.592],
      thickness: 0.28,
      kind: 'exterior',
      openings: [
        {
          type: 'door',
          start: 0.296,
          width: 1.013,
          sill: 0.0,
          height: 2.12,
          openAngleDeg: -22,
          lightOak: true,
        },
      ],
    },
    // South & East corridor party walls enclosing the 4 HAUS A Lift landing cleanly against Neighbor Bay 1!
    {
      id: 'wall-landing-south',
      from: [7.212, 11.745],
      to: [9.48, 11.745],
      thickness: 0.28,
      kind: 'interior',
      openings: [],
    },
    {
      id: 'wall-landing-east',
      from: [9.41, 11.605],
      to: [9.41, 16.592],
      thickness: 0.14,
      kind: 'interior',
      openings: [],
    },
    {
      id: 'wall-east-living',
      from: [4.553, 3.00],
      to: [4.553, 9.690],
      thickness: 0.28,
      kind: 'exterior',
      openings: [],
    },
    {
      id: 'wall-balcony-east-fin',
      from: [4.553, 0.71],
      to: [4.553, 3.05],
      thickness: 0.22,
      kind: 'concreteFin',
      openings: [],
    },
    {
      id: 'wall-reduit-south',
      from: [4.413, 9.55],
      to: [6.632, 9.55],
      thickness: 0.28,
      kind: 'exterior',
      openings: [],
    },
    {
      id: 'wall-reduit-east',
      from: [6.492, 9.411],
      to: [6.492, 11.884],
      thickness: 0.28,
      kind: 'exterior',
      openings: [],
    },
    {
      id: 'wall-entrance-step',
      from: [6.352, 11.745],
      to: [7.212, 11.745],
      thickness: 0.28,
      kind: 'exterior',
      openings: [],
    },

    // --- INTERIOR PARTITION WALLS ---
    {
      id: 'wall-bedrooms-south',
      from: [0.40, 13.089],
      to: [6.932, 13.089],
      thickness: 0.15,
      kind: 'interior',
      openings: [
        { type: 'door', start: 2.58, width: 0.88, sill: 0.0, height: 2.08, openAngleDeg: 55 },
        { type: 'door', start: 3.74, width: 0.88, sill: 0.0, height: 2.08, openAngleDeg: -55 },
      ],
    },
    {
      id: 'wall-bedrooms-divider',
      from: [4.00, 13.164],
      to: [4.00, 16.592],
      thickness: 0.125,
      kind: 'interior',
      openings: [],
    },
    {
      id: 'wall-baths-east',
      from: [2.904, 9.206],
      to: [2.904, 13.014],
      thickness: 0.15,
      kind: 'interior',
      openings: [
        { type: 'door', start: 0.24, width: 0.84, sill: 0.0, height: 2.08, openAngleDeg: 52 },
        { type: 'door', start: 2.82, width: 0.84, sill: 0.0, height: 2.08, openAngleDeg: -52 },
      ],
    },
    {
      id: 'wall-baths-divider',
      from: [0.40, 11.035],
      to: [2.829, 11.035],
      thickness: 0.28,
      kind: 'interior',
      openings: [],
    },
    {
      id: 'wall-kitchen-back',
      from: [0.40, 9.281],
      to: [2.979, 9.281],
      thickness: 0.15,
      kind: 'interior',
      openings: [],
    },
    {
      id: 'wall-reduit-west',
      from: [4.475, 9.690],
      to: [4.475, 11.794],
      thickness: 0.125,
      kind: 'interior',
      openings: [
        { type: 'door', start: 0.36, width: 0.86, sill: 0.0, height: 2.08, openAngleDeg: -32 },
      ],
    },
    {
      id: 'wall-reduit-north',
      from: [4.538, 11.132],
      to: [6.352, 11.132],
      thickness: 0.125,
      kind: 'interior',
      openings: [],
    },
  ],

  balcony: {
    railingHeight: 1.05,
    downspoutPos: [0.13, 0.27],
    edgeSegments: [
      { from: [0.05, 3.00], to: [0.05, 0.05] },
      { from: [0.05, 0.05], to: [4.443, 0.70] },
    ],
  },

  /**
   * 3D Furniture & Architectural Fixtures (aligned to 1:100 CAD & 4K video IMG_0627).
   */
  furniture: [
    // --- BALCONY ---
    { type: 'balconyLShapeSofa', room: 'balcony', pos: [0.28, 2.82], rotY: 0 },
    { type: 'sideTable', room: 'balcony', pos: [4.08, 2.45], size: [0.54, 0.72, 0.54], rotY: 0 },

    // --- LIVING, DINING & KITCHEN ---
    { type: 'kitchenUnit', room: 'living', pos: [1.69, 8.87], size: [2.58, 0.90, 0.66], rotY: 0 },
    { type: 'slidingPortalTrack', room: 'living', pos: [3.68, 9.28], size: [1.46, 2.48, 0.06], rotY: 0 },
    { type: 'diningTable', room: 'living', pos: [1.38, 7.05], size: [1.95, 0.76, 0.92], rotY: 0, chairs: 6 },
    { type: 'sofa', room: 'living', pos: [0.86, 4.80], size: [0.88, 0.78, 1.94], rotY: 0 },
    { type: 'floorLamp', room: 'living', pos: [0.54, 3.55], rotY: 0 },
    { type: 'sageCabinetBench', room: 'living', pos: [4.18, 4.48], rotY: 0 },
    { type: 'openBookcase', room: 'living', pos: [4.18, 6.25], size: [0.40, 1.65, 1.12], rotY: 0 },
    { type: 'mintCredenza', room: 'living', pos: [4.16, 7.92], size: [0.44, 0.82, 1.38], rotY: 0 },

    // --- SHOWER / WC ---
    { type: 'showerTray', room: 'shower', pos: [0.83, 10.12], size: [0.86, 0.05, 1.52] },
    { type: 'vanity', room: 'shower', pos: [1.75, 10.66], size: [0.66, 0.82, 0.45], rotY: Math.PI },
    { type: 'toilet', room: 'shower', pos: [2.47, 10.62], rotY: Math.PI },

    // --- BATH / WC ---
    { type: 'bathtub', room: 'bath', pos: [0.80, 12.10], size: [0.78, 0.56, 1.80] },
    { type: 'vanity', room: 'bath', pos: [1.75, 11.41], size: [0.66, 0.82, 0.45], rotY: 0 },
    { type: 'toilet', room: 'bath', pos: [2.47, 11.45], rotY: 0 },

    // --- ENTRANCE & REDUIT ---
    { type: 'entranceCloset', room: 'entrance', pos: [5.445, 11.49], size: [1.80, 2.40, 0.58], rotY: 0 },
    { type: 'doormat', room: 'entrance', pos: [6.05, 12.38], size: [1.45, 0.015, 0.85] },
    { type: 'coatRack', room: 'entrance', pos: [5.85, 12.82], rotY: 0 },
    { type: 'chalkboardFridge', room: 'reduit', pos: [5.98, 10.70], size: [0.62, 1.88, 0.62], rotY: 0 },
    { type: 'laundryShelving', room: 'reduit', pos: [5.16, 9.90], size: [1.18, 1.95, 0.38], rotY: 0 },

    // --- ZIMMER 1 / MASTER BEDROOM ---
    { type: 'doubleBed', room: 'bedroom1', pos: [1.43, 14.85], size: [2.05, 0.52, 1.85], rotY: 0 },
    { type: 'barCartNightstand', room: 'bedroom1', pos: [0.66, 16.16], radius: 0.23, height: 0.62 },
    { type: 'lowShelfBench', room: 'bedroom1', pos: [2.12, 16.38], size: [1.65, 0.68, 0.40], rotY: 0 },
    { type: 'frostedWardrobe', room: 'bedroom1', pos: [3.62, 15.22], size: [0.58, 2.25, 2.28], rotY: 0 },

    // --- ZIMMER 2 / TWIN BEDROOM ---
    { type: 'twinJoinedBeds', room: 'bedroom2', pos: [5.90, 15.32], size: [2.00, 0.50, 1.84], rotY: 0 },
    { type: 'blackChair', room: 'bedroom2', pos: [4.42, 16.22], rotY: 0 },
    { type: 'frostedWardrobe', room: 'bedroom2', pos: [5.98, 13.46], size: [1.80, 2.25, 0.56], rotY: 0 },
  ],
};
