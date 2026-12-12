/**
 * Interactive Architectural Coastal Resort Monograph & All-Inclusive Operations Engine
 * for Project 07: Cụm khách sạn Rixos Hòn Thơm (Gần 1.700 phòng · 207 suite hướng biển).
 *
 * Designed in exact visual parity with Project 01 (airportBlueprintCanvas.js):
 * - Retina-DPI HTML5 <canvas> (960 × 560 spatial / 960 × 540 operational)
 * - Sculpted architectural roof plans with elevation shadows, multi-tier coastal bathymetry,
 *   lush contour landscaping, and real polyline kinematics (over-sea cable car, marine shuttle
 *   with animated wake, and internal coastal resort buggy).
 * - Strictly verified facts from data/projects.json (Sun Group · Rixos Hotels / Accor ·
 *   All-Inclusive đầu tiên tại Việt Nam & châu Á · gần 1.700 phòng · 207 suite hướng biển).
 */

import {
  BP_W,
  BP_H,
  BP_COLORS,
  drawRoundedRect,
  drawBlueprintGrid,
  drawBlueprintHeader,
  drawDimensionLine,
  drawWrappedText,
  drawEntityTag,
  drawZoneHighlight,
  drawEditorialCard,
  drawBlueprintFooter,
  buildPolyline,
  mountInteractiveBlueprintCanvas,
} from './blueprintUtils.js';

const H_SPATIAL = 560;

/* ============================================================================
   ZONE DEFINITIONS (Interactive Clickable & Hoverable Regions)
   ============================================================================ */

const RIXOS_SPATIAL_ZONES = [
  {
    id: 'hotel-wings',
    label: 'Cụm khách sạn (~1.700 phòng)',
    badge: 'Rixos · Accor',
    color: '#42AE85',
    rect: [120, 212, 304, 186],
    desc: 'Quần thể khách sạn nghỉ dưỡng quy mô gần 1.700 phòng ôm theo sườn đồi và quảng trường bể bơi trung tâm, do Tập đoàn Sun Group phát triển và Rixos Hotels (Accor) vận hành.',
  },
  {
    id: 'ocean-suites',
    label: '207 phòng suite hướng biển',
    badge: 'Vòng cung mặt vịnh',
    color: '#FFCC00',
    rect: [426, 202, 232, 224],
    desc: '207 phòng suite hướng biển bố trí giật cấp dọc vòng cung bờ vịnh cát trắng phía Đông – Nam đảo Hòn Thơm, mở tầm nhìn toàn cảnh ra vùng biển Nam Phú Quốc.',
  },
  {
    id: 'all-inclusive-bay',
    label: 'Vịnh biển & Giải trí – Trình diễn',
    badge: 'All-Inclusive trọn gói',
    color: '#42AE85',
    rect: [198, 404, 410, 108],
    desc: 'Không gian vịnh biển, bến du thuyền, quảng trường giải trí và trình diễn ven bờ nằm trong mô hình nghỉ dưỡng trọn gói (all-inclusive) đầu tiên của Rixos tại Việt Nam và châu Á.',
  },
  {
    id: 'sea-corridor',
    label: 'Kết nối Nam đảo & APEC 2027',
    badge: 'Vượt biển · Nam Phú Quốc',
    color: '#24A4D3',
    rect: [558, 56, 362, 166],
    desc: 'Hành lang kết nối vượt biển (cáp treo và luồng tàu cao tốc) liên thông trực tiếp đảo Hòn Thơm với trung tâm Nam đảo Phú Quốc và cụm sự kiện APEC 2027.',
  },
  {
    id: 'topography',
    label: 'Địa hình đồi vịnh Hòn Thơm',
    badge: 'Biệt lập trên đảo',
    color: '#E1674C',
    rect: [42, 146, 212, 174],
    desc: 'Tọa lạc biệt lập trên đảo Hòn Thơm với địa hình đồi cây xanh tự nhiên hướng vịnh biển trong xanh, đáp ứng chuẩn riêng tư cho khách quốc tế cao cấp và khách MICE.',
  },
];

const RIXOS_OPS_ZONES = [
  {
    id: 'governance',
    label: 'Sun Group & Rixos Hotels (Accor)',
    badge: 'Đầu tiên VN & châu Á',
    color: '#42AE85',
    rect: [42, 58, 876, 86],
    desc: 'Mô hình hợp tác phát triển bởi Tập đoàn Sun Group và quản lý vận hành bởi thương hiệu Rixos Hotels (thuộc tập đoàn Accor) — dự án Rixos đầu tiên tại Việt Nam và châu Á.',
  },
  {
    id: 'guest-journey',
    label: 'Hành trình trọn gói All-Inclusive',
    badge: 'Lưu trú · Ẩm thực · Trình diễn',
    color: '#FFCC00',
    rect: [42, 164, 876, 132],
    desc: 'Trải nghiệm đồng bộ khép kín trên đảo Hòn Thơm từ đón tiếp vượt biển, lưu trú gần 1.700 phòng (207 suite hướng biển) tới hệ sinh thái nghỉ dưỡng, giải trí và trình diễn Nam đảo.',
  },
  {
    id: 'mice-corridor',
    label: 'Luồng khách quốc tế & MICE APEC 2027',
    badge: 'Kết nối hai chiều Nam đảo',
    color: '#24A4D3',
    rect: [42, 310, 876, 92],
    desc: 'Tuyến trung chuyển chuyên biệt nối không gian lưu trú cao cấp biệt lập tại Hòn Thơm với các hoạt động hội nghị, triển lãm và ngoại giao của APEC 2027 tại Nam Phú Quốc.',
  },
  {
    id: 'room-mix',
    label: 'Cơ cấu ~1.700 phòng & 207 suite',
    badge: 'Bổ trợ lưu trú Nam đảo',
    color: '#42AE85',
    rect: [42, 416, 876, 96],
    desc: 'Bổ sung gần 1.700 phòng nghỉ dưỡng trọn gói (gồm 207 suite hướng biển) song hành cùng tổ hợp Bãi Đất Đỏ (~6.500 phòng), nâng tầm năng lực đón khách quốc tế dài hạn.',
  },
];

/* ============================================================================
   KINEMATIC PATHS (Cable Car · Luxury Yacht Shuttle · Internal Resort Buggy)
   ============================================================================ */

// Over-sea cable car connecting Nam đảo Phú Quốc (NE) to Hòn Thơm Arrival Plaza
const CABLE_PATH_IN = buildPolyline([
  [858, 92],
  [736, 128],
  [614, 164],
  [486, 202],
]);

// Marine yacht / speed-shuttle channel curving into the Hòn Thơm Turquoise Marina Pier
const YACHT_PATH = buildPolyline([
  [908, 286],
  [834, 336],
  [762, 384],
  [698, 424],
  [642, 444],
  [578, 448],
]);

// Internal palm-lined coastal resort buggy loop linking Arrival -> Hotel Wings -> 207 Suites -> Bay Promenade
const BUGGY_PATH = buildPolyline([
  [456, 214],
  [364, 232],
  [274, 266],
  [236, 326],
  [288, 378],
  [386, 392],
  [474, 376],
  [526, 326],
  [512, 260],
  [456, 214],
]);

/* ============================================================================
   BESPOKE ARCHITECTURAL DRAWING HELPERS (Plan-View Luxury Resort Craft)
   ============================================================================ */

function drawTreeCluster(ctx, x, y, r, seed = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = seed % 2 === 0 ? 'rgba(66, 174, 133, 0.16)' : 'rgba(152, 196, 76, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(66, 174, 133, 0.36)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Inner botanical center dot (architectural landscape plan symbol)
  ctx.beginPath();
  ctx.arc(x, y, Math.max(1.5, r * 0.2), 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(66, 174, 133, 0.42)';
  ctx.fill();
  ctx.restore();
}

/**
 * Draw sculpted curved architectural hotel wing (plan view with pitched/terraced roof louvers & elevation shadow).
 */
function drawSculptedHotelWing(ctx, cx, cy, outerR, innerR, startA, endA, { fillA, fillB, stroke, ribCount = 10 }) {
  ctx.save();
  ctx.shadowColor = 'rgba(17, 17, 17, 0.16)';
  ctx.shadowBlur = 11;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 5;

  ctx.beginPath();
  ctx.arc(cx, cy, outerR, startA, endA, false);
  ctx.arc(cx, cy, innerR, endA, startA, true);
  ctx.closePath();

  const g = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
  g.addColorStop(0, fillA);
  g.addColorStop(1, fillB);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();

  // Crisp roof outline
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, startA, endA, false);
  ctx.arc(cx, cy, innerR, endA, startA, true);
  ctx.closePath();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Architectural roof spine ridge (mid-arc)
  const midR = (outerR + innerR) / 2;
  ctx.beginPath();
  ctx.arc(cx, cy, midR, startA + 0.04, endA - 0.04, false);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Terraced structural bay divisions (room grid modulation)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 0.9;
  for (let i = 1; i < ribCount; i++) {
    const a = startA + ((endA - startA) * i) / ribCount;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
    ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
    ctx.stroke();
  }
}

/**
 * Draw sculpted luxury oceanfront suite pavilion with private plunge pool strip & roof ridge.
 */
function drawOceanSuitePavilion(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Soft cast shadow
  ctx.fillStyle = 'rgba(17, 17, 17, 0.14)';
  drawRoundedRect(ctx, -13, -7, 28, 16, 3);
  ctx.fill();

  // Private turquoise infinity plunge pool deck facing the sea (positive Y)
  drawRoundedRect(ctx, -11, 5.5, 22, 5, 1.5);
  ctx.fillStyle = '#24A4D3';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Terracotta-gold sculpted villa/suite roof
  drawRoundedRect(ctx, -14, -8.5, 28, 14, 3);
  const rg = ctx.createLinearGradient(-14, -8.5, 14, 5.5);
  rg.addColorStop(0, '#E1674C');
  rg.addColorStop(0.5, '#FFCC00');
  rg.addColorStop(1, '#E1674C');
  ctx.fillStyle = rg;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Roof architectural skylight ridge
  ctx.strokeStyle = 'rgba(255, 246, 209, 0.78)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-10, -1.5);
  ctx.lineTo(10, -1.5);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draw crisp architectural plan-view yacht / speed shuttle with animated V-wake ripples.
 */
function drawMarineShuttle(ctx, x, y, angle, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Animated trailing V-wake ripples on turquoise water
  for (let w = 0; w < 3; w++) {
    const k = ((t * 1.4 + w * 0.33) % 1);
    const back = -16 - k * 24;
    const spread = 5 + k * 12;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.65 * (1 - k)).toFixed(2)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(back, -spread);
    ctx.moveTo(-10, 0);
    ctx.lineTo(back, spread);
    ctx.stroke();
  }

  // Soft water shadow
  ctx.fillStyle = 'rgba(17, 17, 17, 0.16)';
  ctx.beginPath();
  ctx.moveTo(19, 2);
  ctx.quadraticCurveTo(6, 9, -15, 7);
  ctx.lineTo(-15, -3);
  ctx.quadraticCurveTo(6, -5, 19, 2);
  ctx.fill();

  // Sleek white luxury hull
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.quadraticCurveTo(6, 6.5, -14, 5.2);
  ctx.lineTo(-14, -5.2);
  ctx.quadraticCurveTo(6, -6.5, 18, 0);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Teak deck & tinted cabin glass
  ctx.fillStyle = '#ffea94';
  ctx.fillRect(-11, -3, 14, 6);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(1, 3.2);
  ctx.lineTo(1, -3.2);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draw over-sea architectural cable car cabin with soft shadow cast on water below.
 */
function drawCableCarCabin(ctx, x, y, angle) {
  ctx.save();
  // Cast shadow offset onto sea below
  ctx.fillStyle = 'rgba(17, 17, 17, 0.14)';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + 18, 8, 4.5, angle, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y);
  ctx.rotate(angle);
  drawRoundedRect(ctx, -9, -5.5, 18, 11, 3.5);
  ctx.fillStyle = BP_COLORS.coral;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Glass cabin skylight
  ctx.fillStyle = 'rgba(255, 248, 219, 0.85)';
  ctx.fillRect(-5, -2.5, 10, 5);
  ctx.restore();
}

/* ============================================================================
   MODE 1: SPATIAL ARCHITECTURAL COASTAL MASTERPLAN (960 × 560)
   ============================================================================ */

function drawRixosSpatial(ctx, t, { focusZone }) {
  // Crisp drafting paper base + subtle coordinate grid
  drawBlueprintGrid(ctx, BP_W, H_SPATIAL);

  // --- 1. MULTI-TIER TURQUOISE BATHYMETRY SEA BASIN (FULL-BLEED ARCHITECTURAL CANVAS) ---
  ctx.save();
  drawRoundedRect(ctx, 28, 46, BP_W - 56, H_SPATIAL - 84, 14);
  ctx.clip();

  // Deep offshore sea gradient
  const seaGrad = ctx.createLinearGradient(28, 46, BP_W - 28, H_SPATIAL - 38);
  seaGrad.addColorStop(0, '#c4e7f5');
  seaGrad.addColorStop(0.55, '#daf0f9');
  seaGrad.addColorStop(1, '#a8dcf0');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(28, 46, BP_W - 56, H_SPATIAL - 84);

  // Subtle nautical coordinate lines over sea
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 64; gx < BP_W - 28; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 46);
    ctx.lineTo(gx, H_SPATIAL - 38);
    ctx.stroke();
  }
  for (let gy = 84; gy < H_SPATIAL - 38; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(28, gy);
    ctx.lineTo(BP_W - 28, gy);
    ctx.stroke();
  }

  // Bathymetry outer shelf contour around Hòn Thơm
  ctx.beginPath();
  ctx.moveTo(40, 310);
  ctx.bezierCurveTo(64, 120, 284, 72, 488, 104);
  ctx.bezierCurveTo(664, 132, 742, 248, 706, 376);
  ctx.bezierCurveTo(668, 502, 464, 526, 266, 514);
  ctx.bezierCurveTo(106, 504, 30, 424, 40, 310);
  ctx.closePath();
  ctx.fillStyle = 'rgba(228, 244, 250, 0.56)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Animated gentle turquoise surf ripples lapping the crescent beach
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.24 + i / 3) % 1;
    const expand = p * 26;
    ctx.beginPath();
    ctx.ellipse(416, 312, 244 + expand, 162 + expand * 0.72, -0.14, -0.5, Math.PI * 0.85);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 * (1 - p)).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // --- 2. NORTHEAST MAINLAND TIP: NAM ĐẢO PHÚ QUỐC (AN THỚI · HƯỚNG APEC) ---
  ctx.beginPath();
  ctx.moveTo(748, 46);
  ctx.lineTo(BP_W - 28, 46);
  ctx.lineTo(BP_W - 28, 186);
  ctx.bezierCurveTo(876, 178, 824, 156, 782, 120);
  ctx.bezierCurveTo(758, 98, 750, 72, 748, 46);
  ctx.closePath();
  ctx.fillStyle = '#f8faf3';
  ctx.fill();
  ctx.strokeStyle = '#98C44C';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Mainland arrival station building (Ga đi Nam đảo)
  drawRoundedRect(ctx, 826, 66, 74, 36, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 9px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NAM ĐẢO', 863, 81);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('HƯỚNG APEC', 863, 94);
  ctx.textAlign = 'left';

  // --- 3. HÒN THƠM ISLAND TOPOGRAPHY & GOLDEN SAND CRESCENT COVE ---
  // Warm sandy beach apron around East & South crescent cove
  ctx.beginPath();
  ctx.moveTo(86, 302);
  ctx.bezierCurveTo(96, 166, 272, 114, 462, 144);
  ctx.bezierCurveTo(616, 168, 676, 260, 646, 364);
  ctx.bezierCurveTo(614, 472, 434, 496, 268, 476);
  ctx.bezierCurveTo(138, 460, 78, 392, 86, 302);
  ctx.closePath();
  ctx.fillStyle = '#fff6d1';
  ctx.fill();
  ctx.strokeStyle = '#ffe47a';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Main vegetated land contour of Hòn Thơm
  ctx.beginPath();
  ctx.moveTo(98, 298);
  ctx.bezierCurveTo(108, 178, 272, 128, 452, 156);
  ctx.bezierCurveTo(594, 178, 648, 262, 620, 356);
  ctx.bezierCurveTo(592, 448, 426, 468, 272, 452);
  ctx.bezierCurveTo(148, 438, 92, 378, 98, 298);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#98C44C';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Lush hillside topographic elevation plateaus (+15m, +30m, +45m) on West ridge
  ctx.beginPath();
  ctx.ellipse(244, 286, 134, 108, -0.22, 0, Math.PI * 2);
  ctx.fillStyle = '#f1f8e4';
  ctx.fill();
  ctx.strokeStyle = '#cde6a0';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(194, 260, 82, 64, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#e8f5cf';
  ctx.fill();
  ctx.strokeStyle = '#b7d97a';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Subtle topographic elevation markers
  ctx.fillStyle = '#42AE85';
  ctx.font = '600 8.5px Manrope, sans-serif';
  ctx.fillText('+45m Đồi xanh Hòn Thơm', 124, 210);
  ctx.fillText('+15m', 284, 184);

  // Botanical tree canopy clusters on western hill & landscaped gardens
  const trees = [
    [136, 250, 12], [156, 232, 10], [174, 248, 13], [142, 276, 11],
    [164, 296, 14], [134, 316, 10], [190, 214, 11], [220, 184, 12],
    [252, 174, 10], [160, 354, 11], [182, 384, 13], [218, 412, 11],
    [354, 176, 10], [412, 182, 9], [462, 186, 8], [326, 426, 10],
  ];
  trees.forEach(([tx, ty, tr], idx) => drawTreeCluster(ctx, tx, ty, tr, idx));

  // --- 4. INTERNAL RESORT PROMENADE AVENUE (Buggy Loop) ---
  ctx.strokeStyle = '#ebebea';
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  const bPts = [
    [456, 214], [364, 232], [274, 266], [236, 326], [288, 378],
    [386, 392], [474, 376], [526, 326], [512, 260], [456, 214],
  ];
  bPts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  ctx.strokeStyle = 'rgba(36, 164, 211, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 5]);
  ctx.stroke();
  ctx.setLineDash([]);

  // --- 5. CENTRAL INFINITY LAGOON POOL & ALL-INCLUSIVE PLAZA ---
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(390, 314, 72, 42, -0.1, 0, Math.PI * 2);
  const poolGrad = ctx.createRadialGradient(382, 306, 8, 390, 314, 74);
  poolGrad.addColorStop(0, '#5ec0e2');
  poolGrad.addColorStop(1, '#24A4D3');
  ctx.fillStyle = poolGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Animated sparkling water caustics inside infinity pool
  for (let c = 0; c < 4; c++) {
    const cxp = 352 + c * 24 + Math.sin(t * 2 + c) * 4;
    const cyp = 310 + Math.cos(t * 1.8 + c * 1.3) * 8;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cxp, cyp, 6 + Math.sin(t * 2.5 + c) * 2, 0.2, 1.9);
    ctx.stroke();
  }

  // Sun-deck terrace border
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 8.5px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('QUẢNG TRƯỜNG & HỒ BƠI VÔ CỰC', 390, 318);
  ctx.textAlign = 'left';
  ctx.restore();

  // --- 6. SCULPTED HOTEL COMPLEX WINGS (~1.700 PHÒNG) ---
  // North-West grand curved terraced wing
  drawSculptedHotelWing(ctx, 376, 326, 152, 118, Math.PI * 1.02, Math.PI * 1.48, {
    fillA: '#1c87b0',
    fillB: '#24A4D3',
    stroke: '#ffffff',
    ribCount: 14,
  });

  // South-West terraced wing overlooking central pool & lagoon
  drawSculptedHotelWing(ctx, 376, 304, 146, 114, Math.PI * 0.56, Math.PI * 0.96, {
    fillA: '#42AE85',
    fillB: '#24A4D3',
    stroke: '#ffffff',
    ribCount: 12,
  });

  // Inner grand lobby & porte-cochère pavilion linking the wings
  ctx.save();
  ctx.shadowColor = 'rgba(17, 17, 17, 0.16)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  drawRoundedRect(ctx, 210, 286, 48, 44, 9);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 8.5px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SẢNH', 234, 305);
  ctx.fillText('RIXOS', 234, 317);
  ctx.textAlign = 'left';

  // --- 7. SCULPTED OCEANFRONT CRESCENT: 207 PHÒNG SUITE HƯỚNG BIỂN ---
  // Boardwalk terrace arc behind the oceanfront suites
  ctx.beginPath();
  ctx.ellipse(446, 308, 144, 108, -0.08, -0.92, 0.72);
  ctx.strokeStyle = 'rgba(255, 204, 0, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 10 sculpted stepped coastal suite pavilions facing the turquoise sea
  for (let i = 0; i < 10; i++) {
    const frac = i / 9;
    const ang = -0.88 + frac * 1.54;
    const sx = 446 + Math.cos(ang) * 150;
    const sy = 308 + Math.sin(ang) * 112;
    drawOceanSuitePavilion(ctx, sx, sy, ang + Math.PI / 2, 0.92);
  }

  // Secondary upper row of cliff-view suites (staggered behind for genuine terraced depth!)
  for (let i = 0; i < 6; i++) {
    const frac = i / 5;
    const ang = -0.7 + frac * 1.18;
    const sx = 446 + Math.cos(ang) * 116;
    const sy = 308 + Math.sin(ang) * 86;
    drawOceanSuitePavilion(ctx, sx, sy, ang + Math.PI / 2, 0.76);
  }

  // --- 8. ENTERTAINMENT AMPHITHEATER PROMENADE & LUXURY MARINA PIER ---
  // Beachfront Entertainment & Show Stage (Hệ sinh thái giải trí & trình diễn Nam đảo)
  ctx.save();
  ctx.translate(454, 434);
  ctx.beginPath();
  ctx.arc(0, 0, 26, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.green;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 15, Math.PI, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.greenSoft;
  ctx.fill();
  ctx.fillStyle = BP_COLORS.green;
  ctx.font = '700 8px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TRÌNH DIỄN', 0, -5);
  ctx.restore();

  // Wooden Marina Pier jutting into the calm bay
  ctx.save();
  ctx.strokeStyle = '#2e2e2e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(518, 436);
  ctx.lineTo(596, 456);
  ctx.stroke();
  ctx.strokeStyle = '#fff3c2';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Floating finger jetties
  ctx.strokeStyle = '#fff3c2';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(564, 448);
  ctx.lineTo(572, 432);
  ctx.moveTo(586, 454);
  ctx.lineTo(594, 438);
  ctx.stroke();
  ctx.restore();

  // --- 9. OVER-SEA CABLE CAR CORRIDOR (NAM ĐẢO ↔ HÒN THƠM) ---
  // Arrival Terminal on Hòn Thơm
  drawRoundedRect(ctx, 456, 186, 56, 30, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.coral;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.coral;
  ctx.font = '700 8.5px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GA ĐẾN', 484, 199);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.fillText('HÒN THƠM', 484, 210);
  ctx.textAlign = 'left';

  // Twin aerial cable lines with offshore support pylons
  ctx.strokeStyle = 'rgba(17, 17, 17, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(858, 89);
  ctx.lineTo(486, 199);
  ctx.moveTo(858, 95);
  ctx.lineTo(486, 205);
  ctx.stroke();

  // Architectural sea pylon towers along the cable span
  for (const [px, py] of [
    [736, 128],
    [614, 164],
  ]) {
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fill();
    ctx.strokeStyle = BP_COLORS.blue;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.fill();
  }

  // 3 live animated cable car cabins gliding continuously across the strait
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.08 + i / 3) % 1;
    const pos = CABLE_PATH_IN.sample(u);
    drawCableCarCabin(ctx, pos.x, pos.y, pos.angle);
  }

  // --- 10. LIVE KINEMATIC MARINE SHUTTLE (YACHT) + INTERNAL RESORT BUGGY ---
  // Dotted navigation channel into marina
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.34)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.moveTo(908, 286);
  ctx.quadraticCurveTo(780, 386, 578, 448);
  ctx.stroke();
  ctx.setLineDash([]);

  // Smooth arriving & docking luxury shuttle
  const yachtPhase = (t * 0.075) % 1;
  // Ease gently as it approaches the pier
  const yachtU = 1 - Math.pow(1 - yachtPhase, 1.35);
  const yPose = YACHT_PATH.sample(yachtU);
  drawMarineShuttle(ctx, yPose.x, yPose.y, yPose.angle, t);

  // Internal electric resort buggy gliding smoothly along the palm promenade
  const buggyU = (t * 0.085) % 1;
  const bPose = BUGGY_PATH.sample(buggyU);
  ctx.save();
  ctx.translate(bPose.x, bPose.y);
  ctx.rotate(bPose.angle);
  drawRoundedRect(ctx, -9, -4.5, 18, 9, 3);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.fill();
  ctx.fillStyle = '#eaf6fb';
  ctx.fillRect(-5, -2.5, 10, 5);
  ctx.restore();

  // --- 11. CRISP ARCHITECTURAL CALLOUT LABELS (No clutter, clean editorial positioning) ---
  drawEntityTag(ctx, 290, 198, 'Cụm khách sạn · Gần 1.700 phòng', BP_COLORS.teal);
  drawEntityTag(ctx, 646, 260, '207 phòng suite hướng biển', BP_COLORS.amber);
  drawEntityTag(ctx, 704, 104, 'Kết nối vượt biển Nam đảo', BP_COLORS.blue);
  drawEntityTag(ctx, 412, 476, 'Không gian All-Inclusive & Trình diễn', BP_COLORS.green);
  if (yPose.x > 635 && yPose.x < 880) {
    drawEntityTag(ctx, yPose.x, yPose.y - 24, 'Tàu đón khách quốc tế · MICE', BP_COLORS.blue);
  }

  // Subtle architectural monograph badge inset at top-left of sea frame
  drawRoundedRect(ctx, 44, 62, 218, 66, 8);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 9px "Inter Tight", sans-serif';
  ctx.fillText('RIXOS HÒN THƠM · ALL-INCLUSIVE', 56, 80);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 13px "Inter Tight", sans-serif';
  ctx.fillText('Gần 1.700 phòng · 207 suite', 56, 99);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 9.5px Manrope, sans-serif';
  ctx.fillText('Sun Group · Rixos Hotels (Accor)', 56, 116);

  ctx.restore(); // End sea-basin clip

  // Crisp outer architectural frame border
  drawRoundedRect(ctx, 28, 46, BP_W - 56, H_SPATIAL - 84, 14);
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.34)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Header & Footer outside frame
  drawBlueprintHeader(
    ctx,
    'BÌNH ĐỒ KIẾN TRÚC QUẦN THỂ NGHỈ DƯỠNG ĐẢO HÒN THƠM · RIXOS HÒN THƠM',
    'MÔ HÌNH ALL-INCLUSIVE ĐẦU TIÊN TẠI VIỆT NAM & CHÂU Á'
  );

  // Interactive zone highlight overlay
  if (focusZone) drawZoneHighlight(ctx, focusZone);

  // Custom footer matching H_SPATIAL = 560
  ctx.save();
  ctx.fillStyle = BP_COLORS.ink2;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('SƠ ĐỒ KHÔNG GIAN · CỤM KHÁCH SẠN RIXOS HÒN THƠM (ĐẢO HÒN THƠM, NAM PHÚ QUỐC)', 36, H_SPATIAL - 16);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 10.5px Manrope, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Phát triển: Sun Group · Vận hành: Rixos Hotels (Accor)', BP_W - 64, H_SPATIAL - 16);

  // Crisp North Arrow
  const nx = BP_W - 40;
  const ny = H_SPATIAL - 20;
  ctx.beginPath();
  ctx.moveTo(nx, ny - 11);
  ctx.lineTo(nx + 4.5, ny + 3);
  ctx.lineTo(nx, ny);
  ctx.lineTo(nx - 4.5, ny + 3);
  ctx.closePath();
  ctx.fillStyle = BP_COLORS.ink;
  ctx.fill();
  ctx.font = '700 9px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('B', nx, ny + 12);
  ctx.restore();
}

/* ============================================================================
   MODE 2: CHRONOLOGICAL ALL-INCLUSIVE & APEC MICE OPERATIONS FLOW (960 × 540)
   ============================================================================ */

function drawRixosOperational(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx, BP_W, BP_H);
  drawBlueprintHeader(
    ctx,
    'MÔ HÌNH VẬN HÀNH TRỌN GÓI (ALL-INCLUSIVE) & LIÊN KẾT LƯU TRÚ APEC 2027',
    'SUN GROUP PHÁT TRIỂN · RIXOS HOTELS (ACCOR) VẬN HÀNH · ĐẦU TIÊN TẠI VN & CHÂU Á'
  );

  // --- TOP GOVERNANCE LAYER (Architectural Mirror of Project 01's TAM Banner) ---
  drawEditorialCard(ctx, 44, 60, 872, 78, { accent: BP_COLORS.teal, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('HỆ QUẢN TRỊ & HỢP LỰC THƯƠNG HIỆU QUỐC TẾ', 62, 82);

  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 14.5px "Inter Tight", sans-serif';
  ctx.fillText('Tập đoàn Sun Group  ×  Rixos Hotels (Accor)', 62, 105);

  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '500 10.5px Manrope, sans-serif';
  ctx.fillText('Dự án nghỉ dưỡng trọn gói (All-Inclusive) đầu tiên của Rixos tại Việt Nam & châu Á, thuộc hệ sinh thái Nam đảo Phú Quốc', 62, 124);

  // Right status seal inside top banner
  drawRoundedRect(ctx, 738, 78, 160, 42, 7);
  ctx.fillStyle = BP_COLORS.amberSoft;
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.amber;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.amber;
  ctx.font = '700 9px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PHÂN KHÚC MỤC TIÊU', 818, 95);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 11.5px "Inter Tight", sans-serif';
  ctx.fillText('Khách quốc tế & MICE', 818, 111);
  ctx.textAlign = 'left';

  // Downward subtle telemetry sync dashes from Governance Banner to the 4 All-Inclusive steps
  const stepXs = [44, 266, 488, 710];
  stepXs.forEach((sx, idx) => {
    const midX = sx + 102;
    ctx.strokeStyle = 'rgba(36, 164, 211, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(midX, 138);
    ctx.lineTo(midX, 168);
    ctx.stroke();
    ctx.setLineDash([]);

    const py = 138 + ((t * 28 + idx * 8) % 30);
    ctx.beginPath();
    ctx.arc(midX, py, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = BP_COLORS.teal;
    ctx.fill();
  });

  // --- STREAM 1: 4-STEP CHRONOLOGICAL ALL-INCLUSIVE GUEST JOURNEY ---
  const steps = [
    {
      num: 'BƯỚC 01',
      title: 'Tiếp cận đảo Hòn Thơm',
      desc: 'Đón khách từ Nam đảo Phú Quốc qua hành lang vượt biển tách biệt, tạo dấu ấn riêng tư ngay từ điểm chạm đầu.',
      color: BP_COLORS.blue,
    },
    {
      num: 'BƯỚC 02',
      title: 'Lưu trú gần 1.700 phòng',
      desc: 'Phân bổ linh hoạt từ cụm khách sạn trung tâm tới 207 phòng suite hướng biển cao cấp nhìn thẳng ra vịnh.',
      color: BP_COLORS.teal,
    },
    {
      num: 'BƯỚC 03',
      title: 'Dịch vụ All-Inclusive',
      desc: 'Trọn gói lưu trú, ẩm thực và tiện ích chuẩn quốc tế Rixos (Accor) trong một quần thể biển đảo thống nhất.',
      color: BP_COLORS.amber,
    },
    {
      num: 'BƯỚC 04',
      title: 'Giải trí & Trình diễn',
      desc: 'Kết nối liền mạch hệ sinh thái nghỉ dưỡng, vui chơi giải trí và trình diễn nghệ thuật tại Nam đảo Phú Quốc.',
      color: BP_COLORS.green,
    },
  ];

  // Continuous flow bar behind the 4 step cards
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.22)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(140, 232);
  ctx.lineTo(820, 232);
  ctx.stroke();

  const activeStep = Math.floor(t * 0.72) % 4;
  steps.forEach((st, i) => {
    const sx = stepXs[i];
    const isActive = activeStep === i;
    drawEditorialCard(ctx, sx, 168, 206, 124, {
      accent: st.color,
      fill: isActive ? '#ffffff' : '#ffffff',
      border: isActive ? st.color : 'rgba(17, 17, 17, 0.14)',
    });

    ctx.fillStyle = st.color;
    ctx.font = '700 9px "Inter Tight", sans-serif';
    ctx.fillText(st.num, sx + 14, 190);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 13px "Inter Tight", sans-serif';
    ctx.fillText(st.title, sx + 14, 212);
    drawWrappedText(ctx, st.desc, sx + 14, 232, 178, 15, { font: '500 10px Manrope, sans-serif' });

    // Connector moving pulse between cards
    if (i < 3) {
      const cx1 = sx + 206;
      const cx2 = stepXs[i + 1];
      const dotX = cx1 + ((t * 24 + i * 5) % Math.max(4, cx2 - cx1));
      ctx.beginPath();
      ctx.arc(dotX, 232, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = st.color;
      ctx.fill();
    }
  });

  // --- STREAM 2: BI-DIRECTIONAL APEC 2027 & MICE LINKAGE ---
  drawEditorialCard(ctx, 44, 312, 872, 88, { accent: BP_COLORS.blue, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('LUỒNG CHUYÊN BIỆT · LIÊN KẾT LƯU TRÚ HẠNG SANG ĐẢO HÒN THƠM ↔ CỤM SỰ KIỆN APEC 2027', 62, 334);

  // Left box: Rixos Island Retreat
  drawRoundedRect(ctx, 62, 346, 224, 42, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 11.5px "Inter Tight", sans-serif';
  ctx.fillText('Rixos Hòn Thơm (Biệt lập)', 76, 365);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '500 9.5px Manrope, sans-serif';
  ctx.fillText('Gần 1.700 phòng · 207 suite biển', 76, 380);

  // Right box: APEC 2027 & South Island MICE
  drawRoundedRect(ctx, 674, 346, 224, 42, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.coral;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 11.5px "Inter Tight", sans-serif';
  ctx.fillText('Nam đảo & TT Hội nghị APEC', 688, 365);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '500 9.5px Manrope, sans-serif';
  ctx.fillText('Hoạt động APEC 2027 & du lịch MICE', 688, 380);

  // Bidirectional animated transfer lanes between Hòn Thơm & Nam đảo
  [358, 376].forEach((ly, idx) => {
    ctx.strokeStyle = idx === 0 ? BP_COLORS.blue : BP_COLORS.amber;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(294, ly);
    ctx.lineTo(666, ly);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let k = 0; k < 3; k++) {
      const raw = (t * 0.2 + k / 3) % 1;
      const u = idx === 0 ? raw : 1 - raw;
      const px = 298 + u * 364;
      drawRoundedRect(ctx, px - 9, ly - 3.5, 18, 7, 3);
      ctx.fillStyle = idx === 0 ? BP_COLORS.blue : BP_COLORS.amber;
      ctx.fill();
    }
  });

  // --- BOTTOM PLATE: QUANTITATIVE ROOM COMPOSITION BAR (Verified Data Only) ---
  drawEditorialCard(ctx, 44, 418, 872, 92, { accent: BP_COLORS.green, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.green;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('CƠ CẤU QUY MÔ LƯU TRÚ RIXOS HÒN THƠM & BỔ TRỢ NAM ĐẢO', 62, 440);

  // Proportional bar showing 207 Ocean Suites within ~1.700 total rooms
  const barX = 62;
  const barY = 454;
  const barW = 540;
  const barH = 24;
  const suiteRatio = 207 / 1700;

  drawRoundedRect(ctx, barX, barY, barW, barH, 5);
  ctx.fillStyle = BP_COLORS.teal;
  ctx.fill();

  drawRoundedRect(ctx, barX, barY, barW * suiteRatio, barH, 5);
  ctx.fillStyle = BP_COLORS.amber;
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('207 suite', barX + 8, barY + 15.5);
  ctx.fillText('Cụm phòng nghỉ dưỡng cao cấp (tổng gần 1.700 phòng)', barX + barW * suiteRatio + 14, barY + 15.5);

  // Dimension callout beneath bar
  drawDimensionLine(ctx, barX, barX + barW, 494, 'TỔNG QUY MÔ: GẦN 1.700 PHÒNG (GỒM 207 PHÒNG SUITE HƯỚNG BIỂN)', BP_COLORS.ink2);

  // Right qualitative synergy note
  drawWrappedText(
    ctx,
    'Bổ sung phân khúc nghỉ dưỡng đảo trọn gói (all-inclusive) cho nguồn cung lưu trú Nam Phú Quốc dịp APEC 2027 & hậu APEC.',
    622,
    458,
    276,
    15,
    { font: '500 10.5px Manrope, sans-serif' }
  );

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'MÔ HÌNH HOẠT ĐỘNG · CỤM KHÁCH SẠN RIXOS HÒN THƠM',
    'Mọi số liệu quy mô phòng, đơn vị phát triển & thương hiệu vận hành bám sát hồ sơ nguồn'
  );
}

/* ============================================================================
   PUBLIC EXPORT
   ============================================================================ */

export function renderRixosBlueprintModel(mode) {
  const isSpatial = mode === 'spatial';
  return {
    title: isSpatial
      ? 'Mô hình không gian — Bình đồ kiến trúc quần thể Rixos Hòn Thơm'
      : 'Mô hình hoạt động — Hệ sinh thái All-Inclusive & liên kết MICE APEC 2027',
    subtitle: isSpatial
      ? 'Mặt bằng tổng thể trên đảo Hòn Thơm gồm cụm khách sạn gần 1.700 phòng, vòng cung 207 phòng suite hướng biển, quảng trường vịnh biển và kết nối vượt biển Nam đảo.'
      : 'Quy trình trải nghiệm trọn gói chuẩn Rixos Hotels (Accor) đầu tiên tại Việt Nam & châu Á kết hợp tuyến lưu trú chuyên biệt cho khách quốc tế và MICE dịp APEC 2027.',
    caption: isSpatial
      ? 'Nhấn từng phân khu trên bản vẽ hoặc thanh chọn bên dưới để khám phá cụm 1.700 phòng, 207 suite hướng biển và tuyến kết nối Nam đảo.'
      : 'Tập đoàn Sun Group phát triển, thương hiệu Rixos Hotels (Accor) vận hành — bổ trợ năng lực lưu trú hạng sang cho Nam Phú Quốc.',
    svg: '',
    mount(hostEl, { paused = false } = {}) {
      return mountInteractiveBlueprintCanvas({
        hostEl,
        width: BP_W,
        height: isSpatial ? H_SPATIAL : BP_H,
        ariaLabel: isSpatial
          ? 'Bản vẽ kiến trúc tổng thể Cụm khách sạn Rixos Hòn Thơm'
          : 'Sơ đồ vận hành All-Inclusive Cụm khách sạn Rixos Hòn Thơm',
        allLabel: isSpatial ? 'Toàn đảo Hòn Thơm' : 'Toàn bộ vận hành',
        defaultNote: isSpatial
          ? 'Chọn cụm ~1.700 phòng, dải 207 suite hướng biển, vịnh giải trí hoặc kết nối Nam đảo để xem chi tiết.'
          : 'Chọn tầng quản trị Sun Group – Rixos, hành trình All-Inclusive hoặc luồng MICE APEC 2027 để xem chi tiết.',
        zones: isSpatial ? RIXOS_SPATIAL_ZONES : RIXOS_OPS_ZONES,
        initialPaused: paused,
        drawFrame: isSpatial ? drawRixosSpatial : drawRixosOperational,
      });
    },
  };
}
