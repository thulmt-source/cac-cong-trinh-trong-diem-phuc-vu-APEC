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

/* ==========================================================================
   PROJECT 02 — TUYẾN TÀU ĐIỆN ĐÔ THỊ (LRT)
   ========================================================================== */

const LRT_SPATIAL_ZONES = [
  {
    id: 'elevated',
    label: 'Đoạn trên cao (~1,3 km)',
    badge: 'Cầu cạn trụ T',
    color: BP_COLORS.teal,
    rect: [44, 96, 178, 224],
    desc: 'Khởi đầu từ khu vực Cảng HKQT Phú Quốc trên kết cấu cầu cạn dài khoảng 1,3 km, vượt giao cắt mặt bằng trước khi hạ cao độ xuống hành lang mặt đất.',
  },
  {
    id: 'surface',
    label: 'Đoạn mặt đất (~14,3 km)',
    badge: 'Song song ĐT.975',
    color: BP_COLORS.green,
    rect: [230, 148, 466, 172],
    desc: 'Đoạn dài nhất (~14,3 km) chạy trên quỹ đất dành riêng song song trục ĐT.975, bố trí các nhà ga mặt đất kết nối khu đô thị và tổ hợp dịch vụ.',
  },
  {
    id: 'tunnel',
    label: 'Đoạn đi ngầm (~2 km)',
    badge: 'Hầm ngầm APEC',
    color: BP_COLORS.blue,
    rect: [704, 152, 214, 216],
    desc: 'Đi ngầm khoảng 2 km khi tiến vào khu vực trung tâm tổ chức sự kiện, kết thúc tại nhà ga ngầm cạnh Trung tâm Hội nghị & Triển lãm APEC để bảo toàn cảnh quan.',
  },
  {
    id: 'stations',
    label: 'Hệ thống 6 nhà ga',
    badge: '5 mặt đất · 1 ngầm',
    color: BP_COLORS.amber,
    rect: [44, 378, 872, 114],
    desc: 'Toàn tuyến dài gần 18 km gồm 6 nhà ga (5 ga mặt đất và 1 ga ngầm), do Sun Group đầu tư theo hình thức BOT với tổng mức đầu tư gần 9.000 tỷ đồng.',
  },
];

const LRT_OPS_ZONES = [
  {
    id: 'airport_hub',
    label: 'Ga đầu tuyến Sân bay',
    badge: 'Cảng HKQT Phú Quốc',
    color: BP_COLORS.teal,
    rect: [36, 84, 172, 242],
    desc: 'Đón hành khách, đại biểu và khách quốc tế ngay từ Cảng HKQT Phú Quốc, chuyển tiếp trực tiếp lên hệ thống vận tải công cộng khối lượng lớn.',
  },
  {
    id: 'corridor_flow',
    label: 'Vận hành 2 chiều ~18 km',
    badge: '5 ga mặt đất',
    color: BP_COLORS.green,
    rect: [222, 84, 514, 242],
    desc: 'Đoàn tàu chạy trên hành lang riêng tách biệt giao thông đường bộ, duy trì giãn cách ổn định giữa 2 chiều đi và về qua hệ thống 5 ga mặt đất.',
  },
  {
    id: 'apec_hub',
    label: 'Ga ngầm TT Hội nghị APEC',
    badge: 'Ga cuối đi ngầm',
    color: BP_COLORS.blue,
    rect: [750, 84, 174, 242],
    desc: 'Đưa trực tiếp hành khách và đại biểu tới khu vực Trung tâm Hội nghị & Triển lãm APEC mà không gây xung đột giao thông mặt đất tại khu lễ tân.',
  },
  {
    id: 'capacity',
    label: 'Công suất > 4.500 khách/giờ',
    badge: 'BOT · gần 9.000 tỷ',
    color: BP_COLORS.amber,
    rect: [36, 354, 888, 134],
    desc: 'Năng lực vận chuyển trên 4.500 khách/giờ giúp giảm áp lực cho đường bộ, thiết lập mô hình giao thông công cộng hiện đại đầu tiên tại Việt Nam trên tuyến đảo.',
  },
];

// Longitudinal profile polyline (x, y) across Elevated -> Ramp -> Surface -> Portal -> Tunnel
const LRT_TRACK_PTS = [
  [76, 172],
  [210, 172],
  [272, 242],
  [688, 242],
  [744, 316],
  [884, 316],
];
const LRT_POLY = buildPolyline(LRT_TRACK_PTS);

// Normalized progress positions of the 6 stations along LRT_POLY
const LRT_STATIONS = [
  { id: 'G1', label: 'Ga 1 · Sân bay', type: 'surface', u: 0.045, x: 112, y: 172 },
  { id: 'G2', label: 'Ga 2', type: 'surface', u: 0.30, x: 312, y: 242 },
  { id: 'G3', label: 'Ga 3', type: 'surface', u: 0.43, x: 422, y: 242 },
  { id: 'G4', label: 'Ga 4', type: 'surface', u: 0.56, x: 532, y: 242 },
  { id: 'G5', label: 'Ga 5', type: 'surface', u: 0.69, x: 642, y: 242 },
  { id: 'G6', label: 'Ga 6 · Ngầm APEC', type: 'underground', u: 0.945, x: 842, y: 316 },
];

/**
 * Compute smooth train progress with realistic brief dwell pauses at each station.
 */
function computeLrtProgress(simTime, offset, cycleSec = 24) {
  const phase = ((simTime / cycleSec) + offset) % 1;
  // Subtle ease near stations so train slows down gently at stops
  let u = phase;
  let dwellingStation = null;
  for (const st of LRT_STATIONS) {
    const dist = Math.abs(phase - st.u);
    if (dist < 0.022) {
      dwellingStation = st;
      u = st.u + (phase - st.u) * 0.25;
      break;
    }
  }
  return { u, dwellingStation };
}

function drawArticulatedTrain(ctx, poly, u, color = BP_COLORS.teal, flip = false) {
  const carOffsets = [-0.022, 0, 0.022];
  for (let i = 0; i < carOffsets.length; i++) {
    const cu = Math.max(0.005, Math.min(0.995, u + (flip ? -carOffsets[i] : carOffsets[i])));
    const pose = poly.sample(cu);
    ctx.save();
    ctx.translate(pose.x, pose.y - 7);
    ctx.rotate(pose.angle);

    drawRoundedRect(ctx, -12, -5.5, 24, 10, 3);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Crisp side windows
    ctx.fillStyle = 'rgba(228, 244, 250, 0.9)';
    ctx.fillRect(-8, -3, 5, 4);
    ctx.fillRect(-1.5, -3, 5, 4);
    ctx.fillRect(5, -3, 4, 4);

    // Lead car headlight
    if (i === 2) {
      ctx.fillStyle = BP_COLORS.amberLight;
      ctx.beginPath();
      ctx.arc(11.5, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawLrtSpatial(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MẶT CẮT DỌC TUYẾN TÀU ĐIỆN ĐÔ THỊ LRT · TỔNG CHIỀU DÀI ~18 KM',
    '3 CAO ĐỘ: TRÊN CAO 1,3 KM · MẶT ĐẤT 14,3 KM · ĐI NGẦM 2 KM'
  );

  // Dimension callouts at top
  drawDimensionLine(ctx, 52, 214, 72, 'TRÊN CAO ~1,3 KM', BP_COLORS.teal);
  drawDimensionLine(ctx, 224, 694, 72, 'MẶT ĐẤT ~14,3 KM (SONG SONG ĐT.975)', BP_COLORS.green);
  drawDimensionLine(ctx, 704, 912, 72, 'ĐI NGẦM ~2 KM', BP_COLORS.blue);

  // Ground line & geological earth strata
  const groundY = 250;
  ctx.fillStyle = BP_COLORS.turf;
  ctx.fillRect(40, groundY, 880, 114);

  // Soil hatching under tunnel section
  ctx.save();
  ctx.beginPath();
  ctx.rect(40, groundY, 880, 114);
  ctx.clip();
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 20; x < 980; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.lineTo(x - 42, groundY + 114);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp ground datum line
  ctx.strokeStyle = '#98C44C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, groundY);
  ctx.lineTo(920, groundY);
  ctx.stroke();

  // Ground elevation marker
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 9.5px Manrope, sans-serif';
  ctx.fillText('Mặt đất tự nhiên ±0.00 m', 48, groundY + 16);

  // Elevated viaduct T-piers (Section 1)
  ctx.fillStyle = '#b8e1f1';
  ctx.strokeStyle = '#24A4D3';
  ctx.lineWidth = 1.2;
  for (let px = 88; px <= 204; px += 38) {
    ctx.fillRect(px - 4, 178, 8, groundY - 178);
    ctx.strokeRect(px - 4, 178, 8, groundY - 178);
    // T-cap
    ctx.fillRect(px - 11, 174, 22, 6);
    ctx.strokeRect(px - 11, 174, 22, 6);
  }
  // Viaduct girder beam
  ctx.fillStyle = '#d5eef7';
  ctx.fillRect(68, 170, 146, 8);
  ctx.strokeRect(68, 170, 146, 8);

  // Surface architectural silhouettes (Airport on left, APEC Center above tunnel on right)
  drawRoundedRect(ctx, 56, 110, 96, 36, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CẢNG HKQT', 104, 126);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 9px Manrope, sans-serif';
  ctx.fillText('PHÚ QUỐC', 104, 139);

  // APEC Center silhouette above underground station
  drawRoundedRect(ctx, 764, 186, 142, 64, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Truss lines
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.2)';
  ctx.beginPath();
  for (let gx = 778; gx < 900; gx += 16) {
    ctx.moveTo(gx, 188);
    ctx.lineTo(gx, 248);
  }
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('TT HỘI NGHỊ & TRIỂN LÃM', 835, 212);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 11px "Inter Tight", sans-serif';
  ctx.fillText('APEC 2027', 835, 228);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 9px Manrope, sans-serif';
  ctx.fillText('Kết nối trực tiếp ga ngầm', 835, 241);
  ctx.textAlign = 'left';

  // Underground tunnel casing & portal
  ctx.save();
  ctx.strokeStyle = '#24A4D3';
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(702, 260);
  ctx.lineTo(744, 316);
  ctx.lineTo(892, 316);
  ctx.stroke();

  ctx.strokeStyle = '#edf7fc';
  ctx.lineWidth = 19;
  ctx.stroke();
  ctx.restore();

  // Tunnel depth callout
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('HẦM NGẦM KÍN ~2 KM', 752, 344);

  // Main continuous steel rail track
  ctx.strokeStyle = BP_COLORS.asphalt;
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  LRT_TRACK_PTS.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  // Dashed catenary / center rail accent
  ctx.strokeStyle = BP_COLORS.tealBright;
  ctx.lineWidth = 1.4;
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Train simulation (2 active articulated trains on different phases)
  const tr1 = computeLrtProgress(t, 0.08, 22);
  const tr2 = computeLrtProgress(t, 0.58, 22);

  // Draw the 6 stations
  LRT_STATIONS.forEach((st) => {
    const isDwelling =
      (tr1.dwellingStation && tr1.dwellingStation.id === st.id) ||
      (tr2.dwellingStation && tr2.dwellingStation.id === st.id);

    // Station canopy
    const isUnder = st.type === 'underground';
    const col = isUnder ? BP_COLORS.blue : BP_COLORS.teal;

    if (isDwelling) {
      const pulse = 8 + ((t * 18) % 10);
      ctx.beginPath();
      ctx.arc(st.x, st.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = isUnder ? 'rgba(36,164,211,0.45)' : 'rgba(36,164,211,0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Platform box
    drawRoundedRect(ctx, st.x - 16, st.y - 21, 32, 11, 3);
    ctx.fillStyle = isDwelling ? col : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = isDwelling ? '#ffffff' : col;
    ctx.font = '700 8.5px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.id, st.x, st.y - 12.5);

    // Station node dot on track
    ctx.beginPath();
    ctx.arc(st.x, st.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Label below/above
    ctx.fillStyle = BP_COLORS.ink2;
    ctx.font = '600 9.5px Manrope, sans-serif';
    ctx.fillText(st.label, st.x, isUnder ? st.y + 23 : st.y + 22);
    ctx.textAlign = 'left';
  });

  // Draw trains on track
  drawArticulatedTrain(ctx, LRT_POLY, tr1.u, BP_COLORS.teal);
  drawArticulatedTrain(ctx, LRT_POLY, tr2.u, BP_COLORS.amber);

  const p1 = LRT_POLY.sample(tr1.u);
  drawEntityTag(
    ctx,
    p1.x,
    p1.y - 34,
    tr1.dwellingStation ? `Đón khách · ${tr1.dwellingStation.id}` : 'LRT-01 · Đang chạy',
    BP_COLORS.teal
  );

  // Bottom 4-card architectural legend & verified metrics strip
  const cards = [
    { k: 'TỔNG CHIỀU DÀI', v: '~18 km', s: '1,3 km cao · 14,3 km đất · 2 km ngầm', c: BP_COLORS.teal },
    { k: 'HỆ THỐNG NHÀ GA', v: '6 nhà ga', s: '5 ga mặt đất + 1 ga ngầm APEC', c: BP_COLORS.amber },
    { k: 'CÔNG SUẤT THIẾT KẾ', v: '> 4.500 khách/giờ', s: 'Vận tải công cộng khối lượng lớn', c: BP_COLORS.green },
    { k: 'ĐẦU TƯ & CHỦ ĐẦU TƯ', v: 'Gần 9.000 tỷ', s: 'Sun Group · Hình thức BOT', c: BP_COLORS.blue },
  ];
  cards.forEach((card, i) => {
    const cx = 44 + i * 222;
    drawEditorialCard(ctx, cx, 386, 208, 96, { accent: card.c });
    ctx.fillStyle = card.c;
    ctx.font = '700 9.5px "Inter Tight", sans-serif';
    ctx.fillText(card.k, cx + 14, 410);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 17px "Inter Tight", sans-serif';
    ctx.fillText(card.v, cx + 14, 437);
    drawWrappedText(ctx, card.s, cx + 14, 456, 180, 14, { font: '500 10px Manrope, sans-serif' });
  });

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'SƠ ĐỒ KHÔNG GIAN · TUYẾN TÀU ĐIỆN ĐÔ THỊ PHÚ QUỐC (LRT)',
    'Kết nối trực tiếp Cảng HKQT Phú Quốc – TT Hội nghị & Triển lãm APEC'
  );
}

function drawLrtOperational(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MÔ HÌNH VẬN HÀNH HAI CHIỀU & GIÃN CÁCH CHẠY TÀU (LRT)',
    'CÔNG SUẤT > 4.500 KHÁCH/GIỜ · ĐẦU TƯ BOT · SUN GROUP'
  );

  // Left Hub: Airport
  drawEditorialCard(ctx, 42, 92, 160, 224, { accent: BP_COLORS.teal });
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('GA ĐẦU TUYẾN', 56, 116);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 15px "Inter Tight", sans-serif';
  ctx.fillText('Cảng HKQT', 56, 138);
  ctx.fillText('Phú Quốc', 56, 156);
  drawWrappedText(
    ctx,
    'Tiếp nhận hành khách quốc tế, đại biểu và du khách từ Nhà ga T2 lên tuyến tàu điện đô thị.',
    56,
    182,
    132,
    15
  );
  // Animated boarding indicator
  const loadA = 0.65 + 0.25 * Math.sin(t * 1.4);
  ctx.fillStyle = BP_COLORS.tealSoft;
  drawRoundedRect(ctx, 56, 274, 132, 24, 5);
  ctx.fill();
  ctx.fillStyle = BP_COLORS.teal;
  drawRoundedRect(ctx, 56, 274, 132 * loadA, 24, 5);
  ctx.fill();
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('Tiếp nhận luồng sân bay', 64, 290);

  // Right Hub: APEC Underground Station
  drawEditorialCard(ctx, 758, 92, 160, 224, { accent: BP_COLORS.blue });
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('GA NGẦM CUỐI TUYẾN', 772, 116);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 15px "Inter Tight", sans-serif';
  ctx.fillText('TT Hội nghị', 772, 138);
  ctx.fillText('APEC 2027', 772, 156);
  drawWrappedText(
    ctx,
    'Ga ngầm bố trí ngay khu trung tâm sự kiện, tách biệt giao thông mặt đất tại khu lễ tân quốc tế.',
    772,
    182,
    132,
    15
  );
  const loadB = 0.6 + 0.3 * Math.cos(t * 1.2);
  ctx.fillStyle = BP_COLORS.blueSoft;
  drawRoundedRect(ctx, 772, 274, 132, 24, 5);
  ctx.fill();
  ctx.fillStyle = BP_COLORS.blue;
  drawRoundedRect(ctx, 772, 274, 132 * loadB, 24, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('Giải tỏa khu sự kiện', 780, 290);

  // Center double-track signaling diagram
  drawEditorialCard(ctx, 228, 92, 504, 224, { accent: BP_COLORS.green, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.green;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('HÀNH LANG ĐƯỜNG SẮT ĐÔI · ĐIỀU ĐỘ TỰ ĐỘNG QUA 6 NHÀ GA', 246, 116);

  const trackTopY = 166;
  const trackBotY = 248;
  const xStart = 250;
  const xEnd = 710;

  // Direction labels
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 9.5px Manrope, sans-serif';
  ctx.fillText('Chiều đi: Cảng HKQT → TT Hội nghị APEC ▸', xStart, trackTopY - 22);
  ctx.fillStyle = BP_COLORS.amber;
  ctx.fillText('◂ Chiều về: TT Hội nghị APEC → Cảng HKQT', xStart, trackBotY + 34);

  // Draw double rails
  [trackTopY, trackBotY].forEach((ty, idx) => {
    ctx.strokeStyle = BP_COLORS.asphalt;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(xStart, ty);
    ctx.lineTo(xEnd, ty);
    ctx.stroke();

    ctx.strokeStyle = idx === 0 ? BP_COLORS.tealBright : BP_COLORS.amberLight;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([7, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
  });

  // 4 intermediate surface station vertical bars
  const midStations = ['Ga 2', 'Ga 3', 'Ga 4', 'Ga 5'];
  const trainTopPositions = [(t * 0.085) % 1, (t * 0.085 + 0.5) % 1];
  const trainBotPositions = [1 - ((t * 0.085 + 0.25) % 1), 1 - ((t * 0.085 + 0.75) % 1)];

  midStations.forEach((label, idx) => {
    const sx = xStart + ((idx + 1) / 5) * (xEnd - xStart);
    ctx.strokeStyle = 'rgba(36, 164, 211, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(sx, trackTopY - 12);
    ctx.lineTo(sx, trackBotY + 12);
    ctx.stroke();
    ctx.setLineDash([]);

    // Check if any train is near this station for live block signal color
    const nearTop = trainTopPositions.some((u) => Math.abs(xStart + u * (xEnd - xStart) - sx) < 38);
    const nearBot = trainBotPositions.some((u) => Math.abs(xStart + u * (xEnd - xStart) - sx) < 38);

    // Block signal LEDs
    ctx.beginPath();
    ctx.arc(sx, trackTopY - 12, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = nearTop ? BP_COLORS.amber : BP_COLORS.green;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(sx, trackBotY + 12, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = nearBot ? BP_COLORS.amber : BP_COLORS.green;
    ctx.fill();

    drawRoundedRect(ctx, sx - 22, (trackTopY + trackBotY) / 2 - 11, 44, 22, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(17, 17, 17, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 9.5px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, sx, (trackTopY + trackBotY) / 2 + 3.5);
    ctx.textAlign = 'left';
  });

  // Animated moving trains on top and bottom tracks
  const topPoly = buildPolyline([
    [xStart, trackTopY],
    [xEnd, trackTopY],
  ]);
  const botPoly = buildPolyline([
    [xStart, trackBotY],
    [xEnd, trackBotY],
  ]);
  trainTopPositions.forEach((u) => drawArticulatedTrain(ctx, topPoly, u, BP_COLORS.teal));
  trainBotPositions.forEach((u) => drawArticulatedTrain(ctx, botPoly, u, BP_COLORS.amber, true));

  // Bottom system impact strip
  drawEditorialCard(ctx, 42, 360, 876, 122, { accent: BP_COLORS.amber });
  ctx.fillStyle = BP_COLORS.amber;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('HIỆU QUẢ KHAI THÁC & VAI TRÒ ĐỐI VỚI APEC 2027', 60, 386);

  const pillars = [
    { t: 'Năng lực > 4.500 khách/giờ', d: 'Giải tỏa lượng lớn đại biểu, phóng viên và du khách trong khung giờ cao điểm sự kiện.' },
    { t: 'Giảm ùn tắc trục ĐT.975', d: 'Chuyển dịch nhu cầu di chuyển từ xe cá nhân sang vận tải công cộng khối lượng lớn.' },
    { t: 'Tiên phong đô thị đảo', d: 'Hệ thống tàu điện đô thị đầu tiên tại Việt Nam phục vụ trực tiếp chuỗi sự kiện APEC 2027.' },
  ];
  pillars.forEach((p, idx) => {
    const px = 60 + idx * 288;
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 13px "Inter Tight", sans-serif';
    ctx.fillText(p.t, px, 414);
    drawWrappedText(ctx, p.d, px, 434, 266, 16, { font: '500 10.5px Manrope, sans-serif' });
  });

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'MÔ HÌNH HOẠT ĐỘNG · TUYẾN TÀU ĐIỆN ĐÔ THỊ (LRT)',
    'Đèn tín hiệu khối tự động chuyển trạng thái theo vị trí đoàn tàu'
  );
}

export function renderLrtBlueprintModel(mode) {
  const isSpatial = mode === 'spatial';
  return {
    title: isSpatial
      ? 'Mô hình không gian — Mặt cắt dọc 3 cao độ tuyến LRT (~18 km)'
      : 'Mô hình hoạt động — Vận hành hai chiều & giãn cách (> 4.500 khách/giờ)',
    subtitle: isSpatial
      ? 'Trực quan hóa chính xác 3 đoạn kết cấu: trên cao ~1,3 km, mặt đất ~14,3 km song song ĐT.975 và hầm ngầm ~2 km tới 6 nhà ga.'
      : 'Mô phỏng điều độ chạy tàu hai chiều liên tục với tín hiệu khối tự động giữa Cảng HKQT Phú Quốc và TT Hội nghị APEC.',
    caption: isSpatial
      ? 'Nhấn từng phân đoạn bên dưới hoặc trực tiếp trên mặt cắt để xem chi tiết thông số kỹ thuật từng đoạn tuyến.'
      : 'Tuyến LRT đầu tư theo hình thức BOT (Sun Group, gần 9.000 tỷ đồng) giảm tải trực tiếp cho hệ thống đường bộ Nam đảo.',
    svg: '',
    mount(hostEl, { paused = false } = {}) {
      return mountInteractiveBlueprintCanvas({
        hostEl,
        ariaLabel: isSpatial ? 'Bản vẽ mặt cắt dọc tuyến tàu điện LRT Phú Quốc' : 'Sơ đồ vận hành hai chiều tuyến LRT Phú Quốc',
        allLabel: isSpatial ? 'Toàn tuyến ~18 km' : 'Toàn bộ vận hành',
        defaultNote: isSpatial
          ? 'Chọn một đoạn tuyến (trên cao, mặt đất, hầm ngầm hoặc 6 nhà ga) để xem chi tiết cấu trúc.'
          : 'Chọn ga đầu tuyến, hành lang đường đôi hoặc ga ngầm APEC để theo dõi nguyên lý khai thác.',
        zones: isSpatial ? LRT_SPATIAL_ZONES : LRT_OPS_ZONES,
        initialPaused: paused,
        drawFrame: isSpatial ? drawLrtSpatial : drawLrtOperational,
      });
    },
  };
}

/* ==========================================================================
   PROJECT 03 — ĐƯỜNG TỈNH ĐT.975
   ========================================================================== */

const DT975_SPATIAL_ZONES = [
  {
    id: 'lanes_south',
    label: '5 làn hướng Nam đảo',
    badge: 'Sân bay → APEC',
    color: BP_COLORS.teal,
    rect: [44, 62, 872, 62],
    desc: 'Năm làn xe cơ giới phân tách dòng chảy tốc độ cao từ Cảng HKQT Phú Quốc tiến về Đại lộ APEC và các tổ hợp dịch vụ Nam đảo.',
  },
  {
    id: 'lrt_reserve',
    label: 'Quỹ đất tuyến LRT',
    badge: 'Dải tích hợp giữa',
    color: BP_COLORS.amber,
    rect: [44, 126, 872, 46],
    desc: 'Hành lang quỹ đất dành riêng cho tuyến tàu điện nhẹ (LRT) được tích hợp đồng bộ song song trục đường, tối ưu đa phương thức giao thông.',
  },
  {
    id: 'lanes_north',
    label: '5 làn hướng Sân bay',
    badge: 'APEC → Sân bay',
    color: BP_COLORS.blue,
    rect: [44, 174, 872, 62],
    desc: 'Năm làn xe chiều ngược lại bảo đảm lưu thông hai chiều thông suốt không giao cắt xung đột trong giờ cao điểm sự kiện APEC 2027.',
  },
  {
    id: 'section_62m',
    label: 'Mặt cắt ngang 62 m',
    badge: '10 làn + LRT + Hè',
    color: BP_COLORS.green,
    rect: [44, 272, 872, 224],
    desc: 'Tổng lộ giới 62 m (Sun Group · ~2.500 tỷ đồng) gồm vỉa hè cây xanh hai bên, 10 làn xe cơ giới đối xứng và quỹ đất tuyến đường sắt đô thị LRT.',
  },
];

const DT975_OPS_ZONES = [
  {
    id: 'origin',
    label: 'Cảng HKQT Phú Quốc',
    badge: 'Điểm khởi hành',
    color: BP_COLORS.teal,
    rect: [36, 94, 174, 240],
    desc: 'Tiếp nhận hành khách và đoàn công tác hạ cánh tại Cảng HKQT Phú Quốc, phân bổ ra hai phương thức: ô tô tốc độ cao và tàu điện LRT.',
  },
  {
    id: 'spine',
    label: 'Trục xương sống ĐT.975',
    badge: '19,26 km / 17,7 km*',
    color: BP_COLORS.amber,
    rect: [228, 94, 304, 240],
    desc: 'Trục huyết mạch Bắc – Nam đảo rộng 62 m, quy mô 10 làn xe kết hợp quỹ đất LRT. (*Tài liệu nguồn ghi hai số liệu chiều dài 19,26 km và 17,7 km).',
  },
  {
    id: 'junction',
    label: 'Nút giao Đại lộ APEC',
    badge: 'Chuyển hướng 68 m',
    color: BP_COLORS.green,
    rect: [550, 94, 174, 240],
    desc: 'Điểm giao kết nối chiến lược chuyển lưu lượng từ trục ĐT.975 trực tiếp vào Đại lộ APEC dài 2,81 km, lộ giới 68 m.',
  },
  {
    id: 'destination',
    label: 'TT Hội nghị & Đô thị Nam đảo',
    badge: 'Điểm đến APEC 2027',
    color: BP_COLORS.blue,
    rect: [742, 94, 182, 240],
    desc: 'Kết nối trực tiếp tới Trung tâm Hội nghị & Triển lãm APEC, Bãi Đất Đỏ và các khu du lịch – nghỉ dưỡng trọng điểm Nam Phú Quốc.',
  },
];

function drawVehicle(ctx, x, y, len, w, color, dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  if (dir < 0) ctx.scale(-1, 1);
  drawRoundedRect(ctx, -len / 2, -w / 2, len, w, 2.5);
  ctx.fillStyle = color;
  ctx.fill();
  // Windshield
  ctx.fillStyle = 'rgba(228, 244, 250, 0.85)';
  ctx.fillRect(len * 0.14, -w * 0.34, len * 0.22, w * 0.68);
  ctx.restore();
}

function drawDt975Spatial(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'BÌNH ĐỒ 10 LÀN XE & MẶT CẮT NGANG KỸ THUẬT LỘ GIỚI 62 M · ĐT.975',
    'QUY MÔ 10 LÀN XE · TÍCH HỢP QUỸ ĐẤT TUYẾN LRT · ~2.500 TỶ ĐỒNG'
  );

  // --- TOP PLATE: TOP-DOWN SYNCHRONIZED 10-LANE PLAN ---
  const planX = 48;
  const planW = 864;
  const topEdge = 64;
  const laneH = 12;

  // Top & bottom green verges
  ctx.fillStyle = BP_COLORS.turf;
  ctx.fillRect(planX, topEdge, planW, 10);
  ctx.fillRect(planX, topEdge + 162, planW, 10);

  // Upper 5 lanes (moving right)
  const upperY = topEdge + 10;
  ctx.fillStyle = BP_COLORS.asphalt;
  ctx.fillRect(planX, upperY, planW, laneH * 5);

  // Central LRT Reserve Corridor
  const lrtY = upperY + laneH * 5;
  ctx.fillStyle = '#eef7df';
  ctx.fillRect(planX, lrtY, planW, 32);
  ctx.strokeStyle = BP_COLORS.amber;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(planX, lrtY, planW, 32);

  // Dual LRT rails inside central reserve
  ctx.strokeStyle = '#666666';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(planX + 6, lrtY + 11);
  ctx.lineTo(planX + planW - 6, lrtY + 11);
  ctx.moveTo(planX + 6, lrtY + 21);
  ctx.lineTo(planX + planW - 6, lrtY + 21);
  ctx.stroke();

  // Lower 5 lanes (moving left)
  const lowerY = lrtY + 32;
  ctx.fillStyle = BP_COLORS.asphalt;
  ctx.fillRect(planX, lowerY, planW, laneH * 5);

  // Lane markings (dashed white)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.lineWidth = 1;
  ctx.setLineDash([12, 12]);
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(planX, upperY + i * laneH);
    ctx.lineTo(planX + planW, upperY + i * laneH);
    ctx.moveTo(planX, lowerY + i * laneH);
    ctx.lineTo(planX + planW, lowerY + i * laneH);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Clip animated traffic inside roadway
  ctx.save();
  ctx.beginPath();
  ctx.rect(planX, upperY, planW, 152);
  ctx.clip();

  // 5-lane Southbound vehicles (moving right)
  const southVehicles = [
    { lane: 0, speed: 62, offset: 0.1, len: 18, color: '#e8f5fa' },
    { lane: 0, speed: 62, offset: 0.62, len: 24, color: BP_COLORS.tealBright },
    { lane: 1, speed: 78, offset: 0.25, len: 16, color: '#ffffff' },
    { lane: 1, speed: 78, offset: 0.78, len: 16, color: '#dff2f9' },
    { lane: 2, speed: 92, offset: 0.05, len: 15, color: '#ffffff' },
    { lane: 2, speed: 92, offset: 0.52, len: 16, color: BP_COLORS.amberLight },
    { lane: 3, speed: 84, offset: 0.36, len: 16, color: '#e8f5fa' },
    { lane: 4, speed: 56, offset: 0.18, len: 26, color: BP_COLORS.tealBright },
    { lane: 4, speed: 56, offset: 0.72, len: 22, color: '#dff2f9' },
  ];
  southVehicles.forEach((v) => {
    const x = planX + ((v.offset * planW + t * v.speed) % (planW + 60)) - 30;
    const y = upperY + (v.lane + 0.5) * laneH;
    drawVehicle(ctx, x, y, v.len, 6.5, v.color, 1);
  });

  // 5-lane Northbound vehicles (moving left)
  const northVehicles = [
    { lane: 0, speed: 58, offset: 0.2, len: 24, color: '#cbe9f5' },
    { lane: 0, speed: 58, offset: 0.75, len: 18, color: '#ffffff' },
    { lane: 1, speed: 82, offset: 0.12, len: 16, color: '#ffffff' },
    { lane: 1, speed: 82, offset: 0.61, len: 16, color: BP_COLORS.amberLight },
    { lane: 2, speed: 90, offset: 0.4, len: 15, color: '#ffffff' },
    { lane: 3, speed: 76, offset: 0.08, len: 16, color: '#e8f5fa' },
    { lane: 3, speed: 76, offset: 0.54, len: 16, color: '#ffffff' },
    { lane: 4, speed: 60, offset: 0.3, len: 26, color: BP_COLORS.tealBright },
  ];
  northVehicles.forEach((v) => {
    const x = planX + planW - (((v.offset * planW + t * v.speed) % (planW + 60)) - 30);
    const y = lowerY + (v.lane + 0.5) * laneH;
    drawVehicle(ctx, x, y, v.len, 6.5, v.color, -1);
  });

  // Central LRT train gliding inside the dedicated corridor
  const lrtX = planX + ((t * 95) % (planW + 140)) - 70;
  drawRoundedRect(ctx, lrtX - 42, lrtY + 5, 84, 12, 4);
  ctx.fillStyle = BP_COLORS.amber;
  ctx.fill();
  ctx.fillStyle = '#fff7d6';
  for (let wx = -32; wx <= 24; wx += 14) {
    ctx.fillRect(lrtX + wx, lrtY + 8, 9, 6);
  }
  ctx.restore();

  // Plan side callout badges
  drawEntityTag(ctx, 134, upperY + 14, '5 làn xe → Hướng APEC', BP_COLORS.teal);
  drawEntityTag(ctx, 480, lrtY + 16, 'Quỹ đất tuyến tàu điện nhẹ (LRT)', BP_COLORS.amber);
  drawEntityTag(ctx, 822, lowerY + 44, '← 5 làn xe Hướng Sân bay', BP_COLORS.blue);

  // --- BOTTOM PLATE: SCALED 62 M ENGINEERING CROSS-SECTION ---
  drawEditorialCard(ctx, 48, 276, 864, 214, { accent: BP_COLORS.green, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.green;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('MẶT CẮT NGANG KỸ THUẬT ĐT.975 · TỔNG LỘ GIỚI 62 M', 66, 299);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 10px Manrope, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Chiều dài nguồn: 19,26 km / 17,7 km* · Sun Group', 894, 299);
  ctx.textAlign = 'left';

  const secX = 78;
  const secW = 804;
  const deckY = 414;

  // Overall 62m dimension line
  drawDimensionLine(ctx, secX, secX + secW, 326, 'TỔNG LỘ GIỚI 62 M', BP_COLORS.ink);

  // Sub-segments proportional to 62m:
  // Sidewalk L (68px) | 5 lanes L (274px) | Central LRT Reserve (120px) | 5 lanes R (274px) | Sidewalk R (68px)
  const segs = [
    { w: 68, label: 'Hè & cây', fill: BP_COLORS.turf, stroke: BP_COLORS.green, type: 'walk' },
    { w: 274, label: '5 làn xe đi', fill: BP_COLORS.asphalt, stroke: BP_COLORS.teal, type: 'road', dir: 'R' },
    { w: 120, label: 'Quỹ đất LRT', fill: '#f5f8ee', stroke: BP_COLORS.amber, type: 'lrt' },
    { w: 274, label: '5 làn xe về', fill: BP_COLORS.asphalt, stroke: BP_COLORS.blue, type: 'road', dir: 'L' },
    { w: 68, label: 'Hè & cây', fill: BP_COLORS.turf, stroke: BP_COLORS.green, type: 'walk' },
  ];

  let curX = secX;
  segs.forEach((s) => {
    // Sub-dimension line
    drawDimensionLine(ctx, curX + 2, curX + s.w - 2, 354, s.label, s.stroke);

    // Roadbed / pavement slab
    ctx.fillStyle = s.fill;
    ctx.fillRect(curX, deckY, s.w, 16);
    ctx.strokeStyle = 'rgba(17,17,17,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(curX, deckY, s.w, 16);

    // Sub-base foundation layer
    ctx.fillStyle = '#ebebea';
    ctx.fillRect(curX, deckY + 16, s.w, 22);
    ctx.strokeRect(curX, deckY + 16, s.w, 22);

    if (s.type === 'walk') {
      // Architectural tree symbol & light pole
      const tx = curX + s.w / 2;
      ctx.strokeStyle = '#42AE85';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx, deckY);
      ctx.lineTo(tx, deckY - 22);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx, deckY - 28, 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(66, 174, 133, 0.18)';
      ctx.fill();
      ctx.strokeStyle = BP_COLORS.green;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (s.type === 'road') {
      // 5 lane dividers + front-view car silhouettes
      const lw = s.w / 5;
      for (let i = 1; i < 5; i++) {
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.moveTo(curX + i * lw, deckY + 2);
        ctx.lineTo(curX + i * lw, deckY + 14);
        ctx.stroke();
      }
      // Subtle front car icons in 3 of 5 lanes
      [0.5, 2.5, 4.5].forEach((laneIdx) => {
        const cx = curX + laneIdx * lw;
        drawRoundedRect(ctx, cx - 10, deckY - 13, 20, 12, 3);
        ctx.fillStyle = s.dir === 'R' ? BP_COLORS.teal : BP_COLORS.blue;
        ctx.fill();
        ctx.fillStyle = '#e6f5fb';
        ctx.fillRect(cx - 7, deckY - 11, 14, 5);
      });
    } else if (s.type === 'lrt') {
      // Front silhouette of twin LRT tracks & train
      const cx = curX + s.w / 2;
      // Overhead catenary mast
      ctx.strokeStyle = BP_COLORS.muted;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, deckY);
      ctx.lineTo(cx, deckY - 38);
      ctx.moveTo(cx - 32, deckY - 34);
      ctx.lineTo(cx + 32, deckY - 34);
      ctx.stroke();

      // Train front box on left track
      drawRoundedRect(ctx, cx - 34, deckY - 24, 24, 22, 4);
      ctx.fillStyle = BP_COLORS.amber;
      ctx.fill();
      ctx.fillStyle = '#fff9e0';
      ctx.fillRect(cx - 30, deckY - 20, 16, 8);

      // Train front box on right track
      drawRoundedRect(ctx, cx + 10, deckY - 24, 24, 22, 4);
      ctx.fillStyle = BP_COLORS.teal;
      ctx.fill();
      ctx.fillStyle = '#e6f5fb';
      ctx.fillRect(cx + 14, deckY - 20, 16, 8);
    }

    curX += s.w;
  });

  // Sub-surface annotation
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 10px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Nền đường kết cấu chịu tải nặng · Hệ thống thoát nước & hạ tầng kỹ thuật đồng bộ toàn tuyến', BP_W / 2, 474);
  ctx.textAlign = 'left';

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'SƠ ĐỒ KHÔNG GIAN · ĐƯỜNG TỈNH ĐT.975',
    '*Tài liệu nguồn ghi nhận 2 mốc chiều dài 19,26 km và 17,7 km cần đối chiếu hồ sơ thi công'
  );
}

function drawDt975Operational(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MÔ HÌNH KẾT NỐI ĐA PHƯƠNG THỨC TRỤC XƯƠNG SỐNG ĐT.975',
    'SÂN BAY – ĐT.975 (10 LÀN + LRT) – ĐẠI LỘ APEC – TT HỘI NGHỊ APEC'
  );

  const nodes = [
    {
      x: 42,
      w: 162,
      kicker: 'ĐIỂM ĐẦU TUYẾN',
      title: 'Cảng HKQT Phú Quốc',
      body: 'Cửa ngõ hàng không quốc tế công suất mở rộng phục vụ APEC 2027.',
      color: BP_COLORS.teal,
    },
    {
      x: 234,
      w: 292,
      kicker: 'TRỤC XƯƠNG SỐNG BẮC – NAM',
      title: 'Đường tỉnh ĐT.975',
      body: 'Lộ giới 62 m, 10 làn xe cơ giới tích hợp quỹ đất tuyến tàu điện LRT chạy song song.',
      color: BP_COLORS.amber,
    },
    {
      x: 556,
      w: 162,
      kicker: 'NÚT GIAO CHIẾN LƯỢC',
      title: 'Đại lộ APEC',
      body: 'Chuyển hướng trực tiếp sang trục lễ tân lộ giới 68 m, dài ~2,81 km.',
      color: BP_COLORS.green,
    },
    {
      x: 748,
      w: 170,
      kicker: 'CỤM ĐÍCH APEC 2027',
      title: 'TT Hội nghị & Đô thị',
      body: 'Trung tâm Hội nghị APEC, KĐT Bãi Đất Đỏ và các tổ hợp dịch vụ Nam đảo.',
      color: BP_COLORS.blue,
    },
  ];

  // Draw two parallel animated flow channels behind cards
  const roadY = 178;
  const railY = 236;

  // Road flow line
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(190, roadY);
  ctx.lineTo(758, roadY);
  ctx.stroke();

  // LRT parallel flow line
  ctx.strokeStyle = BP_COLORS.amber;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(190, railY);
  ctx.lineTo(758, railY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Render node cards
  nodes.forEach((n) => {
    drawEditorialCard(ctx, n.x, 100, n.w, 224, { accent: n.color });
    ctx.fillStyle = n.color;
    ctx.font = '700 9.5px "Inter Tight", sans-serif';
    ctx.fillText(n.kicker, n.x + 14, 124);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 15px "Inter Tight", sans-serif';
    ctx.fillText(n.title, n.x + 14, 148);
    drawWrappedText(ctx, n.body, n.x + 14, 174, n.w - 28, 16, { font: '500 11px Manrope, sans-serif' });
  });

  // Live animated road & rail pulses traveling across corridor inside middle card gaps
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.2 + i * 0.25) % 1;
    const px = 204 + u * 544;
    // Only draw pulse visibly inside bridge spans or overlay neatly
    ctx.beginPath();
    ctx.arc(px, roadY + 92, 5, 0, Math.PI * 2);
    ctx.fillStyle = BP_COLORS.teal;
    ctx.fill();

    const u2 = (t * 0.16 + i * 0.25 + 0.12) % 1;
    const px2 = 204 + u2 * 544;
    ctx.beginPath();
    ctx.arc(px2, railY + 56, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = BP_COLORS.amber;
    ctx.fill();
  }

  // Dedicated continuous dual-stream visualizer bar below cards
  drawEditorialCard(ctx, 42, 348, 876, 138, { accent: BP_COLORS.teal, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('PHÂN BỔ LƯU LƯỢNG SONG SONG TRÊN CÙNG HÀNH LANG 62 M', 60, 372);

  // Stream 1: 10-lane roadway
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 11px Manrope, sans-serif';
  ctx.fillText('Luồng đường bộ (10 làn xe):', 60, 404);
  ctx.strokeStyle = BP_COLORS.tealSoft;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(234, 400);
  ctx.lineTo(892, 400);
  ctx.stroke();

  for (let i = 0; i < 7; i++) {
    const u = (t * 0.14 + i / 7) % 1;
    const vx = 234 + u * 658;
    drawRoundedRect(ctx, vx - 10, 396, 20, 8, 3);
    ctx.fillStyle = BP_COLORS.teal;
    ctx.fill();
  }

  // Stream 2: LRT parallel corridor
  ctx.fillStyle = BP_COLORS.ink;
  ctx.fillText('Hành lang LRT song song:', 60, 438);
  ctx.strokeStyle = BP_COLORS.amberSoft;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(234, 434);
  ctx.lineTo(892, 434);
  ctx.stroke();

  for (let i = 0; i < 3; i++) {
    const u = (t * 0.11 + i / 3) % 1;
    const vx = 234 + u * 658;
    drawRoundedRect(ctx, vx - 20, 430, 40, 8, 3);
    ctx.fillStyle = BP_COLORS.amber;
    ctx.fill();
  }

  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 10px Manrope, sans-serif';
  ctx.fillText('Tổng mức đầu tư ~2.500 tỷ đồng · Chủ đầu tư: Sun Group · Tăng năng lực vận tải liên vùng Bắc – Nam đảo', 60, 468);

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'MÔ HÌNH HOẠT ĐỘNG · ĐƯỜNG TỈNH ĐT.975',
    'Hai phương thức đường bộ 10 làn & tàu điện nhẹ LRT vận hành đồng bộ trên cùng trục'
  );
}

export function renderDt975BlueprintModel(mode) {
  const isSpatial = mode === 'spatial';
  return {
    title: isSpatial
      ? 'Mô hình không gian — Bình đồ 10 làn & mặt cắt 62 m ĐT.975'
      : 'Mô hình hoạt động — Trục giao thông xương sống đa phương thức',
    subtitle: isSpatial
      ? 'Tổ chức không gian 10 làn xe cơ giới đối xứng kết hợp hành lang quỹ đất tuyến LRT chạy song song trong tổng lộ giới 62 m.'
      : 'Phân bổ đồng bộ luồng ô tô tốc độ cao và tuyến LRT kết nối Cảng HKQT Phú Quốc với Đại lộ APEC và Nam đảo.',
    caption: isSpatial
      ? 'Nhấn từng phân khu trên sơ đồ hoặc thanh chọn bên dưới để kiểm tra cấu tạo mặt cắt ngang 62 m.'
      : 'Tài liệu gốc ghi nhận hai mốc chiều dài 19,26 km và 17,7 km*; giữ nguyên chú thích minh bạch để đối chiếu.',
    svg: '',
    mount(hostEl, { paused = false } = {}) {
      return mountInteractiveBlueprintCanvas({
        hostEl,
        ariaLabel: isSpatial ? 'Bản vẽ mặt cắt 62 m đường tỉnh ĐT.975' : 'Sơ đồ kết nối đa phương thức ĐT.975',
        allLabel: isSpatial ? 'Toàn bộ lộ giới 62 m' : 'Toàn bộ hành lang',
        defaultNote: isSpatial
          ? 'Chọn 5 làn đi, quỹ đất LRT, 5 làn về hoặc mặt cắt 62 m để xem thông số chi tiết.'
          : 'Chọn từng nút giao trên trục ĐT.975 để xem luồng kết nối Sân bay – APEC 2027.',
        zones: isSpatial ? DT975_SPATIAL_ZONES : DT975_OPS_ZONES,
        initialPaused: paused,
        drawFrame: isSpatial ? drawDt975Spatial : drawDt975Operational,
      });
    },
  };
}

/* ==========================================================================
   PROJECT 05 — ĐẠI LỘ APEC
   ========================================================================== */

const BLVD_SPATIAL_ZONES = [
  {
    id: 'carriageway',
    label: 'Lòng đường đối xứng',
    badge: 'Đoàn nghi lễ APEC',
    color: BP_COLORS.teal,
    rect: [48, 66, 704, 178],
    desc: 'Tuyến đường dài khoảng 2,81 km thiết kế lòng đường đối xứng quy mô lớn, bảo đảm năng lực di chuyển cho đoàn nguyên thủ, đại biểu và phương tiện phục vụ APEC 2027.',
  },
  {
    id: 'landscape',
    label: 'Trục cây xanh & cảnh quan',
    badge: 'Mặt cắt ~68 m',
    color: BP_COLORS.green,
    rect: [48, 128, 704, 52],
    desc: 'Mặt cắt ngang rộng ~68 m dành không gian rộng rãi cho dải phân cách xanh trung tâm, vỉa hè đi bộ và cảnh quan đô thị đại lộ ven biển Nam đảo.',
  },
  {
    id: 'gateway',
    label: 'Cửa ngõ TT Hội nghị APEC',
    badge: 'Điểm đến nghi lễ',
    color: BP_COLORS.amber,
    rect: [758, 66, 156, 178],
    desc: 'Kết nối thẳng từ trục ĐT.975 vào không gian quảng trường và Trung tâm Hội nghị & Triển lãm APEC, tạo trục tiếp cận nghi lễ trang trọng.',
  },
  {
    id: 'utilities',
    label: 'Hạ tầng kỹ thuật ngầm',
    badge: 'Điện · Nước · Viễn thông',
    color: BP_COLORS.blue,
    rect: [48, 274, 866, 218],
    desc: 'Mặt cắt 68 m tích hợp đồng bộ hào kỹ thuật ngầm (cấp điện, cấp thoát nước, viễn thông) bảo đảm mỹ quan đô thị không dây nổi.',
  },
];

const BLVD_OPS_ZONES = [
  {
    id: 'budget',
    label: 'Ngân sách nhà nước ~1.817 tỷ',
    badge: 'Ban QLDA An Giang',
    color: BP_COLORS.teal,
    rect: [42, 86, 276, 178],
    desc: 'Dự án đầu tư công trọng điểm với tổng mức đầu tư khoảng 1.817 tỷ đồng, do Ban QLDA ĐTXD – Giao thông tỉnh An Giang làm chủ đầu tư.',
  },
  {
    id: 'progress',
    label: 'Tiến độ 59,5% (05/12/2026)',
    badge: 'Giai đoạn 2025–2027',
    color: BP_COLORS.amber,
    rect: [342, 86, 276, 178],
    desc: 'Thời gian thực hiện 2025–2027; tính đến mốc cập nhật 05/12/2026 dự án đã đạt tiến độ 59,5% khối lượng triển khai.',
  },
  {
    id: 'ceremonial',
    label: 'Trục nghi lễ & Đô thị Nam đảo',
    badge: 'APEC 2027 & Hậu APEC',
    color: BP_COLORS.green,
    rect: [642, 86, 276, 178],
    desc: 'Vừa là tuyến dẫn trực tiếp từ ĐT.975 vào TT Hội nghị APEC, vừa định hình trục phát triển đô thị – dịch vụ bền vững cho Nam Phú Quốc sau sự kiện.',
  },
  {
    id: 'timeline',
    label: 'Lộ trình bàn giao 2025–2027',
    badge: 'Kiểm soát mốc tiến độ',
    color: BP_COLORS.blue,
    rect: [42, 294, 876, 192],
    desc: 'Chuỗi hoàn thiện đồng bộ nền đường, hạ tầng kỹ thuật ngầm, chiếu sáng, cây xanh và kết nối trực tiếp hai đầu tuyến ĐT.975 – TT Hội nghị APEC.',
  },
];

function drawApecBlvdSpatial(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'BÌNH ĐỒ ĐẠI LỘ NGHI LỄ & MẶT CẮT NGANG ~68 M · ĐẠI LỘ APEC',
    'CHIỀU DÀI ~2,81 KM · NỐI ĐT.975 → TT HỘI NGHỊ APEC'
  );

  // --- TOP PLATE: CEREMONIAL BOULEVARD PLAN ---
  const bx = 52;
  const bw = 702;
  const by = 72;

  // Wide green walkways top & bottom
  ctx.fillStyle = BP_COLORS.turf;
  ctx.fillRect(bx, by, bw, 22);
  ctx.fillRect(bx, by + 144, bw, 22);

  // Upper & lower symmetrical carriageways
  ctx.fillStyle = BP_COLORS.asphalt;
  ctx.fillRect(bx, by + 22, bw, 44);
  ctx.fillRect(bx, by + 100, bw, 44);

  // Wide landscaped central ceremonial median
  ctx.fillStyle = '#eef7df';
  ctx.fillRect(bx, by + 66, bw, 34);
  ctx.strokeStyle = BP_COLORS.green;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(bx, by + 66, bw, 34);

  // Geometric landscaped trees along central median and outer promenades
  for (let tx = bx + 26; tx < bx + bw - 14; tx += 46) {
    // Central median trees
    ctx.beginPath();
    ctx.arc(tx, by + 83, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(66, 174, 133, 0.25)';
    ctx.fill();
    ctx.strokeStyle = BP_COLORS.green;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Outer sidewalk trees
    [by + 11, by + 155].forEach((ty) => {
      ctx.beginPath();
      ctx.arc(tx + 14, ty, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(66, 174, 133, 0.2)';
      ctx.fill();
      ctx.strokeStyle = BP_COLORS.green;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    });
  }

  // Lane markings
  ctx.strokeStyle = 'rgba(255,255,255,0.38)';
  ctx.lineWidth = 1;
  ctx.setLineDash([10, 10]);
  [by + 36, by + 51, by + 115, by + 130].forEach((ly) => {
    ctx.beginPath();
    ctx.moveTo(bx, ly);
    ctx.lineTo(bx + bw, ly);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Animated APEC diplomatic convoy gliding smoothly on upper carriageway toward APEC Plaza
  ctx.save();
  ctx.beginPath();
  ctx.rect(bx, by + 22, bw, 122);
  ctx.clip();
  const convoyLeadX = bx + ((t * 78) % (bw + 240)) - 40;
  // Escort car + 3 VIP vehicles
  drawVehicle(ctx, convoyLeadX, by + 44, 18, 7.5, BP_COLORS.amberLight, 1);
  drawVehicle(ctx, convoyLeadX - 30, by + 44, 22, 8, '#ffffff', 1);
  drawVehicle(ctx, convoyLeadX - 62, by + 44, 22, 8, '#ffffff', 1);
  drawVehicle(ctx, convoyLeadX - 94, by + 44, 18, 7.5, BP_COLORS.tealBright, 1);

  // Return traffic on lower carriageway
  for (let i = 0; i < 4; i++) {
    const rx = bx + bw - (((t * 64 + i * 190) % (bw + 80)) - 40);
    drawVehicle(ctx, rx, by + 122, 18, 7, '#dff2f9', -1);
  }
  ctx.restore();

  // Left connector tag (ĐT.975)
  drawEntityTag(ctx, 104, by + 83, 'Kết nối ĐT.975', BP_COLORS.teal);

  // Right Gateway Plaza: TT Hội nghị APEC
  drawEditorialCard(ctx, 764, by, 144, 166, { accent: BP_COLORS.amber, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.amber;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ĐIỂM ĐẾN NGHI LỄ', 836, by + 26);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 13.5px "Inter Tight", sans-serif';
  ctx.fillText('TT HỘI NGHỊ', 836, by + 50);
  ctx.fillText('& TRIỂN LÃM', 836, by + 68);
  ctx.fillText('APEC 2027', 836, by + 86);
  // Concentric plaza roundabout graphic
  ctx.beginPath();
  ctx.arc(836, by + 126, 22, 0, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.amberSoft;
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.amber;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(836, by + 126, 10, 0, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.amber;
  ctx.fill();
  ctx.textAlign = 'left';

  // --- BOTTOM PLATE: 68 M CROSS-SECTION + UNDERGROUND UTILITY TRENCH ---
  drawEditorialCard(ctx, 52, 276, 856, 212, { accent: BP_COLORS.blue, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('MẶT CẮT NGANG ~68 M & HỆ THỐNG HẠ TẦNG KỸ THUẬT NGẦM ĐỒNG BỘ', 70, 299);

  const sx = 86;
  const sw = 788;
  const sy = 398;
  drawDimensionLine(ctx, sx, sx + sw, 326, 'MẶT CẮT NGANG ~68 M (CHIỀU DÀI ~2,81 KM)', BP_COLORS.ink);

  // Segments: Walk L (98) | Road L (226) | Central Green Median (140) | Road R (226) | Walk R (98)
  const parts = [
    { w: 98, label: 'Hè & cây xanh', fill: BP_COLORS.turf, color: BP_COLORS.green, kind: 'walk' },
    { w: 226, label: 'Lòng đường đi', fill: BP_COLORS.asphalt, color: BP_COLORS.teal, kind: 'road' },
    { w: 140, label: 'Cảnh quan giữa', fill: '#eef7df', color: BP_COLORS.green, kind: 'median' },
    { w: 226, label: 'Lòng đường về', fill: BP_COLORS.asphalt, color: BP_COLORS.teal, kind: 'road' },
    { w: 98, label: 'Hè & cây xanh', fill: BP_COLORS.turf, color: BP_COLORS.green, kind: 'walk' },
  ];

  let cx = sx;
  parts.forEach((p) => {
    drawDimensionLine(ctx, cx + 2, cx + p.w - 2, 352, p.label, p.color);
    ctx.fillStyle = p.fill;
    ctx.fillRect(cx, sy, p.w, 16);
    ctx.strokeStyle = 'rgba(17,17,17,0.2)';
    ctx.strokeRect(cx, sy, p.w, 16);

    if (p.kind === 'walk' || p.kind === 'median') {
      const mx = cx + p.w / 2;
      ctx.strokeStyle = '#42AE85';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx, sy);
      ctx.lineTo(mx, sy - 20);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(mx, sy - 26, p.kind === 'median' ? 14 : 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(66, 174, 133, 0.2)';
      ctx.fill();
      ctx.strokeStyle = BP_COLORS.green;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    cx += p.w;
  });

  // Underground earth strata + 3 visible utility conduits with animated pulses
  ctx.fillStyle = '#f3f3f1';
  ctx.fillRect(sx, sy + 16, sw, 56);
  ctx.strokeStyle = 'rgba(17,17,17,0.16)';
  ctx.strokeRect(sx, sy + 16, sw, 56);

  const conduits = [
    { x: sx + 48, label: 'Hào cấp điện ngầm', color: BP_COLORS.amber },
    { x: sx + sw / 2, label: 'Cống thoát nước & cấp nước trung tâm', color: BP_COLORS.blue },
    { x: sx + sw - 48, label: 'Cáp quang & viễn thông', color: BP_COLORS.teal },
  ];
  conduits.forEach((cd, idx) => {
    drawRoundedRect(ctx, cd.x - 24, sy + 26, 48, 22, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = cd.color;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Pulsing utility node inside trench
    const r = 4 + 1.5 * Math.sin(t * 3 + idx * 1.4);
    ctx.beginPath();
    ctx.arc(cd.x, sy + 37, r, 0, Math.PI * 2);
    ctx.fillStyle = cd.color;
    ctx.fill();

    ctx.fillStyle = BP_COLORS.ink2;
    ctx.font = '600 9.5px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cd.label, cd.x, sy + 64);
    ctx.textAlign = 'left';
  });

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'SƠ ĐỒ KHÔNG GIAN · ĐẠI LỘ APEC',
    'Kết nối trực tiếp ĐT.975 – TT Hội nghị APEC · Tích hợp hạ tầng kỹ thuật & cảnh quan Nam đảo'
  );
}

function drawApecBlvdOperational(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MÔ HÌNH TRIỂN KHAI ĐẦU TƯ CÔNG & VAI TRÒ ĐẠI LỘ APEC',
    'NGÂN SÁCH ~1.817 TỶ ĐỒNG · TIẾN ĐỘ 59,5% (05/12/2026) · 2025–2027'
  );

  // 3 Top Governance & Lifecycle Cards
  const topCards = [
    {
      x: 44,
      kicker: 'NGUỒN VỐN & CHỦ ĐẦU TƯ',
      val: '~1.817 tỷ đồng',
      desc: 'Đầu tư bằng ngân sách nhà nước. Chủ đầu tư: Ban QLDA ĐTXD – Giao thông tỉnh An Giang.',
      color: BP_COLORS.teal,
    },
    {
      x: 344,
      kicker: 'TIẾN ĐỘ ĐÃ XÁC MINH',
      val: '59,5%',
      desc: 'Cập nhật ngày 05/12/2026. Thực hiện giai đoạn 2025–2027 cho trục dài ~2,81 km, rộng ~68 m.',
      color: BP_COLORS.amber,
    },
    {
      x: 644,
      kicker: 'CHỨC NĂNG KÉP',
      val: 'APEC & Đô thị',
      desc: 'Trục nghi lễ trực tiếp từ ĐT.975 vào TT Hội nghị APEC và trục phát triển cảnh quan Nam đảo.',
      color: BP_COLORS.green,
    },
  ];

  topCards.forEach((c) => {
    drawEditorialCard(ctx, c.x, 90, 272, 168, { accent: c.color });
    ctx.fillStyle = c.color;
    ctx.font = '700 9.5px "Inter Tight", sans-serif';
    ctx.fillText(c.kicker, c.x + 16, 114);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 22px "Inter Tight", sans-serif';
    ctx.fillText(c.val, c.x + 16, 146);
    drawWrappedText(ctx, c.desc, c.x + 16, 172, 240, 17, { font: '500 11px Manrope, sans-serif' });
  });

  // Bottom Plate: Verified Progress Meter & 4 Delivery Milestones (2025 -> 2027)
  drawEditorialCard(ctx, 44, 296, 872, 188, { accent: BP_COLORS.blue, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('TIẾN ĐỘ THI CÔNG THỰC TẾ & CHUỖI HOÀN THIỆN 2025–2027', 64, 322);

  // Animated progress bar capped accurately at 59.5%
  const barX = 64;
  const barY = 348;
  const barW = 832;
  const barH = 26;
  const pct = 0.595;

  drawRoundedRect(ctx, barX, barY, barW, barH, 6);
  ctx.fillStyle = '#f0f0ed';
  ctx.fill();

  const fillW = barW * pct;
  drawRoundedRect(ctx, barX, barY, fillW, barH, 6);
  ctx.fillStyle = BP_COLORS.amber;
  ctx.fill();

  // Animated diagonal engineering sheen inside completed bar
  ctx.save();
  drawRoundedRect(ctx, barX, barY, fillW, barH, 6);
  ctx.clip();
  const shift = (t * 28) % 24;
  ctx.strokeStyle = 'rgba(255,255,255,0.26)';
  ctx.lineWidth = 6;
  for (let x = barX - 24 + shift; x < barX + fillW + 24; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, barY + barH);
    ctx.lineTo(x + 14, barY);
    ctx.stroke();
  }
  ctx.restore();

  // Exact marker line at 59.5%
  const markX = barX + fillW;
  ctx.strokeStyle = BP_COLORS.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(markX, barY - 6);
  ctx.lineTo(markX, barY + barH + 6);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 11px "Inter Tight", sans-serif';
  ctx.fillText('ĐÃ ĐẠT 59,5% · CẬP NHẬT 05/12/2026', barX + 14, barY + 17);

  ctx.fillStyle = BP_COLORS.muted;
  ctx.textAlign = 'right';
  ctx.fillText('Mục tiêu hoàn thành 2027 (100%)', barX + barW - 12, barY + 17);
  ctx.textAlign = 'left';

  // 4 milestone pillars along bottom
  const steps = [
    { y: '2025', t: 'Khởi công & giải phóng', s: 'Định tuyến 2,81 km nối ĐT.975', done: true },
    { y: '05/12/2026', t: 'Đạt 59,5% khối lượng', s: 'Nền đường & hạ tầng kỹ thuật ngầm', done: true },
    { y: '2027', t: 'Cảnh quan & cây xanh 68 m', s: 'Hoàn thiện chiếu sáng & vỉa hè nghi lễ', done: false },
    { y: 'APEC 2027', t: 'Vận hành trục cửa ngõ', s: 'Đón đoàn & tạo trục đô thị Nam đảo', done: false },
  ];
  steps.forEach((st, i) => {
    const sx = 64 + i * 212;
    const sy = 404;
    ctx.beginPath();
    ctx.arc(sx + 6, sy + 6, 5, 0, Math.PI * 2);
    ctx.fillStyle = st.done ? BP_COLORS.amber : '#d4d4d0';
    ctx.fill();

    ctx.fillStyle = st.done ? BP_COLORS.amber : BP_COLORS.muted;
    ctx.font = '700 10px "Inter Tight", sans-serif';
    ctx.fillText(st.y, sx + 18, sy + 10);

    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 12px "Inter Tight", sans-serif';
    ctx.fillText(st.t, sx, sy + 32);

    drawWrappedText(ctx, st.s, sx, sy + 49, 194, 14, { font: '500 10px Manrope, sans-serif' });
  });

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'MÔ HÌNH HOẠT ĐỘNG · ĐẠI LỘ APEC',
    'Số liệu tiến độ 59,5% trích trực tiếp từ mốc báo cáo ngày 05/12/2026'
  );
}

export function renderApecBlvdBlueprintModel(mode) {
  const isSpatial = mode === 'spatial';
  return {
    title: isSpatial
      ? 'Mô hình không gian — Bình đồ nghi lễ & mặt cắt ~68 m Đại lộ APEC'
      : 'Mô hình hoạt động — Tiến độ đầu tư công (59,5%) & trục nghi lễ 2027',
    subtitle: isSpatial
      ? 'Tổ chức mặt cắt ngang ~68 m (dài ~2,81 km) kết hợp lòng đường đối xứng, dải cây xanh trung tâm và hào hạ tầng kỹ thuật ngầm.'
      : 'Theo dõi nguồn vốn ngân sách ~1.817 tỷ đồng, tiến độ xác minh 59,5% (05/12/2026) và vai trò cửa ngõ APEC 2027.',
    caption: isSpatial
      ? 'Chọn từng lớp không gian để xem cách tích hợp lòng đường nghi lễ, cảnh quan và hệ thống kỹ thuật ngầm.'
      : 'Chủ đầu tư: Ban QLDA ĐTXD – Giao thông tỉnh An Giang; thời gian thực hiện 2025–2027.',
    svg: '',
    mount(hostEl, { paused = false } = {}) {
      return mountInteractiveBlueprintCanvas({
        hostEl,
        ariaLabel: isSpatial ? 'Bản vẽ không gian Đại lộ APEC rộng 68 m' : 'Sơ đồ tiến độ và vai trò Đại lộ APEC',
        allLabel: isSpatial ? 'Toàn bộ đại lộ 68 m' : 'Toàn bộ lộ trình',
        defaultNote: isSpatial
          ? 'Chọn lòng đường, cảnh quan trung tâm, cửa ngõ APEC hoặc hạ tầng ngầm để xem chi tiết.'
          : 'Chọn nguồn vốn, mốc tiến độ 59,5% hoặc lộ trình 2025–2027 để kiểm tra thông số.',
        zones: isSpatial ? BLVD_SPATIAL_ZONES : BLVD_OPS_ZONES,
        initialPaused: paused,
        drawFrame: isSpatial ? drawApecBlvdSpatial : drawApecBlvdOperational,
      });
    },
  };
}
