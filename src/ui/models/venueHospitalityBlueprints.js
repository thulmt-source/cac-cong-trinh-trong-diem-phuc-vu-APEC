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
  mountInteractiveBlueprintCanvas,
} from './blueprintUtils.js';

/* ==========================================================================
   PROJECT 04 — TRUNG TÂM HỘI NGHỊ & TRIỂN LÃM APEC
   ========================================================================== */

const APEC_SPATIAL_ZONES = [
  {
    id: 'ballroom',
    label: 'Ballroom không cột 11.050 m²',
    badge: 'Vượt nhịp giàn thép',
    color: BP_COLORS.coral,
    rect: [44, 72, 536, 128],
    desc: 'Không gian đại sảnh hội nghị – triển lãm vượt nhịp không cột rộng khoảng 11.050 m², đáp ứng các phiên họp toàn thể và triển lãm quy mô quốc tế của APEC 2027.',
  },
  {
    id: 'meeting_press',
    label: 'Dinner Show · 30 phòng họp · Báo chí',
    badge: '2.000 chỗ · 3.000–4.000 PV',
    color: BP_COLORS.amber,
    rect: [44, 206, 536, 134],
    desc: 'Tích hợp khu Dinner Show 2.000 chỗ, khoảng 30 phòng họp cùng Ballroom ~3.000 m² và Trung tâm báo chí quốc tế phục vụ 3.000–4.000 phóng viên.',
  },
  {
    id: 'basement_core',
    label: '4 tầng nổi + 1 tầng hầm',
    badge: 'Tổng ~157.375 m²',
    color: BP_COLORS.teal,
    rect: [44, 346, 536, 140],
    desc: 'Khối công trình chính tổng diện tích xây dựng khoảng 157.375 m² gồm 4 tầng nổi và 1 tầng hầm kỹ thuật – hậu cần, kết nối trực tiếp Đại lộ APEC và ga ngầm LRT.',
  },
  {
    id: 'theater',
    label: 'Nhà biểu diễn đa năng',
    badge: 'Ø ~148 m · ~4.030 chỗ',
    color: BP_COLORS.blue,
    rect: [598, 72, 320, 414],
    desc: 'Công trình biểu diễn nghệ thuật hình tròn đường kính khoảng 148 m, sức chứa khoảng 4.030 chỗ ngồi phục vụ các chương trình văn hóa và sự kiện lớn của APEC 2027.',
  },
];

const APEC_OPS_ZONES = [
  {
    id: 'summit_stream',
    label: 'Luồng Nguyên thủ & Phái đoàn',
    badge: 'Ballroom 11.050 m² · ~30 phòng',
    color: BP_COLORS.coral,
    rect: [42, 86, 876, 88],
    desc: 'Luồng tiếp cận nghi lễ riêng biệt dẫn trực tiếp từ Đại lộ APEC vào Ballroom không cột 11.050 m² và cụm khoảng 30 phòng họp song phương.',
  },
  {
    id: 'press_stream',
    label: 'Luồng Báo chí Quốc tế',
    badge: '3.000–4.000 phóng viên',
    color: BP_COLORS.blue,
    rect: [42, 184, 876, 88],
    desc: 'Trung tâm Báo chí quốc tế quy mô 3.000–4.000 phóng viên vận hành độc lập hạ tầng tác nghiệp, họp báo và phát sóng toàn cầu không xung đột luồng an ninh.',
  },
  {
    id: 'gala_stream',
    label: 'Luồng Dinner Show & Tiệc',
    badge: '2.000 chỗ · Ballroom 3.000 m²',
    color: BP_COLORS.amber,
    rect: [42, 282, 876, 88],
    desc: 'Khu Dinner Show sức chứa 2.000 chỗ kết hợp Ballroom ~3.000 m² phục vụ tiệc chiêu đãi ngoại giao và giao lưu doanh nghiệp.',
  },
  {
    id: 'culture_stream',
    label: 'Luồng Nhà biểu diễn đa năng',
    badge: '~4.030 chỗ · Ø ~148 m',
    color: BP_COLORS.teal,
    rect: [42, 380, 876, 88],
    desc: 'Vận hành độc lập tại khối tròn đường kính 148 m với sức chứa 4.030 khán giả, bảo đảm phân tách an toàn giữa khán giả đại chúng và khu hội nghị cấp cao.',
  },
];

function drawApecCenterSpatial(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MẶT CẮT KIẾN TRÚC TT HỘI NGHỊ (157.375 M²) & BÌNH ĐỒ NHÀ BIỂU DIỄN (Ø 148 M)',
    'TỔNG MỨC ĐẦU TƯ ~21.860 TỶ ĐỒNG · 4 TẦNG NỔI + 1 TẦNG HẦM'
  );

  // --- LEFT PLATE: ARCHITECTURAL VERTICAL SECTION (4 FLOORS + 1 BASEMENT) ---
  const bx = 50;
  const bw = 524;

  // Long-span steel truss roof over Column-Free Ballroom
  const roofTop = 84;
  const roofBot = 108;
  ctx.fillStyle = '#e4f4fa';
  ctx.strokeStyle = BP_COLORS.coral;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bx + 10, roofBot);
  ctx.lineTo(bx + 36, roofTop);
  ctx.lineTo(bx + bw - 36, roofTop);
  ctx.lineTo(bx + bw - 10, roofBot);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Steel truss triangulation struts
  ctx.strokeStyle = 'rgba(225, 103, 76, 0.42)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let tx = bx + 42; tx < bx + bw - 56; tx += 36) {
    ctx.moveTo(tx, roofBot);
    ctx.lineTo(tx + 18, roofTop);
    ctx.lineTo(tx + 36, roofBot);
  }
  ctx.stroke();

  // Outer building shell (4 above-ground levels)
  const shellTop = roofBot;
  const groundY = 398;
  const basementBot = 466;

  // Floor slabs
  const floors = [
    {
      y1: 108,
      y2: 198,
      tag: 'TẦNG 4',
      title: 'BALLROOM KHÔNG CỘT ~11.050 M²',
      sub: 'Kết cấu mái giàn thép vượt nhịp lớn · Không cột giữa · Tổ chức phiên họp toàn thể & triển lãm',
      accent: BP_COLORS.coral,
      fill: '#ffffff',
    },
    {
      y1: 198,
      y2: 268,
      tag: 'TẦNG 3',
      title: 'DINNER SHOW 2.000 CHỖ  |  ~30 PHÒNG HỌP & BALLROOM 3.000 M²',
      sub: 'Phân khu linh hoạt hội nghị song phương, họp bộ trưởng & không gian tiệc nghệ thuật',
      accent: BP_COLORS.amber,
      fill: '#ffffff',
    },
    {
      y1: 268,
      y2: 334,
      tag: 'TẦNG 2',
      title: 'TRUNG TÂM BÁO CHÍ QUỐC TẾ (~3.000–4.000 PHÓNG VIÊN)',
      sub: 'Khu tác nghiệp báo chí, phòng họp báo & hệ thống truyền dẫn quốc tế trực tiếp',
      accent: BP_COLORS.blue,
      fill: '#ffffff',
    },
    {
      y1: 334,
      y2: groundY,
      tag: 'TẦNG 1',
      title: 'ĐẠI SẢNH ĐÓN ĐOÀN & PHÂN LUỒNG AN NINH',
      sub: 'Tiếp cận nghi lễ trực tiếp từ Đại lộ APEC · Phân tách luồng nguyên thủ – đại biểu – báo chí',
      accent: BP_COLORS.teal,
      fill: '#ffffff',
    },
  ];

  // Draw shaft wells on far left & right inside building
  const shaftL = bx + 18;
  const shaftR = bx + bw - 38;

  floors.forEach((fl) => {
    ctx.fillStyle = fl.fill;
    ctx.fillRect(bx + 12, fl.y1, bw - 24, fl.y2 - fl.y1);
    ctx.strokeStyle = 'rgba(17,17,17,0.22)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx + 12, fl.y1, bw - 24, fl.y2 - fl.y1);

    // Floor slab thick structural line
    ctx.fillStyle = '#d2d2ce';
    ctx.fillRect(bx + 10, fl.y2 - 5, bw - 20, 5);

    // Floor label & description inside middle bay
    const midX = bx + 54;
    ctx.fillStyle = fl.accent;
    ctx.font = '700 9.5px "Inter Tight", sans-serif';
    ctx.fillText(fl.tag, midX, fl.y1 + 20);

    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 12px "Inter Tight", sans-serif';
    ctx.fillText(fl.title, midX + 46, fl.y1 + 20);

    drawWrappedText(ctx, fl.sub, midX, fl.y1 + 38, bw - 110, 14, { font: '500 10px Manrope, sans-serif' });

    // Column-free span callout inside Ballroom
    if (fl.tag === 'TẦNG 4') {
      drawDimensionLine(ctx, bx + 54, bx + bw - 54, fl.y2 - 19, 'NHỊP VƯỢT KHÔNG CỘT · DIỆN TÍCH ~11.050 M²', BP_COLORS.coral);
    }
  });

  // Ground datum line
  ctx.strokeStyle = '#98C44C';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(bx - 4, groundY);
  ctx.lineTo(bx + bw + 4, groundY);
  ctx.stroke();

  // Basement (-1)
  ctx.fillStyle = '#f2f2f0';
  ctx.fillRect(bx + 12, groundY, bw - 24, basementBot - groundY);
  ctx.strokeStyle = 'rgba(17,17,17,0.28)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(bx + 12, groundY, bw - 24, basementBot - groundY);

  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('TẦNG HẦM (-1)', bx + 54, groundY + 22);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 11.5px "Inter Tight", sans-serif';
  ctx.fillText('HẠ TẦNG KỸ THUẬT, HẬU CẦN & KẾT NỐI GA NGẦM LRT', bx + 138, groundY + 22);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '500 10px Manrope, sans-serif';
  ctx.fillText('Tổng diện tích xây dựng khối hội nghị – triển lãm: ~157.375 m² (4 tầng nổi + 1 tầng hầm)', bx + 54, groundY + 44);

  // Two animated vertical elevator shafts cycling floors smoothly
  [shaftL, shaftR].forEach((sx, idx) => {
    ctx.fillStyle = 'rgba(66, 174, 133, 0.08)';
    ctx.fillRect(sx, shellTop + 4, 20, basementBot - shellTop - 8);
    ctx.strokeStyle = 'rgba(66, 174, 133, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, shellTop + 4, 20, basementBot - shellTop - 8);

    // Guide cable
    ctx.strokeStyle = 'rgba(66, 174, 133, 0.3)';
    ctx.beginPath();
    ctx.moveTo(sx + 10, shellTop + 4);
    ctx.lineTo(sx + 10, basementBot - 4);
    ctx.stroke();

    // Smooth sinusoidal elevator motion between basement and floor 4
    const phase = 0.5 + 0.5 * Math.sin(t * 0.65 + idx * Math.PI);
    const cabY = shellTop + 14 + phase * (basementBot - shellTop - 42);
    drawRoundedRect(ctx, sx + 3, cabY, 14, 20, 2);
    ctx.fillStyle = idx === 0 ? BP_COLORS.teal : BP_COLORS.amber;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx + 6, cabY + 4, 8, 8);
  });

  // --- RIGHT PLATE: CIRCULAR MULTI-PURPOSE THEATER PLAN (Ø ~148 M · 4.030 SEATS) ---
  drawEditorialCard(ctx, 604, 78, 308, 404, { accent: BP_COLORS.blue, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BÌNH ĐỒ NHÀ BIỂU DIỄN ĐA NĂNG', 758, 102);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 13.5px "Inter Tight", sans-serif';
  ctx.fillText('Đường kính ~148 m · ~4.030 chỗ', 758, 122);

  const cx = 758;
  const cy = 266;
  const outerR = 112;

  // Diameter engineering dimension line above circle
  drawDimensionLine(ctx, cx - outerR, cx + outerR, 142, 'Ø ~148 M', BP_COLORS.blue);

  // Outer structural shell
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = '#edf7fc';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Concentric audience seating tiers (4.030 seats)
  [92, 74, 56].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI * 0.15, Math.PI * 1.15);
    ctx.strokeStyle = idx === 0 ? 'rgba(171,105,206,0.55)' : 'rgba(171,105,206,0.35)';
    ctx.lineWidth = 10;
    ctx.stroke();
  });

  // Radial architectural entry aisles
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 44, cy + Math.sin(ang) * 44);
    ctx.lineTo(cx + Math.cos(ang) * outerR, cy + Math.sin(ang) * outerR);
    ctx.stroke();
  }

  // Central performance stage (upper focal zone)
  ctx.beginPath();
  ctx.arc(cx, cy - 12, 30, 0, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.blue;
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 9px "Inter Tight", sans-serif';
  ctx.fillText('SÂN KHẤU', cx, cy - 14);
  ctx.fillText('TRUNG TÂM', cx, cy - 3);

  // Gentle radiating acoustic wavefronts from stage
  for (let i = 0; i < 3; i++) {
    const waveR = 34 + (((t * 28) + i * 24) % 68);
    const alpha = Math.max(0, 1 - (waveR - 34) / 68) * 0.45;
    ctx.beginPath();
    ctx.arc(cx, cy - 12, waveR, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = `rgba(171, 105, 206, ${alpha.toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Theater specs footer inside card
  drawWrappedText(
    ctx,
    'Cấu trúc tròn khép kín tối ưu âm học, phục vụ biểu diễn nghệ thuật & sự kiện văn hóa quốc tế trong khuôn khổ APEC 2027.',
    cx,
    404,
    264,
    15,
    { align: 'center', font: '500 10.5px Manrope, sans-serif' }
  );
  ctx.textAlign = 'left';

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'SƠ ĐỒ KHÔNG GIAN · TRUNG TÂM HỘI NGHỊ & TRIỂN LÃM APEC',
    '4 tầng nổi + 1 tầng hầm (~157.375 m²) · Nhà biểu diễn đa năng (~4.030 chỗ)'
  );
}

function drawApecCenterOperational(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MÔ HÌNH ĐIỀU PHỐI 4 LUỒNG VẬN HÀNH ĐỘC LẬP TẠI TT HỘI NGHỊ APEC',
    'TỔNG MỨC ĐẦU TƯ ~21.860 TỶ ĐỒNG · KHÔNG XUNG ĐỘT AN NINH'
  );

  const streams = [
    {
      y: 92,
      color: BP_COLORS.coral,
      input: 'Nguyên thủ & Phái đoàn',
      route: 'Cổng nghi lễ Đại lộ APEC → Tầng 4 & Tầng 3',
      target: 'Ballroom 11.050 m² & ~30 phòng họp',
      speed: 0.22,
    },
    {
      y: 190,
      color: BP_COLORS.blue,
      input: '3.000–4.000 Phóng viên',
      route: 'Sảnh báo chí riêng → Tầng 2 tác nghiệp',
      target: 'Trung tâm Báo chí Quốc tế',
      speed: 0.28,
    },
    {
      y: 288,
      color: BP_COLORS.amber,
      input: 'Khách tiệc & Doanh nghiệp',
      route: 'Sảnh sự kiện → Khu tiệc nghệ thuật',
      target: 'Dinner Show 2.000 chỗ · Ballroom 3.000 m²',
      speed: 0.24,
    },
    {
      y: 386,
      color: BP_COLORS.teal,
      input: 'Khán giả văn hóa – nghệ thuật',
      route: 'Ga ngầm LRT & Quảng trường → Khối tròn Ø 148 m',
      target: 'Nhà biểu diễn đa năng ~4.030 chỗ',
      speed: 0.2,
    },
  ];

  streams.forEach((st, idx) => {
    // Left input box
    drawEditorialCard(ctx, 48, st.y, 214, 76, { accent: st.color });
    ctx.fillStyle = st.color;
    ctx.font = '700 9.5px "Inter Tight", sans-serif';
    ctx.fillText(`LUỒNG 0${idx + 1}`, 62, st.y + 22);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 13px "Inter Tight", sans-serif';
    ctx.fillText(st.input, 62, st.y + 44);
    ctx.fillStyle = BP_COLORS.muted;
    ctx.font = '500 9.5px Manrope, sans-serif';
    ctx.fillText('Kiểm soát an ninh phân tầng', 62, st.y + 62);

    // Animated conduit line in center
    const lineY = st.y + 38;
    ctx.strokeStyle = 'rgba(17, 17, 17, 0.14)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(272, lineY);
    ctx.lineTo(638, lineY);
    ctx.stroke();

    ctx.strokeStyle = st.color;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(272, lineY);
    ctx.lineTo(638, lineY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving synchronized pulses along conduit
    for (let k = 0; k < 3; k++) {
      const u = (t * st.speed + k / 3 + idx * 0.13) % 1;
      const px = 276 + u * 356;
      ctx.beginPath();
      ctx.arc(px, lineY, 5, 0, Math.PI * 2);
      ctx.fillStyle = st.color;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, lineY, 8.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(17, 17, 17, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Conduit caption above line
    ctx.fillStyle = BP_COLORS.ink2;
    ctx.font = '600 10.5px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.route, 455, lineY - 14);
    ctx.textAlign = 'left';

    // Right target hall box
    drawEditorialCard(ctx, 648, st.y, 264, 76, { accent: st.color, fill: '#ffffff' });
    ctx.fillStyle = st.color;
    ctx.font = '700 9.5px "Inter Tight", sans-serif';
    ctx.fillText('KHÔNG GIAN CHỨC NĂNG', 662, st.y + 22);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 12.5px "Inter Tight", sans-serif';
    ctx.fillText(st.target, 662, st.y + 44);
    ctx.fillStyle = BP_COLORS.muted;
    ctx.font = '500 9.5px Manrope, sans-serif';
    ctx.fillText('Vận hành song song không xung đột', 662, st.y + 62);
  });

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'MÔ HÌNH HOẠT ĐỘNG · TRUNG TÂM HỘI NGHỊ & TRIỂN LÃM APEC',
    '4 luồng đối tượng tách biệt hoàn toàn: Nguyên thủ · Báo chí · Tiệc chiêu đãi · Biểu diễn'
  );
}

export function renderApecCenterBlueprintModel(mode) {
  const isSpatial = mode === 'spatial';
  return {
    title: isSpatial
      ? 'Mô hình không gian — Mặt cắt 4 tầng nổi + 1 hầm & Nhà biểu diễn Ø 148 m'
      : 'Mô hình hoạt động — Điều phối 4 luồng vận hành độc lập APEC 2027',
    subtitle: isSpatial
      ? 'Phân tầng trực quan khối hội nghị ~157.375 m² (Ballroom không cột 11.050 m², Dinner Show 2.000 chỗ, TT Báo chí) cạnh Nhà biểu diễn ~4.030 chỗ.'
      : 'Tách biệt hoàn toàn luồng nguyên thủ, 3.000–4.000 phóng viên, khách Gala 2.000 chỗ và 4.030 khán giả nghệ thuật.',
    caption: isSpatial
      ? 'Chọn từng phân khu (Ballroom, tầng họp – báo chí, tầng hầm hoặc Nhà biểu diễn) để xem chi tiết thông số.'
      : 'Tổng mức đầu tư ~21.860 tỷ đồng — công trình trung tâm mang tính biểu tượng của Tuần lễ Cấp cao APEC 2027.',
    svg: '',
    mount(hostEl, { paused = false } = {}) {
      return mountInteractiveBlueprintCanvas({
        hostEl,
        ariaLabel: isSpatial ? 'Bản vẽ mặt cắt Trung tâm Hội nghị và Triển lãm APEC' : 'Sơ đồ vận hành 4 luồng Trung tâm Hội nghị APEC',
        allLabel: isSpatial ? 'Toàn bộ tổ hợp' : 'Tất cả 4 luồng',
        defaultNote: isSpatial
          ? 'Chọn Ballroom 11.050 m², tầng họp – báo chí, tầng hầm hoặc Nhà biểu diễn Ø 148 m để xem chi tiết.'
          : 'Chọn một trong 4 luồng vận hành để xem tuyến tiếp cận và không gian chức năng tương ứng.',
        zones: isSpatial ? APEC_SPATIAL_ZONES : APEC_OPS_ZONES,
        initialPaused: paused,
        drawFrame: isSpatial ? drawApecCenterSpatial : drawApecCenterOperational,
      });
    },
  };
}

/* ==========================================================================
   PROJECT 06 — KHU ĐÔ THỊ HỖN HỢP BÃI ĐẤT ĐỎ
   ========================================================================== */

const BDD_SPATIAL_ZONES = [
  {
    id: 'towers',
    label: '~15 khách sạn cao tới ~40 tầng',
    badge: 'Gần 6.500 buồng phòng',
    color: BP_COLORS.amber,
    rect: [48, 72, 626, 250],
    desc: 'Quần thể khoảng 15 khách sạn cao tầng ven biển có chiều cao lên tới ~40 tầng, quy tụ 13 thương hiệu thuộc 5 tập đoàn quốc tế với gần 6.500 buồng phòng.',
  },
  {
    id: 'plaza',
    label: 'Quảng trường & Không gian ven biển',
    badge: 'Mặt biển Bãi Đất Đỏ',
    color: BP_COLORS.teal,
    rect: [680, 148, 236, 174],
    desc: 'Không gian công cộng mở, quảng trường lễ hội và tuyến dạo bộ hướng thẳng ra bờ biển Bãi Đất Đỏ, tạo diện mạo đô thị biển hiện đại.',
  },
  {
    id: 'corridor',
    label: 'Trục Đại lộ APEC · ~88,4 ha',
    badge: 'Kế cận TT Hội nghị APEC',
    color: BP_COLORS.blue,
    rect: [48, 344, 868, 146],
    desc: 'Quy mô khoảng 88,4 ha phát triển dọc trục Đại lộ APEC (Sun Group · ~82.000 tỷ đồng), bảo đảm cự ly tiếp cận ngắn nhất tới Trung tâm Hội nghị APEC.',
  },
];

const BDD_OPS_ZONES = [
  {
    id: 'groups',
    label: '5 Tập đoàn → 13 Thương hiệu',
    badge: 'Chuẩn quản lý quốc tế',
    color: BP_COLORS.blue,
    rect: [42, 86, 404, 198],
    desc: 'Hệ sinh thái lưu trú quy tụ 13 thương hiệu khách sạn thuộc 5 tập đoàn quản lý quốc tế, đáp ứng đa dạng phân khúc nguyên thủ, phái đoàn và doanh nghiệp.',
  },
  {
    id: 'inventory',
    label: '~15 Tòa tháp · Gần 6.500 phòng',
    badge: 'Đầu tư ~82.000 tỷ',
    color: BP_COLORS.amber,
    rect: [466, 86, 452, 198],
    desc: 'Nguồn cung tập trung lớn nhất khu vực Nam đảo (~6.500 buồng phòng trong ~15 tháp cao tới ~40 tầng), giải bài toán lưu trú cao điểm APEC 2027.',
  },
  {
    id: 'mice_loop',
    label: 'Kết nối MICE trực tiếp APEC',
    badge: 'Dọc Đại lộ APEC',
    color: BP_COLORS.teal,
    rect: [42, 304, 876, 182],
    desc: 'Luồng trung chuyển trực tiếp từ các khách sạn ven biển dọc Đại lộ APEC tới Trung tâm Hội nghị APEC, rút ngắn thời gian di chuyển của đại biểu và khách MICE.',
  },
];

// Deterministic skyline profile for ~15 coastal towers stepping toward the sea (max ~40 floors)
const BDD_TOWERS = [
  { x: 74, w: 32, h: 132, floors: 28, c: '#d4eef8' },
  { x: 112, w: 36, h: 174, floors: 36, c: '#ffffff' },
  { x: 154, w: 38, h: 198, floors: 40, c: '#edf7fc', peak: true },
  { x: 198, w: 34, h: 162, floors: 34, c: '#ffffff' },
  { x: 238, w: 36, h: 186, floors: 38, c: '#e4f4fa' },
  { x: 280, w: 38, h: 202, floors: 40, c: '#ffffff', peak: true },
  { x: 324, w: 34, h: 168, floors: 35, c: '#edf7fc' },
  { x: 364, w: 36, h: 190, floors: 39, c: '#ffffff' },
  { x: 406, w: 34, h: 154, floors: 32, c: '#e4f4fa' },
  { x: 446, w: 36, h: 176, floors: 37, c: '#ffffff' },
  { x: 488, w: 34, h: 148, floors: 31, c: '#edf7fc' },
  { x: 528, w: 32, h: 134, floors: 28, c: '#ffffff' },
  { x: 566, w: 32, h: 118, floors: 25, c: '#e4f4fa' },
  { x: 604, w: 30, h: 102, floors: 22, c: '#ffffff' },
  { x: 640, w: 28, h: 86, floors: 18, c: '#edf7fc' },
];

function drawBaiDatDoSpatial(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MẶT ĐỨNG ĐÔ THỊ VEN BIỂN BÃI ĐẤT ĐỎ (~88,4 HA) · ~15 KHÁCH SẠN CAO TỚI ~40 TẦNG',
    'TỔNG MỨC ĐẦU TƯ ~82.000 TỶ ĐỒNG · GẦN 6.500 BUỒNG PHÒNG · SUN GROUP'
  );

  const baseY = 312;

  // Height datum line for ~40 floors
  const peakY = baseY - 202;
  ctx.strokeStyle = 'rgba(255, 204, 0, 0.35)';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(54, peakY);
  ctx.lineTo(680, peakY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = BP_COLORS.amber;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('CAO ĐỘ TỐI ĐA ~40 TẦNG', 56, peakY - 7);

  // Coastal ocean water on right side
  ctx.fillStyle = BP_COLORS.sea;
  ctx.fillRect(746, baseY - 12, 168, 22);
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let wx = 746; wx <= 914; wx += 6) {
    const wy = baseY - 4 + Math.sin(wx * 0.08 + t * 2.2) * 2.5;
    if (wx === 746) ctx.moveTo(wx, wy);
    else ctx.lineTo(wx, wy);
  }
  ctx.stroke();

  // Coastal plaza promenade stepping down to sea
  ctx.fillStyle = BP_COLORS.turf;
  ctx.fillRect(674, baseY - 12, 74, 12);
  ctx.strokeStyle = BP_COLORS.green;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(674, baseY - 12, 74, 12);

  // Stylized plaza canopy & trees
  for (let px = 688; px <= 736; px += 22) {
    ctx.strokeStyle = '#42AE85';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px, baseY - 12);
    ctx.lineTo(px, baseY - 28);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, baseY - 32, 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(66, 174, 133, 0.2)';
    ctx.fill();
    ctx.strokeStyle = BP_COLORS.green;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('QUẢNG TRƯỜNG', 712, baseY - 56);
  ctx.fillText('& BIỂN BÃI ĐẤT ĐỎ', 830, baseY - 22);
  ctx.textAlign = 'left';

  // Draw all 15 coastal hotel towers with architectural glazing grids & live glass-elevator lights
  BDD_TOWERS.forEach((tw, idx) => {
    const ty = baseY - tw.h;
    ctx.fillStyle = tw.c;
    ctx.fillRect(tw.x, ty, tw.w, tw.h);
    ctx.strokeStyle = tw.peak ? BP_COLORS.amber : 'rgba(17, 17, 17, 0.34)';
    ctx.lineWidth = tw.peak ? 1.6 : 1.1;
    ctx.strokeRect(tw.x, ty, tw.w, tw.h);

    // Subtle crown setback
    ctx.fillStyle = tw.peak ? BP_COLORS.amberSoft : 'rgba(66, 174, 133, 0.08)';
    ctx.fillRect(tw.x + 4, ty - 6, tw.w - 8, 6);
    ctx.strokeRect(tw.x + 4, ty - 6, tw.w - 8, 6);

    // Architectural floor lines
    ctx.strokeStyle = 'rgba(66, 174, 133, 0.16)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let fy = ty + 10; fy < baseY - 6; fy += 10) {
      ctx.moveTo(tw.x + 3, fy);
      ctx.lineTo(tw.x + tw.w - 3, fy);
    }
    ctx.stroke();

    // Animated vertical glass elevator indicator gliding smoothly inside every 2nd tower
    if (idx % 2 === 0) {
      const phase = 0.5 + 0.5 * Math.sin(t * 0.9 + idx * 0.85);
      const ey = ty + 8 + phase * (tw.h - 20);
      ctx.fillStyle = tw.peak ? BP_COLORS.amber : BP_COLORS.teal;
      ctx.fillRect(tw.x + tw.w / 2 - 2.5, ey, 5, 7);
    }
  });

  // Ground podium datum line
  ctx.fillStyle = '#d2d2ce';
  ctx.fillRect(52, baseY, 862, 7);

  // --- BOTTOM PLATE: MASTERPLAN ALIGNMENT ALONG ĐẠI LỘ APEC (88,4 HA) ---
  drawEditorialCard(ctx, 52, 348, 862, 138, { accent: BP_COLORS.blue, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('TỔ CHỨC MẶT BẰNG DỌC TRỤC ĐẠI LỘ APEC · QUY MÔ ~88,4 HA', 70, 372);

  // Horizontal schematic alignment: Đại lộ APEC -> Bãi Đất Đỏ (15 towers / 6.500 rooms) -> TT Hội nghị APEC
  const boxes = [
    { x: 70, w: 196, k: 'TRỤC TIẾP CẬN', v: 'Đại lộ APEC (68 m)', s: 'Dẫn trực tiếp từ ĐT.975', c: BP_COLORS.green },
    { x: 294, w: 354, k: 'TỔ HỢP ĐÔ THỊ HỖN HỢP ~88,4 HA', v: '~15 tháp · 13 thương hiệu · ~6.500 phòng', s: '5 tập đoàn quốc tế · Quảng trường biển', c: BP_COLORS.amber },
    { x: 676, w: 218, k: 'KẾ CẬN TRỰC TIẾP', v: 'TT Hội nghị APEC', s: 'Phục vụ lưu trú & MICE 2027', c: BP_COLORS.coral },
  ];
  boxes.forEach((b, i) => {
    drawRoundedRect(ctx, b.x, 388, b.w, 80, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = b.c;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.fillStyle = b.c;
    ctx.font = '700 9px "Inter Tight", sans-serif';
    ctx.fillText(b.k, b.x + 12, 408);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 13px "Inter Tight", sans-serif';
    ctx.fillText(b.v, b.x + 12, 430);
    ctx.fillStyle = BP_COLORS.muted;
    ctx.font = '500 10px Manrope, sans-serif';
    ctx.fillText(b.s, b.x + 12, 452);

    // Animated connector arrow between boxes
    if (i < 2) {
      const ax1 = b.x + b.w + 4;
      const ax2 = boxes[i + 1].x - 4;
      const ay = 428;
      ctx.strokeStyle = BP_COLORS.teal;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ax1, ay);
      ctx.lineTo(ax2, ay);
      ctx.stroke();
      const dotX = ax1 + ((t * 28) % (ax2 - ax1));
      ctx.beginPath();
      ctx.arc(dotX, ay, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = BP_COLORS.teal;
      ctx.fill();
    }
  });

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'SƠ ĐỒ KHÔNG GIAN · KHU ĐÔ THỊ HỖN HỢP BÃI ĐẤT ĐỎ',
    '15 khách sạn cao tầng ven biển (tới ~40 tầng) · 88,4 ha · Sun Group'
  );
}

function drawBaiDatDoOperational(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MÔ HÌNH HỆ SINH THÁI LƯU TRÚ QUỐC TẾ & PHÂN BỔ MICE BÃI ĐẤT ĐỎ',
    '5 TẬP ĐOÀN · 13 THƯƠNG HIỆU · ~15 KHÁCH SẠN · GẦN 6.500 BUỒNG PHÒNG'
  );

  // 4-tier cascading funnel cards across top
  const tiers = [
    { x: 46, w: 190, num: '05', unit: 'Tập đoàn quốc tế', desc: 'Quản lý vận hành theo chuẩn mực khách sạn quốc tế.', c: BP_COLORS.blue },
    { x: 256, w: 190, num: '13', unit: 'Thương hiệu lưu trú', desc: 'Phân tầng từ cao cấp đến hạng sang cho nhiều nhóm khách.', c: BP_COLORS.teal },
    { x: 466, w: 204, num: '~15', unit: 'Khách sạn (tới ~40 tầng)', desc: 'Bố trí dọc mặt biển & trục Đại lộ APEC trên 88,4 ha.', c: BP_COLORS.amber },
    { x: 690, w: 224, num: '~6.500', unit: 'Buồng phòng', desc: 'Nguồn cung lưu trú tập trung lớn phục vụ cao điểm APEC 2027.', c: BP_COLORS.coral },
  ];

  tiers.forEach((tr, i) => {
    drawEditorialCard(ctx, tr.x, 92, tr.w, 184, { accent: tr.c });
    ctx.fillStyle = tr.c;
    ctx.font = '700 32px "Inter Tight", sans-serif';
    ctx.fillText(tr.num, tr.x + 16, 142);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 13px "Inter Tight", sans-serif';
    ctx.fillText(tr.unit, tr.x + 16, 168);
    drawWrappedText(ctx, tr.desc, tr.x + 16, 194, tr.w - 32, 16, { font: '500 10.5px Manrope, sans-serif' });

    if (i < tiers.length - 1) {
      const x1 = tr.x + tr.w;
      const x2 = tiers[i + 1].x;
      const midY = 184;
      ctx.strokeStyle = BP_COLORS.teal;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1 + 2, midY);
      ctx.lineTo(x2 - 2, midY);
      ctx.stroke();

      const px = x1 + 2 + ((t * 24 + i * 7) % Math.max(4, x2 - x1 - 4));
      ctx.beginPath();
      ctx.arc(px, midY, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = tr.c;
      ctx.fill();
    }
  });

  // Bottom MICE Shuttle & Urban Economy Operational Loop
  drawEditorialCard(ctx, 46, 308, 868, 174, { accent: BP_COLORS.teal, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('VÒNG TUẦN HOÀN LƯU TRÚ – HỘI NGHỊ MICE TRÊN TRỤC ĐẠI LỘ APEC', 66, 334);

  // Two opposing animated shuttle streams between Bãi Đất Đỏ (left) and TT Hội nghị APEC (right)
  drawRoundedRect(ctx, 66, 356, 210, 96, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.amber;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.amber;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('TỔ HỢP BÃI ĐẤT ĐỎ', 80, 380);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 14px "Inter Tight", sans-serif';
  ctx.fillText('Gần 6.500 phòng', 80, 402);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '500 10px Manrope, sans-serif';
  ctx.fillText('Quảng trường & dịch vụ biển', 80, 424);
  ctx.fillText('Tổng đầu tư ~82.000 tỷ đồng', 80, 440);

  drawRoundedRect(ctx, 684, 356, 210, 96, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.coral;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.coral;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('TRUNG TÂM SỰ KIỆN', 698, 380);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 14px "Inter Tight", sans-serif';
  ctx.fillText('TT Hội nghị APEC', 698, 402);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '500 10px Manrope, sans-serif';
  ctx.fillText('Phiên họp, triển lãm, Gala', 698, 424);
  ctx.fillText('Kết nối trực tiếp Đại lộ APEC', 698, 440);

  // Two parallel shuttle tracks between them
  [386, 426].forEach((ly, idx) => {
    ctx.strokeStyle = idx === 0 ? BP_COLORS.teal : BP_COLORS.amber;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(286, ly);
    ctx.lineTo(674, ly);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let k = 0; k < 3; k++) {
      const raw = (t * 0.22 + k / 3) % 1;
      const u = idx === 0 ? raw : 1 - raw;
      const px = 290 + u * 380;
      drawRoundedRect(ctx, px - 10, ly - 4, 20, 8, 3);
      ctx.fillStyle = idx === 0 ? BP_COLORS.teal : BP_COLORS.amber;
      ctx.fill();
    }
  });

  ctx.fillStyle = BP_COLORS.ink2;
  ctx.font = '600 10px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Luồng đại biểu, doanh nhân & khách MICE → Phiên họp APEC 2027', 480, 374);
  ctx.fillText('← Trở về lưu trú, quảng trường & không gian ven biển', 480, 448);
  ctx.textAlign = 'left';

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'MÔ HÌNH HOẠT ĐỘNG · KHU ĐÔ THỊ HỖN HỢP BÃI ĐẤT ĐỎ',
    'Tạo lập nguồn cung lưu trú chất lượng cao và không gian đô thị biển bền vững hậu APEC'
  );
}

export function renderBaiDatDoBlueprintModel(mode) {
  const isSpatial = mode === 'spatial';
  return {
    title: isSpatial
      ? 'Mô hình không gian — Mặt đứng ~15 khách sạn (tới ~40 tầng) & Bãi Đất Đỏ'
      : 'Mô hình hoạt động — Hệ sinh thái 5 tập đoàn, 13 thương hiệu & ~6.500 phòng',
    subtitle: isSpatial
      ? 'Tổ chức kiến trúc ven biển quy mô ~88,4 ha với ~15 tòa tháp hạ tầng dần ra quảng trường biển, liên kết thẳng trục Đại lộ APEC.'
      : 'Chuỗi phân bổ năng lực lưu trú quốc tế quy mô lớn (~82.000 tỷ đồng) kết nối trực tiếp với Trung tâm Hội nghị APEC.',
    caption: isSpatial
      ? 'Chọn khu tháp khách sạn, quảng trường biển hoặc mặt bằng dọc Đại lộ APEC để xem thông số chi tiết.'
      : 'Chủ đầu tư: Sun Group — dự án có tổng mức đầu tư lớn nhất (~82.000 tỷ đồng) trong danh mục 11 công trình trọng điểm.',
    svg: '',
    mount(hostEl, { paused = false } = {}) {
      return mountInteractiveBlueprintCanvas({
        hostEl,
        ariaLabel: isSpatial ? 'Bản vẽ mặt đứng đô thị ven biển Bãi Đất Đỏ' : 'Sơ đồ hệ sinh thái lưu trú Bãi Đất Đỏ',
        allLabel: isSpatial ? 'Toàn khu 88,4 ha' : 'Toàn bộ hệ sinh thái',
        defaultNote: isSpatial
          ? 'Chọn cụm ~15 khách sạn, quảng trường biển hoặc trục Đại lộ APEC để xem thông số.'
          : 'Chọn tầng quản lý quốc tế, nguồn cung phòng hoặc luồng MICE để theo dõi vận hành.',
        zones: isSpatial ? BDD_SPATIAL_ZONES : BDD_OPS_ZONES,
        initialPaused: paused,
        drawFrame: isSpatial ? drawBaiDatDoSpatial : drawBaiDatDoOperational,
      });
    },
  };
}
