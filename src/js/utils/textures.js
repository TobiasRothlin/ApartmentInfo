import * as THREE from 'three';

/**
 * High-resolution procedural architectural textures & bump maps generated on offscreen
 * canvases so the application remains 100% self-contained with zero external image assets.
 */

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

export function createTimberFacadeTexture(baseHex = '#ad998a') {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Fine mineral float-plaster (Abrieb) grain
  for (let i = 0; i < 2800; i++) {
    const x = (i * 173 + (i >> 3) * 29) % 512;
    const y = (i * 239 + (i >> 2) * 17) % 512;
    const r = 1 + (i % 4);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 249, 242, 0.05)' : 'rgba(42, 32, 24, 0.045)';
    ctx.fillRect(x, y, r, r);
  }
  ctx.fillStyle = 'rgba(30, 24, 20, 0.06)';
  ctx.fillRect(0, 509, 512, 3);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(2, 1);
  return tex;
}

/**
 * Warm champagne-bronze expanded diamond metal mesh balcony railing (videos 17.11.45 & IMG_0627).
 */
export function createBalconySlatTexture(meshHex = '#b59870', railHex = '#7c6546') {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.clearRect(0, 0, 256, 128);

  ctx.fillStyle = railHex;
  ctx.fillRect(0, 0, 256, 5);
  ctx.fillRect(0, 123, 256, 5);

  ctx.strokeStyle = meshHex;
  ctx.lineWidth = 2.0;
  const dx = 16;
  const dy = 8;
  for (let y = 4; y < 124; y += dy) {
    for (let x = -dx; x < 256 + dx; x += dx) {
      const off = ((y / dy) % 2) * (dx * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + off, y + dy * 0.5);
      ctx.lineTo(x + off + dx * 0.5, y);
      ctx.lineTo(x + off + dx, y + dy * 0.5);
      ctx.lineTo(x + off + dx * 0.5, y + dy);
      ctx.closePath();
      ctx.stroke();
    }
  }

  ctx.fillStyle = railHex;
  for (const px of [0, 126, 251]) {
    ctx.fillRect(px, 0, 4, 128);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(3.5, 1);
  return tex;
}

function drawValserCourses(ctx, width, height, isBump = false, baseHex = '#9fa39c') {
  ctx.fillStyle = isBump ? '#3a3a3a' : baseHex;
  ctx.fillRect(0, 0, width, height);

  const colorTones = [
    '#9aa09a',
    '#aeb2ab',
    '#878d88',
    '#b8b9b1',
    '#959891',
    '#8d938f',
    '#aba9a0',
    '#a3a8a2',
  ];
  const bumpTones = ['#b8b8b8', '#dcdcdc', '#9e9e9e', '#ececec', '#c8c8c8', '#aeaeae', '#d4d4d4'];
  const rowHeights = [14, 20, 16, 24, 15, 19, 22, 14, 21, 17, 23, 15, 20, 18, 16, 22, 15, 19];

  let y = 0;
  let rowIdx = 0;
  while (y < height) {
    const h = rowHeights[rowIdx % rowHeights.length];
    let x = -((rowIdx * 37) % 64);
    let colIdx = 0;
    while (x < width) {
      const w = 52 + ((rowIdx * 31 + colIdx * 53) % 96);
      const toneIdx = (rowIdx * 3 + colIdx * 7) % (isBump ? bumpTones.length : colorTones.length);
      ctx.fillStyle = isBump ? bumpTones[toneIdx] : colorTones[toneIdx];
      ctx.fillRect(x + 1.2, y + 1.2, w - 2.2, h - 2.2);

      // Subtle split-quartzite horizontal cleavage striations
      if (!isBump) {
        ctx.fillStyle =
          (rowIdx + colIdx) % 2 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(28,32,30,0.08)';
        ctx.fillRect(x + 2, y + 1.5, w - 4, Math.max(2, h * 0.28));
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(x + 4, y + h * 0.55, w - 8, 1.5);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(x + 2, y + 1.5, w - 4, 2.5);
      }

      // Recessed dry-stack shadow joint
      ctx.strokeStyle = isBump ? '#222222' : 'rgba(44, 48, 46, 0.56)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x + 0.6, y + 0.6, w - 1.2, h - 1.2);

      x += w;
      colIdx++;
    }
    y += h;
    rowIdx++;
  }

  // Fine quartzite mineral grain
  for (let i = 0; i < 2400; i++) {
    const gx = (i * 293) % width;
    const gy = (i * 197) % height;
    ctx.fillStyle =
      i % 3 === 0
        ? isBump
          ? 'rgba(255,255,255,0.12)'
          : 'rgba(248,250,252,0.08)'
        : 'rgba(24,28,26,0.07)';
    ctx.fillRect(gx, gy, 2, 1.5);
  }
}

/**
 * Graubünden Valser quartzite dry-stacked split-stone masonry (1024x512 high-res).
 */
export function createStoneMasonryTexture(baseHex = '#9fa39c', repeatX = 0.26, repeatY = 0.48) {
  const { canvas, ctx } = makeCanvas(1024, 512);
  drawValserCourses(ctx, 1024, 512, false, baseHex);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createStoneMasonryBumpTexture(repeatX = 0.26, repeatY = 0.48) {
  const { canvas, ctx } = makeCanvas(1024, 512);
  drawValserCourses(ctx, 1024, 512, true);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Swiss architectural fair-faced Sichtbeton (panelized formwork + tie-cone holes) for Tiefgarage & fins.
 */
export function createConcreteTexture(baseHex = '#c8c6bf', repeatX = 1.2, repeatY = 1.2) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle formwork lift shading & mineral aggregate mottling
  for (let band = 0; band < 8; band++) {
    ctx.fillStyle = band % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(40,40,38,0.025)';
    ctx.fillRect(0, band * 64, 512, 64);
  }
  for (let i = 0; i < 3200; i++) {
    const x = (i * 193 + (i >> 2) * 11) % 512;
    const y = (i * 271 + (i >> 3) * 19) % 512;
    const s = 1 + (i % 4);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(48,48,45,0.055)';
    ctx.fillRect(x, y, s, s);
  }

  // Architectural formwork panel joints (2x2 panels) & tie-rod cone dimples
  ctx.strokeStyle = 'rgba(68, 68, 64, 0.22)';
  ctx.lineWidth = 2;
  for (const px of [0, 256]) {
    for (const py of [0, 256]) {
      ctx.strokeRect(px + 1, py + 1, 254, 254);
      for (const [cx, cy] of [
        [px + 38, py + 42],
        [px + 218, py + 42],
        [px + 38, py + 214],
        [px + 218, py + 214],
      ]) {
        ctx.fillStyle = 'rgba(72, 72, 68, 0.28)';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(245, 245, 242, 0.22)';
        ctx.beginPath();
        ctx.arc(cx - 1, cy - 1, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createConcreteBumpTexture(repeatX = 1.2, repeatY = 1.2) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#909090';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i++) {
    const x = (i * 193) % 512;
    const y = (i * 271) % 512;
    ctx.fillStyle = i % 2 === 0 ? '#a4a4a4' : '#7c7c7c';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = '#525252';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeRect(257, 1, 254, 254);
  ctx.strokeRect(1, 257, 254, 254);
  ctx.strokeRect(257, 257, 254, 254);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Natural brushed Alpine honey-oak woodgrain for Main Hotel Entrance Windfang, doors & planters.
 */
export function createNaturalOakTexture(baseHex = '#c28e54', repeatX = 1, repeatY = 1) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 180; i++) {
    const x = (i * 19) % 512;
    const w = 3 + (i % 9);
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(255, 232, 195, 0.12)'
        : i % 3 === 1
          ? 'rgba(115, 68, 28, 0.13)'
          : 'rgba(85, 48, 18, 0.08)';
    ctx.fillRect(x, 0, w, 512);
  }

  // Fine vertical oak wood pores
  ctx.strokeStyle = 'rgba(78, 44, 16, 0.18)';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 240; i++) {
    const gx = (i * 43) % 512;
    const gy = (i * 89) % 480;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + ((i % 5) - 2) * 3, gy + 24, gx, gy + 48);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createAsphaltTexture(baseHex = '#464a50', repeatX = 0.16, repeatY = 0.16) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal roller-compaction bands (no circular blotches!)
  for (let b = 0; b < 16; b++) {
    ctx.fillStyle = b % 2 === 0 ? 'rgba(255,255,255,0.014)' : 'rgba(12,14,18,0.016)';
    ctx.fillRect(0, b * 32, 512, 32);
  }

  for (let i = 0; i < 8000; i++) {
    const x = (i * 197 + (i >> 3) * 29) % 512;
    const y = (i * 263 + (i >> 2) * 17) % 512;
    ctx.fillStyle =
      i % 4 === 0
        ? 'rgba(225,230,236,0.075)'
        : i % 4 === 1
          ? 'rgba(160,166,174,0.06)'
          : 'rgba(16,18,22,0.11)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createMeadowTexture(baseHex = '#748d4d') {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const patches = ['#667d42', '#819857', '#8c9054', '#5b7339', '#948858', '#6f8949'];
  for (let i = 0; i < 620; i++) {
    const x = (i * 137) % 512;
    const y = (i * 293) % 512;
    const r = 6 + ((i * 31) % 24);
    ctx.fillStyle = patches[i % patches.length];
    ctx.globalAlpha = 0.17;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.14;
  for (let i = 0; i < 2200; i++) {
    const x = (i * 251) % 512;
    const y = (i * 389) % 512;
    ctx.fillStyle = i % 2 === 0 ? '#9ab06b' : '#4a602e';
    ctx.fillRect(x, y, 2, 5);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(26, 22);
  return tex;
}

export function createSedumRoofTexture(baseHex = '#6d844c') {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const tones = ['#7e7c4d', '#5c723f', '#8e7f56', '#728852'];
  for (let i = 0; i < 240; i++) {
    const x = (i * 193) % 512;
    const y = (i * 317) % 512;
    const r = 12 + ((i * 29) % 28);
    ctx.fillStyle = tones[i % tones.length];
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Winding gravel roof maintenance strips verified on Swisstopo 5cm orthophoto
  ctx.strokeStyle = '#cbc4b4';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(40, 120);
  ctx.bezierCurveTo(180, 90, 260, 240, 460, 190);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(110, 390);
  ctx.bezierCurveTo(220, 300, 320, 360, 430, 280);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createOakParquetTexture(baseHex = '#ba8952') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const plankW = 32;
  for (let col = 0; col < 256 / plankW; col++) {
    const x = col * plankW;
    ctx.fillStyle = col % 2 === 0 ? 'rgba(255,240,210,0.08)' : 'rgba(65,38,15,0.06)';
    ctx.fillRect(x, 0, plankW, 256);
    ctx.fillStyle = 'rgba(72, 46, 24, 0.22)';
    ctx.fillRect(x + plankW - 1, 0, 1, 256);

    const jointY = ((col * 97) % 180) + 25;
    ctx.fillRect(x, jointY, plankW, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(3, 4);
  return tex;
}

export function createTileFloorTexture(baseHex = '#4a4e54') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const size = 64;
  for (let y = 0; y < 256; y += size) {
    for (let x = 0; x < 256; x += size) {
      const alt = (x / size + y / size) % 2 === 0 ? 0.05 : 0;
      ctx.fillStyle = `rgba(255,255,255,${alt})`;
      ctx.fillRect(x, y, size, size);
    }
  }

  ctx.strokeStyle = 'rgba(20, 22, 26, 0.45)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += size) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += size) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(2, 2);
  return tex;
}

export function createRibbedMatTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#26292e';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? '#383c43' : '#1b1d21';
    ctx.fillRect(0, y, 256, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(3, 3);
  return tex;
}

export function createCortenSignTexture() {
  const { canvas, ctx } = makeCanvas(512, 160);
  ctx.fillStyle = '#6f402d';
  ctx.fillRect(0, 0, 512, 160);

  for (let i = 0; i < 64; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(148, 78, 48, 0.24)' : 'rgba(54, 28, 18, 0.22)';
    ctx.fillRect((i * 29) % 512, 0, 14, 160);
  }

  ctx.strokeStyle = '#f3f1ec';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(150, 76);
  ctx.lineTo(216, 40);
  ctx.lineTo(256, 56);
  ctx.lineTo(308, 30);
  ctx.lineTo(364, 74);
  ctx.stroke();

  ctx.fillStyle = '#f5f2eb';
  ctx.font = '600 34px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PEAKS PLACE', 256, 114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPeaksPlaceSignTexture() {
  const { canvas, ctx } = makeCanvas(640, 200);
  ctx.clearRect(0, 0, 640, 200);

  // Dark slate-teal mountain silhouette backing matching front photo
  ctx.fillStyle = '#263542';
  ctx.beginPath();
  ctx.moveTo(18, 186);
  ctx.lineTo(18, 76);
  ctx.lineTo(148, 38);
  ctx.lineTo(222, 50);
  ctx.lineTo(322, 12);
  ctx.lineTo(426, 44);
  ctx.lineTo(482, 34);
  ctx.lineTo(622, 72);
  ctx.lineTo(622, 186);
  ctx.closePath();
  ctx.fill();

  // Crisp white snow-ridge mountain crest line
  ctx.strokeStyle = '#f1f5f9';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(42, 78);
  ctx.lineTo(148, 46);
  ctx.lineTo(222, 58);
  ctx.lineTo(322, 20);
  ctx.lineTo(426, 52);
  ctx.lineTo(482, 42);
  ctx.lineTo(598, 76);
  ctx.stroke();

  // Warm illuminated coral-orange PEAKS PLACE dimensional lettering
  ctx.shadowColor = 'rgba(249, 115, 72, 0.55)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#f26444';
  ctx.font = '800 58px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PEAKS PLACE', 320, 112);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '700 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('APARTMENT-HOTEL & SPA', 320, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createThePeaksBannerTexture() {
  const { canvas, ctx } = makeCanvas(420, 132);
  ctx.fillStyle = '#ece9e1';
  ctx.fillRect(0, 0, 420, 132);
  ctx.strokeStyle = '#9b978e';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 414, 126);

  ctx.fillStyle = '#1e293b';
  ctx.font = '500 34px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE PEAKS', 210, 48);

  ctx.fillStyle = '#57534e';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('s’nani · Restaurant & Bar', 210, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-detail champagne-gold 7x4 Swiss mailbox & Salto RFID intercom bank (video 17.11.45 06s-14s).
 */
export function createMailboxPanelTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = '#b9ad97';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#736958';
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, 506, 250);

  const cols = 7;
  const rows = 4;
  const bw = 484 / cols;
  const bh = 228 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = 14 + c * bw;
      const y = 14 + r * bh;

      // Column 2 (0-indexed), rows 0-1: tall intercom / bell LCD / Salto RFID reader module (video 17.11.45 09s!)
      if (c === 2 && r === 0) {
        const modH = bh * 2 - 4;
        ctx.fillStyle = '#bfb39d';
        ctx.fillRect(x + 2, y + 2, bw - 4, modH);
        ctx.strokeStyle = '#6e6454';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, y + 2, bw - 4, modH);

        // Camera pinhole + black speaker perforation square
        ctx.fillStyle = '#111317';
        ctx.beginPath();
        ctx.arc(x + bw * 0.5, y + 18, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x + bw * 0.32, y + 30, bw * 0.36, 22);

        // Bell LCD + rotary selector dial
        ctx.fillStyle = '#181c20';
        ctx.fillRect(x + 10, y + 60, 20, 20);
        ctx.fillRect(x + bw - 30, y + 60, 20, 20);
        ctx.fillStyle = '#7f8c82';
        ctx.fillRect(x + 13, y + 63, 14, 14);

        // Silver Salto RFID transponder reader box below
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(x + bw * 0.34, y + 88, bw * 0.32, 20);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + bw * 0.34, y + 88, bw * 0.32, 20);
        continue;
      }
      if (c === 2 && r === 1) continue;

      const isRothlin = c === 4 && r === 1;
      ctx.fillStyle = isRothlin ? '#e8d09e' : '#c6baa4';
      ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      ctx.strokeStyle = isRothlin ? '#e11d48' : '#7b7160';
      ctx.lineWidth = isRothlin ? 3 : 1.6;
      ctx.strokeRect(x + 2, y + 2, bw - 4, bh - 4);

      // Mail slot flap & silver nameplate window
      ctx.fillStyle = '#6e6556';
      ctx.fillRect(x + 6, y + 8, bw - 12, 3);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x + bw - 30, y + 15, 22, 7);

      if (isRothlin) {
        ctx.fillStyle = '#111827';
        ctx.fillRect(x + 8, y + 26, 26, 18);
        ctx.fillStyle = '#be123c';
        ctx.font = 'bold 9px Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('ROTHLIN', x + 7, y + 49);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawFanCobbles(ctx, size, isBump = false) {
  ctx.fillStyle = isBump ? '#2e2e2e' : '#75787d';
  ctx.fillRect(0, 0, size, size);

  const colorTones = ['#8e9094', '#a1a3a6', '#7e8186', '#aba9a4', '#94969a', '#85888d'];
  const bumpTones = ['#bdbdbd', '#d6d6d6', '#a8a8a8', '#e0e0e0', '#c8c8c8'];

  // Swiss Bogenpflaster interlocking fan-arch granite setts (matching video 17.11.45 0.2s-3.0s)
  const fanW = 128;
  const rowStep = 64;
  for (let fy = -64; fy < size + 128; fy += rowStep) {
    const rowIdx = Math.round(fy / rowStep);
    const xShift = (rowIdx % 2) * (fanW * 0.5);
    for (let fx = -fanW; fx < size + fanW; fx += fanW) {
      const cx = fx + xShift + fanW * 0.5;
      const cy = fy + 76;
      for (let ring = 6; ring >= 1; ring--) {
        const rInner = ring * 13;
        const rOuter = rInner + 11.5;
        const count = Math.max(4, Math.round((rInner * 1.65) / 13));
        const a0 = -Math.PI * 0.76;
        const a1 = -Math.PI * 0.24;
        for (let s = 0; s < count; s++) {
          const t0 = THREE.MathUtils.lerp(a0, a1, s / count) + 0.015;
          const t1 = THREE.MathUtils.lerp(a0, a1, (s + 1) / count) - 0.015;
          const idx = Math.abs(rowIdx * 11 + ring * 7 + s * 5);
          ctx.fillStyle = isBump
            ? bumpTones[idx % bumpTones.length]
            : colorTones[idx % colorTones.length];
          ctx.beginPath();
          ctx.arc(cx, cy, rOuter, t0, t1, false);
          ctx.arc(cx, cy, rInner, t1, t0, true);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }
}

export function createCobbleTexture(repeatX = 0.75, repeatY = 0.75) {
  const { canvas, ctx } = makeCanvas(512, 512);
  drawFanCobbles(ctx, 512, false);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createCobbleBumpTexture(repeatX = 0.75, repeatY = 0.75) {
  const { canvas, ctx } = makeCanvas(512, 512);
  drawFanCobbles(ctx, 512, true);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createParkingSignTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.fillStyle = '#0f56b3';
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 116, 116);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 88px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P', 66, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Realistic Swiss Tiefgarage concrete lintel regulatory sign row (video 17.11.21 59.5s).
 */
export function createGarageSignStripTexture() {
  const { canvas, ctx } = makeCanvas(512, 72);
  ctx.clearRect(0, 0, 512, 72);

  const items = [
    { label: '2.1m', redRing: true },
    { label: '10', redRing: true },
    { label: 'LPG', redRing: true, slash: true },
    { label: 'P', blueSquare: true },
  ];
  const xs = [86, 196, 306, 418];
  xs.forEach((cx, idx) => {
    const it = items[idx];
    if (it.blueSquare) {
      ctx.fillStyle = '#0f56b3';
      ctx.fillRect(cx - 24, 12, 48, 48);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 22, 14, 44, 44);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.label, cx, 37);
      return;
    }

    ctx.beginPath();
    ctx.arc(cx, 36, 25, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = '#dc2626';
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(it.label, cx, 37);

    if (it.slash) {
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 17, 19);
      ctx.lineTo(cx + 17, 53);
      ctx.stroke();
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Carved mountain-silhouette wooden elevator lobby plaque ("4 HAUS A", "-2 HAUS F", "M HAUS A").
 */
export function createWoodenPlaqueTexture(floorLabel = '4', houseLabel = 'HAUS A') {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.clearRect(0, 0, 256, 128);

  ctx.fillStyle = '#b98b63';
  ctx.beginPath();
  ctx.moveTo(10, 120);
  ctx.lineTo(10, 34);
  ctx.lineTo(78, 22);
  ctx.lineTo(132, 8);
  ctx.lineTo(182, 24);
  ctx.lineTo(246, 34);
  ctx.lineTo(246, 120);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#7c5838';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  if (floorLabel) {
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(floorLabel, 24, 78);

    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(houseLabel, 92, 78);
  } else {
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(houseLabel, 128, 78);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tiefgarage Private & Visitor Parking Stall troweled concrete floor stencil (video 17.11.42 01s-12s).
 * Uses authentic light-warm power-troweled Swiss garage concrete (#878b90) so yellow 105/106,
 * red threshold stripes, and red "A4.1 PRIVAT" stencils pop cleanly and blend seamlessly with the slab!
 */
export function createGarageStallTexture(stallNum = '105', tagText = 'A4.1 PRIVAT', isPrivate = true) {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = '#878b90';
  ctx.fillRect(0, 0, 256, 512);

  // Subtle troweled concrete aggregate grain
  for (let i = 0; i < 1200; i++) {
    const gx = (i * 173) % 256;
    const gy = (i * 257) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(35,38,42,0.045)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  const lineColor = isPrivate ? '#eab308' : '#f1f5f9';
  ctx.fillStyle = lineColor;
  ctx.fillRect(0, 0, 10, 512);
  ctx.fillRect(246, 0, 10, 512);
  ctx.fillRect(0, 8, 256, 10);

  // Red front threshold stripe along the driving aisle (video 17.11.42 01s & 06s!)
  if (isPrivate) {
    ctx.fillStyle = '#c81e1e';
    ctx.fillRect(0, 482, 256, 14);
  } else {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(16, 484, 224, 9);
  }

  if (tagText) {
    ctx.fillStyle = isPrivate ? '#b91c1c' : '#f1f5f9';
    const parts = tagText.split(' ');
    if (isPrivate && parts.length === 2) {
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(parts[0], 128, 376);
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.fillText(parts[1], 128, 408);
    } else {
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tagText, 128, 402);
    }
  }

  ctx.fillStyle = isPrivate ? '#facc15' : '#f8fafc';
  ctx.font = 'bold 54px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stallNum, 128, 462);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Smooth mid-light power-troweled Swiss Tiefgarage concrete slab texture with saw-cut expansion joints
 * (exact match to video 17.11.42 01s-18s!).
 */
export function createTroweledConcreteFloorTexture(baseHex = '#878b90', repeatX = 8, repeatY = 8) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle power-trowel sheen bands & fine mineral mottling
  for (let i = 0; i < 420; i++) {
    const x = (i * 139) % 512;
    const y = (i * 251) % 512;
    const r = 10 + (i % 22);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.024)' : 'rgba(40,44,48,0.024)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 3600; i++) {
    const gx = (i * 197) % 512;
    const gy = (i * 283) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(30,34,38,0.04)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Hairline saw-cut concrete control joints (seen at 18.0s of 17.11.42)
  ctx.strokeStyle = 'rgba(44, 48, 52, 0.34)';
  ctx.lineWidth = 1.6;
  for (const c of [256]) {
    ctx.beginPath();
    ctx.moveTo(c, 0);
    ctx.lineTo(c, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, c);
    ctx.lineTo(512, c);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Numbered heated honey-oak / ochre Skiraum locker door face with black stencil apartment label,
 * upper ventilation grille dots & dark square Salto electronic rotary lock (video 17.11.37 28.8s-60.8s!).
 */
export function createSkiLockerDoorTexture(aptLabel = 'A 4.1', isHighlighted = false) {
  const { canvas, ctx } = makeCanvas(128, 512);
  ctx.fillStyle = isHighlighted ? '#e7b547' : '#b7894c';
  ctx.fillRect(0, 0, 128, 512);

  // Subtle textured phenolic/oak grain
  for (let i = 0; i < 900; i++) {
    const x = (i * 73) % 128;
    const y = (i * 197) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,214,0.06)' : 'rgba(58,36,14,0.07)';
    ctx.fillRect(x, y, 2, 3);
  }

  // Dark vertical door-gap reveal border
  ctx.strokeStyle = '#1e2024';
  ctx.lineWidth = 5;
  ctx.strokeRect(2, 2, 124, 508);

  // Upper micro-perforated ventilation dots (17.11.37 57.6s top)
  ctx.fillStyle = 'rgba(28, 30, 34, 0.55)';
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      ctx.beginPath();
      ctx.arc(24 + col * 9, 22 + row * 8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Crisp black stencil apartment number ("A 4.1", "A 3.3", "C 4.2"...)
  ctx.fillStyle = '#17191c';
  ctx.font = 'bold 28px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(aptLabel, 64, 92);

  // Black rectangular Salto electronic rotary lock housing (17.11.37 41.6s, 60.8s!)
  ctx.fillStyle = '#252930';
  ctx.fillRect(18, 250, 26, 40);
  ctx.strokeStyle = '#111317';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 250, 26, 40);
  ctx.fillStyle = isHighlighted ? '#22c55e' : '#64748b';
  ctx.beginPath();
  ctx.arc(31, 258, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111317';
  ctx.beginPath();
  ctx.arc(31, 274, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Nested geometric diamond-routed natural oak inner Windfang door (02_pano_reception far-left!).
 */
export function createDiamondOakDoorTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = '#c49058';
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,234,200,0.10)' : 'rgba(92,52,20,0.10)';
    ctx.fillRect((i * 17) % 256, 0, 5, 512);
  }

  ctx.strokeStyle = 'rgba(72, 40, 14, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 236, 492);
  ctx.beginPath();
  ctx.moveTo(10, 256);
  ctx.lineTo(246, 256);
  ctx.stroke();

  // Concentric diamond V-grooves in upper and lower panels
  for (const cy of [132, 380]) {
    for (const [rx, ry] of [
      [104, 106],
      [74, 76],
      [44, 46],
    ]) {
      ctx.beginPath();
      ctx.moveTo(128, cy - ry);
      ctx.lineTo(128 + rx, cy);
      ctx.lineTo(128, cy + ry);
      ctx.lineTo(128 - rx, cy);
      ctx.closePath();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Glowing Laax live Alpine ski-panorama wall TV behind Reception (video 17.11.46 11.5s & 13.0s!).
 */
export function createSkiPanoramaScreenTexture() {
  const { canvas, ctx } = makeCanvas(256, 144);
  const sky = ctx.createLinearGradient(0, 0, 0, 144);
  sky.addColorStop(0, '#0284c7');
  sky.addColorStop(0.52, '#38bdf8');
  sky.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 144);

  // Snowy Vorab / Crap Sogn Gion ridge
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(0, 144);
  ctx.lineTo(0, 88);
  ctx.lineTo(48, 56);
  ctx.lineTo(94, 72);
  ctx.lineTo(152, 34);
  ctx.lineTo(204, 62);
  ctx.lineTo(256, 48);
  ctx.lineTo(256, 144);
  ctx.closePath();
  ctx.fill();

  // Blue piste lines & LAAX status bar
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(152, 38);
  ctx.quadraticCurveTo(132, 86, 86, 134);
  ctx.stroke();

  ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
  ctx.fillRect(0, 0, 256, 22);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText('LAAX LIVE · CRAP SOGN GION', 12, 15);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Grey & white hopscotch play rug in the Level M Kids Playroom (video 17.11.39 10.0s-12.0s!).
 */
export function createHopscotchRugTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = '#525862';
  ctx.fillRect(0, 0, 256, 512);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 232, 488);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const boxes = [
    [88, 410, 80, 64, '1'],
    [48, 336, 76, 64, '2'],
    [132, 336, 76, 64, '3'],
    [88, 262, 80, 64, '4'],
    [48, 188, 76, 64, '5'],
    [132, 188, 76, 64, '6'],
    [88, 114, 80, 64, '7'],
    [88, 40, 80, 64, '8'],
  ];
  for (const [bx, by, bw, bh, num] of boxes) {
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillText(num, bx + bw * 0.5, by + bh * 0.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Backlit Alpine mountain panorama lightbox seen along the North wall of the Level M hallway (video 17.11.23).
 */
export function createMountainLightboxTexture(seed = 1) {
  const { canvas, ctx } = makeCanvas(256, 128);
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#fef3c7');
  grad.addColorStop(0.55, '#fed7aa');
  grad.addColorStop(1, '#78716c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  ctx.fillStyle = '#57534e';
  ctx.beginPath();
  ctx.moveTo(0, 128);
  for (let x = 0; x <= 256; x += 24) {
    const h = 42 + ((x * 13 + seed * 37) % 44);
    ctx.lineTo(x, 128 - h);
  }
  ctx.lineTo(256, 128);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sunlit Alpine pine & birch forest wallpaper mural along the La Senda Wellness corridor (video 17.11.39 43s-48s).
 */
export function createForestMuralTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, '#d9e5b4');
  sky.addColorStop(0.48, '#c7b86a');
  sky.addColorStop(1, '#4b4528');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 256);

  // Soft golden canopy foliage
  const leafTones = ['#7c8f43', '#9db057', '#627332', '#c8b456'];
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = leafTones[i % leafTones.length];
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc((i * 73) % 512, (i * 41) % 145, 14 + (i % 20), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Vertical dark-bark pine & light birch trunks
  for (let t = 0; t < 32; t++) {
    const tx = (t * 37 + (t % 3) * 11) % 512;
    const tw = 4 + (t % 7);
    ctx.fillStyle = t % 4 === 0 ? '#cfc7b4' : '#3a2e21';
    ctx.fillRect(tx, 0, tw, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(2.5, 1);
  return tex;
}

/**
 * Large-format honed Vals limestone / sandstone interior floor tiles
 * (silver-grey #9b9f9c in Main Hotel Lobby; warm cream #cfc5b4 in La Senda Spa wet hall).
 */
export function createLimestoneTileTexture(baseHex = '#9b9f9c', repeatX = 4, repeatY = 4) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const w = 256;
  const h = 128;
  for (let row = 0; row < 4; row++) {
    const xOff = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * w + xOff;
      const y = row * h;
      const shade = ((row * 5 + col * 3) % 5) - 2;
      ctx.fillStyle =
        shade >= 0
          ? `rgba(255,255,255,${0.02 + shade * 0.018})`
          : `rgba(25,28,30,${0.02 - shade * 0.018})`;
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

      // Subtle natural stone mineral veins
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(x + 12, y + h * 0.42, w - 28, 3);
    }
  }

  // Fine architectural grout lines
  ctx.strokeStyle = 'rgba(48, 52, 54, 0.26)';
  ctx.lineWidth = 2;
  for (let row = 0; row <= 4; row++) {
    const y = row * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    if (row < 4) {
      const xOff = (row % 2) * 128;
      for (let col = 0; col <= 3; col++) {
        const x = col * w + xOff;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + h);
        ctx.stroke();
      }
    }
  }

  for (let i = 0; i < 2400; i++) {
    const gx = (i * 197) % 512;
    const gy = (i * 283) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(20,24,26,0.04)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Horizontal sun-weathered Alpine reclaimed barnwood ("Altholz") planks
 * for Restaurant s'nani's curved rear banquette wall and La Senda Spa reception counter.
 */
export function createAltholzWallTexture(repeatX = 2.5, repeatY = 1.4) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#7c5b3e';
  ctx.fillRect(0, 0, 512, 512);

  const plankTones = ['#8b6849', '#6e4f35', '#987452', '#75563b', '#836143', '#674930'];
  let y = 0;
  let row = 0;
  while (y < 512) {
    const h = 28 + ((row * 17) % 18);
    ctx.fillStyle = plankTones[row % plankTones.length];
    ctx.fillRect(0, y, 512, h - 2);

    // Horizontal woodgrain streaks & knots
    for (let g = 0; g < 14; g++) {
      const gy = y + ((g * 7) % Math.max(4, h - 4));
      ctx.fillStyle = g % 2 === 0 ? 'rgba(255,228,192,0.09)' : 'rgba(42,24,12,0.12)';
      ctx.fillRect(0, gy, 512, 2);
    }
    const knotX = (row * 137 + 60) % 460;
    ctx.fillStyle = 'rgba(46, 26, 12, 0.35)';
    ctx.beginPath();
    ctx.ellipse(knotX, y + h * 0.5, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shadow gap between horizontal barnwood boards
    ctx.fillStyle = 'rgba(28, 16, 8, 0.55)';
    ctx.fillRect(0, y + h - 2, 512, 2);
    y += h;
    row++;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Deep charcoal-anthracite split Valser quartzite masonry for La Senda's
 * raised indoor 15m sports pool basin, central stone pier, and 35°C fireplace whirlpool grotto.
 */
export function createDarkValsStoneTexture(repeatX = 1.6, repeatY = 0.85) {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = '#33383e';
  ctx.fillRect(0, 0, 512, 256);

  const tones = ['#3a4047', '#2c3137', '#454c54', '#343940', '#40464e', '#282d33'];
  let y = 0;
  let r = 0;
  while (y < 256) {
    const h = 12 + ((r * 11) % 10);
    let x = -((r * 29) % 48);
    let c = 0;
    while (x < 512) {
      const w = 44 + ((r * 23 + c * 41) % 68);
      ctx.fillStyle = tones[(r * 3 + c * 5) % tones.length];
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      // Silver-mica quartzite cleavage highlight
      ctx.fillStyle = 'rgba(226, 232, 240, 0.09)';
      ctx.fillRect(x + 2, y + 1.5, w - 4, 2);
      ctx.strokeStyle = 'rgba(15, 18, 22, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      x += w;
      c++;
    }
    y += h;
    r++;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

/**
 * Warm Alpine grey-taupe plaid wool upholstery & seminar carpet
 * (s'nani banquette benches & West Conference Room carpet).
 */
export function createPlaidFabricTexture(baseHex = '#6c665e', repeatX = 4, repeatY = 4) {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (const p of [32, 96, 160, 224]) {
    ctx.fillStyle = 'rgba(235, 228, 216, 0.14)';
    ctx.fillRect(p, 0, 10, 256);
    ctx.fillRect(0, p, 256, 10);
    ctx.fillStyle = 'rgba(38, 34, 30, 0.18)';
    ctx.fillRect(p + 14, 0, 6, 256);
    ctx.fillRect(0, p + 14, 256, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}
