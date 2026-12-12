/**
 * Interactive Hydrological Civil-Engineering Masterplan & Island Water Security Engine
 * for Project 11: Hồ nước Dương Đông 2 (~4,7 triệu m³ · ~36.500 m³/ngày đêm · ~3.537 tỷ).
 *
 * Designed in exact visual parity with Project 01 (airportBlueprintCanvas.js) & Project 07 (rixosBlueprintCanvas.js):
 * - Retina-DPI HTML5 <canvas> (960 × 560 spatial / 960 × 540 operational)
 * - Full-bleed topographic watershed cartography, multi-depth reservoir bathymetry,
 *   sculpted concrete dam & spillway chute, circular clarifiers with live rotating scrapers,
 *   and 3 pressurized arterial mains feeding central Phú Quốc urban & tourism grids.
 * - Strictly verified metrics from data/projects.json (zero fabricated figures).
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
  sampleQuad,
  mountInteractiveBlueprintCanvas,
} from './blueprintUtils.js';

const H_SPATIAL = 560;

/* ============================================================================
   INTERACTIVE ZONES
   ============================================================================ */

const DD2_SPATIAL_ZONES = [
  {
    id: 'catchment',
    label: 'Lưu vực & Suối thượng nguồn',
    badge: 'Đồi rừng trung tâm',
    color: '#42AE85',
    rect: [36, 62, 168, 434],
    desc: 'Lưu vực đồi núi và rừng phòng hộ khu vực trung tâm đảo Phú Quốc, dẫn các nhánh suối tự nhiên tích tụ nước mặt quanh năm về lòng hồ Dương Đông 2.',
  },
  {
    id: 'reservoir',
    label: 'Lòng hồ Dương Đông 2 (~4,7 triệu m³)',
    badge: 'Đầu tư ~3.537 tỷ',
    color: '#24A4D3',
    rect: [168, 92, 268, 376],
    desc: 'Lòng hồ chứa nước ngọt dung tích thiết kế khoảng 4,7 triệu m³ (tổng mức đầu tư điều chỉnh ~3.537 tỷ đồng), tạo nguồn dự trữ nước mặt chiến lược tại trung tâm đảo.',
  },
  {
    id: 'dam-spillway',
    label: 'Đập đầu mối & Tháp thu nước',
    badge: 'Điều tiết thủy lực',
    color: '#FFCC00',
    rect: [414, 128, 122, 304],
    desc: 'Đập chắn bê tông đầu mối kết hợp tràn điều tiết và tháp thu nước thô ngập nước, kiểm soát cao trình mực nước an toàn và dẫn nước ổn định sang cụm xử lý.',
  },
  {
    id: 'treatment',
    label: 'Cụm xử lý & Trạm bơm (~36.500 m³/ngày)',
    badge: 'Lắng · Lọc · Bơm áp lực',
    color: '#42AE85',
    rect: [536, 128, 174, 304],
    desc: 'Hệ thống bể lắng ly tâm, cụm lọc nhanh, bể chứa nước sạch và trạm bơm tăng áp đạt công suất cấp nước thiết kế khoảng 36.500 m³/ngày đêm.',
  },
  {
    id: 'distribution',
    label: 'Mạng cấp nước Dương Đông & APEC',
    badge: 'Hoàn thành trước 30/6/2027',
    color: '#E1674C',
    rect: [716, 64, 210, 432],
    desc: 'Ba tuyến ống truyền tải áp lực bổ sung trực tiếp nước sạch cho khu vực đô thị trung tâm Dương Đông, khu dân cư – dịch vụ và hạ tầng du lịch phục vụ APEC 2027.',
  },
];

const DD2_OPS_ZONES = [
  {
    id: 'dd2-cycle',
    label: 'Chu trình vận hành Dương Đông 2',
    badge: '4,7 triệu m³ · 36.500 m³/ngày',
    color: '#42AE85',
    rect: [42, 58, 876, 146],
    desc: 'Chu trình khép kín 4 công đoạn: tích trữ nước mặt (~4,7 triệu m³), điều tiết cửa thu mùa khô, xử lý đạt chuẩn (~36.500 m³/ngày đêm) và cấp nước đô thị – du lịch.',
  },
  {
    id: 'island-grid',
    label: 'Liên kết hai hồ toàn đảo Phú Quốc',
    badge: 'Cửa Cạn (Bắc) + Dương Đông 2 (Giữa)',
    color: '#24A4D3',
    rect: [42, 222, 342, 286],
    desc: 'Hồ Dương Đông 2 tại trung tâm đảo phối hợp cùng Hồ Cửa Cạn ở phía Bắc tạo thành mạng lưới dự trữ nước mặt liên hoàn từ Bắc đảo tới cụm sự kiện Nam đảo.',
  },
  {
    id: 'combined-metrics',
    label: 'Hợp lực 12,2 triệu m³ · 86.000 m³/ngày',
    badge: 'Hoàn thành trước 30/6/2027',
    color: '#42AE85',
    rect: [400, 222, 518, 286],
    desc: 'Cộng gộp Hồ Cửa Cạn (7,5 triệu m³ · 49.500 m³/ngày) và Hồ Dương Đông 2 (4,7 triệu m³ · 36.500 m³/ngày) đạt tổng dung tích 12,2 triệu m³ và tổng cấp 86.000 m³/ngày đêm.',
  },
];

/* ============================================================================
   FLUID STREAM POLYLINES (Catchment Streams & Pressurized Distribution Arteries)
   ============================================================================ */

const STREAM_NORTH = buildPolyline([
  [64, 128],
  [124, 146],
  [172, 174],
  [214, 198],
]);
const STREAM_MID = buildPolyline([
  [54, 276],
  [112, 268],
  [158, 278],
  [194, 274],
]);
const STREAM_SOUTH = buildPolyline([
  [76, 418],
  [136, 396],
  [184, 366],
  [224, 346],
]);

/* ============================================================================
   ARCHITECTURAL / CIVIL ENGINEERING HELPERS
   ============================================================================ */

function drawForestCanopy(ctx, x, y, r, alt = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = alt % 2 === 0 ? 'rgba(66, 174, 133, 0.15)' : 'rgba(152, 196, 76, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(66, 174, 133, 0.34)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y, Math.max(1.5, r * 0.2), 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(66, 174, 133, 0.42)';
  ctx.fill();
  ctx.restore();
}

/**
 * Draw architectural circular radial clarifier tank with smoothly rotating bridge scraper.
 */
function drawClarifierTank(ctx, cx, cy, r, t, phaseOffset = 0) {
  ctx.save();
  // Soft elevation shadow
  ctx.shadowColor = 'rgba(17, 17, 17, 0.12)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  // Outer concrete basin wall
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = BP_COLORS.ink2;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Clarifying turquoise water fill
  const wg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r - 3);
  wg.addColorStop(0, '#8fd2ec');
  wg.addColorStop(1, '#24A4D3');
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.fillStyle = wg;
  ctx.fill();

  // Inner weir ring
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rotating steel scraper bridge arm
  const ang = t * 0.85 + phaseOffset;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = BP_COLORS.ink;
  ctx.lineWidth = 1;
  ctx.fillRect(-r + 3, -2.5, (r - 3) * 2, 5);
  ctx.strokeRect(-r + 3, -2.5, (r - 3) * 2, 5);
  // Central drive hub
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.teal;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw crisp miniature architectural urban/resort block clusters for each distribution destination.
 */
function drawUrbanGridCluster(ctx, x, y, w, h, color, kind) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Subtle top color rule
  ctx.fillStyle = color;
  drawRoundedRect(ctx, x + 10, y, w - 20, 3, 2);
  ctx.fill();

  // Miniature architectural plan inset on the right edge of the block
  const gx = x + w - 58;
  const gy = y + 14;
  ctx.fillStyle = 'rgba(36, 164, 211, 0.06)';
  drawRoundedRect(ctx, gx, gy, 48, h - 28, 5);
  ctx.fill();

  if (kind === 'urban') {
    // Dense rectilinear central urban blocks of Dương Đông
    const blocks = [
      [gx + 6, gy + 6, 15, 11], [gx + 25, gy + 6, 17, 11],
      [gx + 6, gy + 22, 19, 14], [gx + 29, gy + 22, 13, 14],
      [gx + 6, gy + 41, 14, 12], [gx + 24, gy + 41, 18, 12],
    ];
    ctx.fillStyle = 'rgba(36, 164, 211, 0.25)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.9;
    blocks.forEach(([bx, by, bw, bh]) => {
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);
    });
  } else if (kind === 'service') {
    // Residential & service clusters around green courtyard
    ctx.fillStyle = 'rgba(66, 174, 133, 0.18)';
    ctx.beginPath();
    ctx.arc(gx + 24, gy + (h - 28) / 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.9;
    [
      [gx + 5, gy + 7, 14, 10], [gx + 29, gy + 7, 14, 10],
      [gx + 5, gy + 42, 14, 10], [gx + 29, gy + 42, 14, 10],
    ].forEach(([bx, by, bw, bh]) => {
      ctx.fillStyle = 'rgba(66, 174, 133, 0.26)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);
    });
  } else {
    // Coastal tourism & APEC corridor (stepped coastal pavilions + sea strip)
    ctx.fillStyle = BP_COLORS.sea;
    ctx.fillRect(gx + 34, gy + 2, 12, h - 32);
    ctx.fillStyle = 'rgba(225, 103, 76, 0.24)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(gx + 6, gy + 6 + i * 13, 22, 8);
      ctx.strokeRect(gx + 6, gy + 6 + i * 13, 22, 8);
    }
  }
  ctx.restore();
}

/* ============================================================================
   MODE 1: SPATIAL TOPOGRAPHIC RESERVOIR & HYDRAULIC MASTERPLAN (960 × 560)
   ============================================================================ */

function drawDuongDong2Spatial(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx, BP_W, H_SPATIAL);

  // Full-bleed engineering cartographic sheet frame
  ctx.save();
  drawRoundedRect(ctx, 28, 46, BP_W - 56, H_SPATIAL - 84, 14);
  ctx.clip();

  // Warm parchment-ivory topographic land base
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(28, 46, BP_W - 56, H_SPATIAL - 84);

  // --- 1. MULTI-TIER WATERSHED TOPOGRAPHIC CONTOURS (WEST FORESTED HILLS) ---
  const contours = [
    { rx: 320, ry: 280, fill: '#f4fae9', stroke: '#d7ecb1', elev: '+18m' },
    { rx: 245, ry: 220, fill: '#eef7df', stroke: '#c7e296', elev: '+30m' },
    { rx: 170, ry: 155, fill: '#e8f5d1', stroke: '#b4d776', elev: '+45m' },
    { rx: 95, ry: 88, fill: '#e0f1c3', stroke: '#98C44C', elev: '+60m' },
  ];
  contours.forEach((c) => {
    ctx.beginPath();
    ctx.ellipse(54, 284, c.rx, c.ry, 0.08, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.lineTo(28, 520);
    ctx.lineTo(28, 46);
    ctx.closePath();
    ctx.fillStyle = c.fill;
    ctx.fill();
    ctx.strokeStyle = c.stroke;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  });

  // Elevation labels on watershed hills
  ctx.fillStyle = '#42AE85';
  ctx.font = '600 8.5px Manrope, sans-serif';
  ctx.fillText('+60m', 66, 224);
  ctx.fillText('+45m', 124, 182);
  ctx.fillText('+30m Lưu vực trung tâm', 148, 128);

  // Forest canopy symbols across watershed ridge
  const canopy = [
    [54, 96, 13], [82, 82, 11], [110, 96, 12], [68, 168, 12], [96, 186, 14],
    [58, 212, 11], [122, 224, 12], [58, 326, 13], [86, 344, 12], [66, 372, 11],
    [104, 444, 13], [140, 456, 12], [174, 466, 10], [238, 96, 11], [292, 86, 12],
    [346, 94, 10], [284, 468, 11], [344, 462, 12],
  ];
  canopy.forEach(([x, y, r], i) => drawForestCanopy(ctx, x, y, r, i));

  // --- 2. THREE NATURAL CATCHMENT STREAMS FEEDING THE RESERVOIR ---
  [STREAM_NORTH, STREAM_MID, STREAM_SOUTH].forEach((poly, idx) => {
    // River channel
    ctx.strokeStyle = '#62bee0';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let s = 0; s <= 24; s++) {
      const p = poly.sample(s / 24);
      if (s === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    // Animated crystal runoff beads flowing down from watershed into lake
    for (let k = 0; k < 3; k++) {
      const u = (t * 0.28 + k / 3 + idx * 0.14) % 1;
      const pt = poly.sample(u);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  });

  // --- 3. SCULPTED RESERVOIR BASIN: HỒ DƯƠNG ĐÔNG 2 (~4,7 TRIỆU M³) ---
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(192, 226);
  ctx.bezierCurveTo(208, 144, 294, 112, 378, 132);
  ctx.bezierCurveTo(422, 142, 442, 174, 446, 214);
  ctx.lineTo(446, 356);
  ctx.bezierCurveTo(440, 396, 404, 434, 344, 442);
  ctx.bezierCurveTo(260, 452, 198, 404, 188, 336);
  ctx.bezierCurveTo(182, 296, 184, 258, 192, 226);
  ctx.closePath();

  // Multi-depth bathymetry radial gradient
  const lakeGrad = ctx.createRadialGradient(344, 286, 22, 314, 286, 175);
  lakeGrad.addColorStop(0, '#24A4D3');
  lakeGrad.addColorStop(0.55, '#42b2db');
  lakeGrad.addColorStop(1, '#a5daf0');
  ctx.fillStyle = lakeGrad;
  ctx.fill();

  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Clip bathymetry rings & live surface shimmer inside reservoir
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.ellipse(336, 286, 98, 118, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(348, 286, 56, 72, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle animated hydrostatic wave glints across reservoir surface
  for (let w = 0; w < 6; w++) {
    const wy = 176 + w * 42;
    const wx = 236 + ((w * 37) % 110) + Math.sin(t * 1.4 + w) * 8;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 16, wy - 3, wx + 32, wy);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp translucent reservoir stat plaque floating cleanly over water
  drawRoundedRect(ctx, 222, 246, 178, 76, 9);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 9px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LÒNG HỒ DƯƠNG ĐÔNG 2', 311, 266);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 20px "Inter Tight", sans-serif';
  ctx.fillText('~4,7 triệu m³', 311, 292);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 9.5px Manrope, sans-serif';
  ctx.fillText('Đầu tư điều chỉnh ~3.537 tỷ', 311, 311);
  ctx.textAlign = 'left';

  // --- 4. SCULPTED CONCRETE GRAVITY DAM, SPILLWAY & INTAKE TOWER ---
  ctx.save();
  // Dam shadow cast downstream
  ctx.shadowColor = 'rgba(17, 17, 17, 0.18)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 4;

  // Main curved concrete gravity dam wall
  ctx.beginPath();
  ctx.moveTo(438, 152);
  ctx.quadraticCurveTo(458, 286, 438, 418);
  ctx.lineTo(466, 414);
  ctx.quadraticCurveTo(486, 286, 466, 156);
  ctx.closePath();
  ctx.fillStyle = '#ebebea';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.ink2;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Structural concrete buttress ribs along downstream dam face
  ctx.strokeStyle = 'rgba(17, 17, 17, 0.25)';
  ctx.lineWidth = 1.2;
  for (let by = 172; by <= 398; by += 22) {
    ctx.beginPath();
    ctx.moveTo(452, by);
    ctx.lineTo(476, by);
    ctx.stroke();
  }

  // Spillway overflow chute on north section of dam (with animated shimmer)
  drawRoundedRect(ctx, 458, 184, 46, 36, 4);
  ctx.fillStyle = '#cdebf7';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  for (let s = 0; s < 3; s++) {
    const sx = 464 + ((t * 26 + s * 14) % 34);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sx, 190);
    ctx.lineTo(sx, 214);
    ctx.stroke();
  }

  // Submerged Intake Tower + access bridge on wet face
  ctx.strokeStyle = BP_COLORS.ink2;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(418, 286);
  ctx.lineTo(454, 286);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(418, 286, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.amber;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(418, 286, 5, 0, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.amber;
  ctx.fill();

  // Raw water conduit from Dam Intake -> Treatment Plant
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(466, 286);
  ctx.lineTo(548, 286);
  ctx.stroke();

  for (let i = 0; i < 3; i++) {
    const px = 472 + ((t * 42 + i * 26) % 72);
    ctx.beginPath();
    ctx.arc(px, 286, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  // --- 5. ARCHITECTURAL WATER TREATMENT PLANT & BOOSTER STATION (~36.500 m³/ngày đêm) ---
  drawRoundedRect(ctx, 542, 138, 160, 294, 10);
  ctx.fillStyle = '#f4fafd';
  ctx.fill();
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.34)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 9px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CỤM XỬ LÝ & TRẠM BƠM', 622, 158);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 12.5px "Inter Tight", sans-serif';
  ctx.fillText('~36.500 m³/ngày đêm', 622, 174);
  ctx.textAlign = 'left';

  // Two radial clarifier tanks with rotating scrapers
  drawClarifierTank(ctx, 586, 224, 30, t, 0);
  drawClarifierTank(ctx, 658, 224, 30, t, Math.PI * 0.5);

  // Rapid Sand Filter Gallery (4 rectangular filter bays)
  drawRoundedRect(ctx, 558, 272, 128, 54, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  for (let b = 0; b < 4; b++) {
    const bx = 564 + b * 30;
    ctx.fillStyle = '#def3fa';
    ctx.fillRect(bx, 278, 24, 28);
    ctx.strokeStyle = 'rgba(36, 164, 211, 0.4)';
    ctx.lineWidth = 0.9;
    ctx.strokeRect(bx, 278, 24, 28);
  }
  ctx.fillStyle = BP_COLORS.ink2;
  ctx.font = '700 8.5px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BỂ LỌC NHANH & KHỬ TRÙNG', 622, 320);

  // Pressurized Clean-Water Storage Tank & Booster Pump Hall
  drawRoundedRect(ctx, 558, 340, 128, 76, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Animated clean-water pump pressure bar
  const press = 0.65 + 0.2 * Math.sin(t * 2.2);
  ctx.fillStyle = BP_COLORS.tealSoft;
  ctx.fillRect(570, 386, 104, 14);
  ctx.fillStyle = BP_COLORS.teal;
  ctx.fillRect(570, 386, 104 * press, 14);

  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 9px "Inter Tight", sans-serif';
  ctx.fillText('BỂ NƯỚC SẠCH & TRẠM BƠM', 622, 360);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 8.5px Manrope, sans-serif';
  ctx.fillText('Truyền tải áp lực cao', 622, 376);
  ctx.textAlign = 'left';

  // --- 6. THREE PRESSURIZED TRANSMISSION ARTERIES → CENTRAL PHÚ QUỐC ZONES ---
  const zones = [
    {
      y: 78,
      h: 112,
      c: BP_COLORS.teal,
      kind: 'urban',
      kicker: 'TUYẾN CHÍNH 01',
      title: 'Đô thị Dương Đông',
      sub: 'Lõi đô thị trung tâm đảo mật độ cao',
    },
    {
      y: 224,
      h: 112,
      c: BP_COLORS.green,
      kind: 'service',
      kicker: 'TUYẾN CHÍNH 02',
      title: 'Dân sinh & Dịch vụ',
      sub: 'Khu dân cư, sản xuất & thương mại',
    },
    {
      y: 370,
      h: 112,
      c: BP_COLORS.coral,
      kind: 'apec',
      kicker: 'TUYẾN CHÍNH 03',
      title: 'Du lịch & APEC 2027',
      sub: 'Phát triển du lịch biển & sự kiện lớn',
    },
  ];

  zones.forEach((z, idx) => {
    const startX = 686;
    const startY = 376;
    const endX = 736;
    const endY = z.y + z.h / 2;

    // Pressurized main pipe curve
    ctx.strokeStyle = z.c;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(712, endY, endX, endY);
    ctx.stroke();

    // Animated clean-water flow beads along each artery
    for (let k = 0; k < 2; k++) {
      const u = (t * 0.48 + k * 0.5 + idx * 0.17) % 1;
      const pt = sampleQuad(startX, startY, 712, endY, endX, endY, u);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = z.c;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Destination urban/resort plan block
    drawUrbanGridCluster(ctx, 736, z.y, 180, z.h, z.c, z.kind);
    ctx.fillStyle = z.c;
    ctx.font = '700 8.5px "Inter Tight", sans-serif';
    ctx.fillText(z.kicker, 748, z.y + 24);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 12.5px "Inter Tight", sans-serif';
    ctx.fillText(z.title, 748, z.y + 44);
    drawWrappedText(ctx, z.sub, 748, z.y + 62, 106, 14, { font: '500 9.5px Manrope, sans-serif' });
  });

  // Floating clean callout tags on key structures
  drawEntityTag(ctx, 474, 140, 'Đập đầu mối & Tràn xả lũ', BP_COLORS.amber);
  drawEntityTag(ctx, 114, 304, 'Suối lưu vực trung tâm', BP_COLORS.green);

  ctx.restore(); // End outer frame clip

  // Crisp frame border
  drawRoundedRect(ctx, 28, 46, BP_W - 56, H_SPATIAL - 84, 14);
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.34)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  drawBlueprintHeader(
    ctx,
    'BÌNH ĐỒ THỦY VĂN & HỆ THỐNG ĐẦU MỐI HỒ NƯỚC DƯƠNG ĐÔNG 2 (~4,7 TRIỆU M³)',
    'CÔNG SUẤT ~36.500 M³/NGÀY ĐÊM · ĐẦU TƯ ĐIỀU CHỈNH ~3.537 TỶ · TRƯỚC 30/6/2027'
  );

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  // Footer matching H_SPATIAL = 560
  ctx.save();
  ctx.fillStyle = BP_COLORS.ink2;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('SƠ ĐỒ KHÔNG GIAN · HỒ NƯỚC DƯƠNG ĐÔNG 2 (TRUNG TÂM ĐẢO PHÚ QUỐC)', 36, H_SPATIAL - 16);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 10.5px Manrope, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Dự kiến hoàn thành trước ngày 30/6/2027', BP_W - 64, H_SPATIAL - 16);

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
   MODE 2: OPERATIONAL HYDROLOGICAL CYCLE & DUAL-RESERVOIR SYNERGY (960 × 540)
   ============================================================================ */

function drawDuongDong2Operational(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx, BP_W, BP_H);
  drawBlueprintHeader(
    ctx,
    'VẬN HÀNH THỦY LỢI DƯƠNG ĐÔNG 2 & HỢP LỰC HỆ THỐNG CẤP NƯỚC KÉP TOÀN ĐẢO',
    'HỒ CỬA CẠN + HỒ DƯƠNG ĐÔNG 2 = 12,2 TRIỆU M³ · 86.000 M³/NGÀY ĐÊM'
  );

  // --- TOP STRIP: 4-STAGE CLOSED-LOOP WATER OPERATION (HỒ DƯƠNG ĐÔNG 2) ---
  const stepXs = [44, 266, 488, 710];
  const steps = [
    { n: '01 · TÍCH TRỮ', t: '~4,7 triệu m³ nước mặt', d: 'Thu nước mặt lưu vực trung tâm đảo, dự trữ chủ động cho mùa khô.', c: BP_COLORS.blue },
    { n: '02 · ĐIỀU TIẾT', t: 'Đập đầu mối & Cửa thu', d: 'Kiểm soát mực nước an toàn, cấp nước thô liên tục sang nhà máy xử lý.', c: BP_COLORS.amber },
    { n: '03 · XỬ LÝ', t: '~36.500 m³/ngày đêm', d: 'Lắng ly tâm, lọc nhanh & khử trùng bảo đảm chất lượng nước sạch.', c: BP_COLORS.teal },
    { n: '04 · PHÂN PHỐI', t: 'Đô thị & Du lịch đảo', d: 'Cấp nước ổn định cho trung tâm Dương Đông, dân sinh & APEC 2027.', c: BP_COLORS.green },
  ];

  // Backbone flow line behind cards
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.24)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(140, 128);
  ctx.lineTo(820, 128);
  ctx.stroke();

  const activeStage = Math.floor(t * 0.78) % 4;
  steps.forEach((st, i) => {
    const sx = stepXs[i];
    const isAct = activeStage === i;
    drawEditorialCard(ctx, sx, 64, 206, 132, {
      accent: st.c,
      fill: isAct ? '#ffffff' : '#ffffff',
      border: isAct ? st.c : 'rgba(17, 17, 17, 0.14)',
    });
    ctx.fillStyle = st.c;
    ctx.font = '700 9px "Inter Tight", sans-serif';
    ctx.fillText(st.n, sx + 14, 86);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 13px "Inter Tight", sans-serif';
    ctx.fillText(st.t, sx + 14, 108);
    drawWrappedText(ctx, st.d, sx + 14, 128, 178, 15, { font: '500 10px Manrope, sans-serif' });

    if (i < 3) {
      const cx1 = sx + 206;
      const cx2 = stepXs[i + 1];
      const dotX = cx1 + ((t * 24 + i * 5) % Math.max(4, cx2 - cx1));
      ctx.beginPath();
      ctx.arc(dotX, 128, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = st.c;
      ctx.fill();
    }
  });

  // --- BOTTOM LEFT: PHÚ QUỐC ISLAND NORTH-TO-SOUTH WATER BACKBONE SCHEMATIC ---
  drawEditorialCard(ctx, 44, 224, 336, 282, { accent: BP_COLORS.blue, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('MẠNG LƯỚI DỰ TRỮ NƯỚC KÉP TRÊN ĐẢO', 62, 248);

  // Stylized clean triangular-teardrop Phú Quốc island silhouette
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(148, 266);
  ctx.bezierCurveTo(186, 264, 212, 292, 206, 334);
  ctx.bezierCurveTo(198, 384, 178, 434, 162, 486);
  ctx.bezierCurveTo(150, 484, 136, 444, 122, 392);
  ctx.bezierCurveTo(106, 334, 108, 268, 148, 266);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#98C44C';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Animated pressurized spine running from Hồ Cửa Cạn (North) -> Hồ Dương Đông 2 (Center) -> South APEC
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(154, 304);
  ctx.lineTo(164, 366);
  ctx.lineTo(158, 464);
  ctx.stroke();

  for (let k = 0; k < 4; k++) {
    const u = (t * 0.35 + k * 0.25) % 1;
    const py = 304 + u * 160;
    const px = py < 366 ? 154 + ((py - 304) / 62) * 10 : 164 - ((py - 366) / 98) * 6;
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = BP_COLORS.blue;
    ctx.fill();
  }

  // Node 1: Hồ Cửa Cạn (North)
  ctx.beginPath();
  ctx.arc(154, 304, 10, 0, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.blue;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Node 2: Hồ Dương Đông 2 (Center — pulsed highlight)
  const pulse = 11 + ((t * 14) % 9);
  ctx.beginPath();
  ctx.arc(164, 366, pulse, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(164, 366, 11, 0, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.teal;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Node 3: South Island & APEC Hub
  ctx.beginPath();
  ctx.arc(158, 464, 7, 0, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.coral;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Crisp right-side labels inside the island map panel
  const mapNotes = [
    { y: 298, c: BP_COLORS.blue, t: 'Hồ Cửa Cạn (Bắc đảo)', s: '7,5 triệu m³ · 49.500 m³/ngày' },
    { y: 360, c: BP_COLORS.teal, t: 'Hồ Dương Đông 2 (Giữa)', s: '4,7 triệu m³ · 36.500 m³/ngày' },
    { y: 454, c: BP_COLORS.coral, t: 'Nam đảo & APEC 2027', s: 'Hòa lưới nước ngọt liên vùng' },
  ];
  mapNotes.forEach((mn) => {
    ctx.fillStyle = mn.c;
    ctx.font = '700 11px "Inter Tight", sans-serif';
    ctx.fillText(mn.t, 214, mn.y);
    ctx.fillStyle = BP_COLORS.muted;
    ctx.font = '600 9.5px Manrope, sans-serif';
    ctx.fillText(mn.s, 214, mn.y + 15);
  });

  // --- BOTTOM RIGHT: PROPORTIONAL CAPACITY DATA JOURNALISM BARS (12,2M m³ · 86.000 m³/ngày) ---
  drawEditorialCard(ctx, 404, 224, 512, 282, { accent: BP_COLORS.green, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.green;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('TỔNG HỢP NĂNG LỰC AN NINH NƯỚC NGỌT TOÀN ĐẢO (CỬA CẠN + DƯƠNG ĐÔNG 2)', 424, 248);

  const bx = 424;
  const bw = 472;

  // Chart 1: Storage Volume (7.5 + 4.7 = 12.2 million m³)
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 12.5px "Inter Tight", sans-serif';
  ctx.fillText('Tổng dung tích thiết kế hai hồ chứa', bx, 278);
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 16px "Inter Tight", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('12,2 triệu m³', bx + bw, 278);
  ctx.textAlign = 'left';

  const volRatioCC = 7.5 / 12.2;
  const volBarY = 288;
  drawRoundedRect(ctx, bx, volBarY, bw, 28, 6);
  ctx.fillStyle = BP_COLORS.teal;
  ctx.fill();
  drawRoundedRect(ctx, bx, volBarY, bw * volRatioCC, 28, 6);
  ctx.fillStyle = BP_COLORS.blue;
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('Cửa Cạn: 7,5 triệu m³', bx + 12, volBarY + 18);
  ctx.fillText('Dương Đông 2: 4,7 triệu m³', bx + bw * volRatioCC + 12, volBarY + 18);

  // Chart 2: Daily Supply Capacity (49.500 + 36.500 = 86.000 m³/day)
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 12.5px "Inter Tight", sans-serif';
  ctx.fillText('Tổng công suất cấp nước sạch hàng ngày', bx, 354);
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 16px "Inter Tight", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('86.000 m³/ngày đêm', bx + bw, 354);
  ctx.textAlign = 'left';

  const capRatioCC = 49500 / 86000;
  const capBarY = 364;
  drawRoundedRect(ctx, bx, capBarY, bw, 28, 6);
  ctx.fillStyle = BP_COLORS.teal;
  ctx.fill();
  drawRoundedRect(ctx, bx, capBarY, bw * capRatioCC, 28, 6);
  ctx.fillStyle = BP_COLORS.blue;
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('Cửa Cạn: 49.500 m³/ngày', bx + 12, capBarY + 18);
  ctx.fillText('Dương Đông 2: 36.500 m³/ngày', bx + bw * capRatioCC + 12, capBarY + 18);

  // Dimension milestone line & verified completion date
  drawDimensionLine(ctx, bx, bx + bw, 418, 'MỤC TIÊU HOÀN THÀNH ĐỒNG BỘ: TRƯỚC NGÀY 30/6/2027', BP_COLORS.green);

  drawWrappedText(
    ctx,
    'Tổng mức đầu tư điều chỉnh Hồ Dương Đông 2 khoảng 3.537 tỷ đồng (cùng Hồ Cửa Cạn ~1.316 tỷ đồng) bảo đảm tự chủ nguồn nước ngọt cho APEC 2027 và định hướng phát triển du lịch quốc tế bền vững.',
    bx,
    444,
    bw,
    16,
    { font: '500 10.5px Manrope, sans-serif' }
  );

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'MÔ HÌNH HOẠT ĐỘNG · HỒ NƯỚC DƯƠNG ĐÔNG 2',
    'Hợp lực 2 hồ chứa chiến lược: 12,2 triệu m³ dung tích · 86.000 m³/ngày đêm'
  );
}

/* ============================================================================
   PUBLIC EXPORT
   ============================================================================ */

export function renderDuongDong2BlueprintModel(mode) {
  const isSpatial = mode === 'spatial';
  return {
    title: isSpatial
      ? 'Mô hình không gian — Bình đồ thủy văn & cụm đầu mối Hồ Dương Đông 2'
      : 'Mô hình hoạt động — Vận hành thủy lợi & hệ thống cấp nước kép toàn đảo',
    subtitle: isSpatial
      ? 'Mặt bằng địa hình lưu vực trung tâm đảo gồm lòng hồ ~4,7 triệu m³, đập bê tông – tràn điều tiết, cụm bể lắng lọc (~36.500 m³/ngày) và 3 tuyến cấp nước đô thị.'
      : 'Chu trình tích trữ – xử lý khép kín của Hồ Dương Đông 2 hợp lực cùng Hồ Cửa Cạn tạo tổng dung tích 12,2 triệu m³ và 86.000 m³/ngày đêm trước 30/6/2027.',
    caption: isSpatial
      ? 'Nhấn từng khu vực (lưu vực, lòng hồ, đập đầu mối, cụm xử lý hoặc mạng cấp nước) để xem thông số thiết kế.'
      : 'Tổng mức đầu tư điều chỉnh Hồ Dương Đông 2 khoảng 3.537 tỷ đồng; dữ liệu trích trực tiếp từ hồ sơ dự án.',
    svg: '',
    mount(hostEl, { paused = false } = {}) {
      return mountInteractiveBlueprintCanvas({
        hostEl,
        width: BP_W,
        height: isSpatial ? H_SPATIAL : BP_H,
        ariaLabel: isSpatial
          ? 'Bản vẽ bình đồ thủy văn Hồ nước Dương Đông 2'
          : 'Sơ đồ vận hành hệ thống cấp nước kép Hồ Dương Đông 2 và Hồ Cửa Cạn',
        allLabel: isSpatial ? 'Toàn lưu vực & đầu mối' : 'Toàn hệ thống kép',
        defaultNote: isSpatial
          ? 'Chọn lưu vực thượng nguồn, lòng hồ 4,7 triệu m³, đập đầu mối, cụm xử lý hoặc 3 tuyến cấp nước để xem chi tiết.'
          : 'Chọn chu trình Dương Đông 2, mạng lưới hai hồ toàn đảo hoặc biểu đồ hợp lực 12,2 triệu m³ để đối chiếu số liệu.',
        zones: isSpatial ? DD2_SPATIAL_ZONES : DD2_OPS_ZONES,
        initialPaused: paused,
        drawFrame: isSpatial ? drawDuongDong2Spatial : drawDuongDong2Operational,
      });
    },
  };
}
