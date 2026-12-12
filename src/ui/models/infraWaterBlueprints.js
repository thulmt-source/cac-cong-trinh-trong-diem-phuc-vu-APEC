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
   PROJECT 08 — NHÀ MÁY SUẤT ĂN HÀNG KHÔNG PHÚ QUỐC (SCA)
   ========================================================================== */

const SCA_SPATIAL_ZONES = [
  {
    id: 'plant',
    label: 'Nhà máy SCA (~2.400 tỷ)',
    badge: 'GĐ1 dự kiến 1.800 tỷ',
    color: BP_COLORS.teal,
    rect: [42, 76, 336, 344],
    desc: 'Bố trí liền kề Cảng HKQT Phú Quốc, tổ chức dây chuyền lạnh một chiều khép kín theo chuẩn ISO 22000:2018, QSAI và ISO 45001:2018.',
  },
  {
    id: 'airlock',
    label: 'Tuyến đường chuyên dụng Airside',
    badge: 'Khép kín an ninh hàng không',
    color: BP_COLORS.amber,
    rect: [388, 128, 232, 240],
    desc: 'Kết nối trực tiếp nhà máy với sân đỗ tàu bay qua tuyến đường chuyên dụng khép kín an ninh hàng không, loại bỏ rủi ro nhiễm chéo và rút ngắn thời gian tiếp liệu.',
  },
  {
    id: 'apron',
    label: 'Sân đỗ Cảng HKQT Phú Quốc',
    badge: 'Tiếp liệu trực tiếp tàu bay',
    color: BP_COLORS.blue,
    rect: [630, 76, 288, 344],
    desc: 'Xe nâng suất ăn hàng không tiếp cận thẳng cửa khoang phục vụ của tàu bay tại sân đỗ, đáp ứng nhu cầu tăng trưởng mạnh các chuyến bay quốc tế dịp APEC 2027.',
  },
];

const SCA_OPS_ZONES = [
  {
    id: 'cold_chain',
    label: 'Chuỗi lạnh & Chế biến sạch',
    badge: 'ISO 22000:2018 · QSAI',
    color: BP_COLORS.teal,
    rect: [42, 88, 560, 198],
    desc: 'Quy trình một chiều khép kín từ kiểm định nguyên liệu, bảo quản lạnh, chế biến, đóng khay đến cấp đông sâu dưới kiểm soát nghiêm ngặt ISO 22000:2018 và QSAI.',
  },
  {
    id: 'security',
    label: 'Kiểm soát an ninh & An toàn',
    badge: 'ISO 45001:2018 · Airside',
    color: BP_COLORS.amber,
    rect: [614, 88, 304, 198],
    desc: 'Niêm phong khay suất ăn, soi chiếu an ninh hàng không và vận chuyển bằng xe chuyên dụng trực tiếp ra khu bay trong phạm vi kiểm soát khép kín.',
  },
  {
    id: 'dual_output',
    label: 'Đầu ra Hàng không & Phi hàng không',
    badge: 'Phục vụ APEC 2027 & Phú Quốc',
    color: BP_COLORS.green,
    rect: [42, 312, 876, 172],
    desc: 'Song song cung ứng suất ăn cho các hãng bay tại Cảng HKQT Phú Quốc, nhà máy mở rộng cung cấp dịch vụ thực phẩm tiêu chuẩn cao cho lĩnh vực phi hàng không.',
  },
];

function drawParkedWidebody(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 1.6;

  // Fuselage
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 76, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Main swept wings
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(-92, 22);
  ctx.lineTo(-86, 34);
  ctx.lineTo(-14, 14);
  ctx.closePath();
  ctx.fillStyle = '#e6f5fb';
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(14, -12);
  ctx.lineTo(92, 22);
  ctx.lineTo(86, 34);
  ctx.lineTo(14, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tailplane
  ctx.beginPath();
  ctx.moveTo(-8, 54);
  ctx.lineTo(-38, 72);
  ctx.lineTo(-34, 79);
  ctx.lineTo(-6, 68);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(8, 54);
  ctx.lineTo(38, 72);
  ctx.lineTo(34, 79);
  ctx.lineTo(6, 68);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Galley service door markers on port side
  ctx.fillStyle = BP_COLORS.amber;
  ctx.fillRect(-17, -28, 4, 10);
  ctx.fillRect(-17, 24, 4, 10);

  ctx.restore();
}

function drawScaSpatial(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'SƠ ĐỒ MẶT BẰNG LIỀN KỀ KHU BAY & TUYẾN ĐƯỜNG CHUYÊN DỤNG KHÉP KÍN (SCA)',
    'TỔNG ĐẦU TƯ ~2.400 TỶ (GĐ1: 1.800 TỶ) · ISO 22000:2018 · QSAI · ISO 45001:2018'
  );

  // --- LEFT: SCA INDUSTRIAL FACILITY ---
  drawEditorialCard(ctx, 48, 84, 324, 330, { accent: BP_COLORS.teal, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('NHÀ MÁY SUẤT ĂN HÀNG KHÔNG SCA', 64, 108);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 9.5px Manrope, sans-serif';
  ctx.fillText('Vị trí: Liền kề Cảng HKQT Phú Quốc', 64, 124);

  const bays = [
    { y: 140, label: '01 · Tiếp nhận & Kho lạnh nguyên liệu', color: BP_COLORS.blue },
    { y: 196, label: '02 · Chế biến sạch (Chuẩn ISO 22000 / QSAI)', color: BP_COLORS.teal },
    { y: 252, label: '03 · Chia khẩu phần, đóng khay & cấp đông', color: BP_COLORS.green },
    { y: 308, label: '04 · Bến xuất hàng & niêm phong Airside', color: BP_COLORS.amber },
  ];
  bays.forEach((b) => {
    drawRoundedRect(ctx, 64, b.y, 292, 44, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = b.color;
    ctx.fillRect(64, b.y + 8, 4, 28);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 11px "Inter Tight", sans-serif';
    ctx.fillText(b.label, 78, b.y + 26);
  });

  // Animated vertical production pulse inside plant
  const prodY = 148 + ((t * 48) % 192);
  ctx.beginPath();
  ctx.arc(342, prodY, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.teal;
  ctx.fill();

  // --- CENTER: DEDICATED AIRSIDE SECURITY CORRIDOR ---
  const roadTop = 216;
  const roadH = 68;
  ctx.fillStyle = BP_COLORS.asphalt;
  ctx.fillRect(372, roadTop, 266, roadH);
  ctx.strokeStyle = BP_COLORS.amber;
  ctx.lineWidth = 2;
  ctx.strokeRect(372, roadTop, 266, roadH);

  // Center lane dash
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(378, roadTop + roadH / 2);
  ctx.lineTo(632, roadTop + roadH / 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Airside Security Boundary Line (Vertical Airlock)
  const gateX = 505;
  ctx.strokeStyle = BP_COLORS.coral;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(gateX, 86);
  ctx.lineTo(gateX, 412);
  ctx.stroke();
  ctx.setLineDash([]);

  // Security Airlock Checkpoint Box
  drawRoundedRect(ctx, gateX - 46, 152, 92, 46, 6);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.coral;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.coral;
  ctx.font = '700 9px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AN NINH AIRSIDE', gateX, 171);
  ctx.fillStyle = BP_COLORS.ink2;
  ctx.font = '600 9px Manrope, sans-serif';
  ctx.fillText('Kiểm soát khép kín', gateX, 186);
  ctx.textAlign = 'left';

  // Two animated catering hi-lift trucks shuttling outbound & returning
  const outX = 386 + ((t * 58) % 236);
  drawRoundedRect(ctx, outX - 18, roadTop + 10, 36, 14, 3);
  ctx.fillStyle = BP_COLORS.amber;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(outX + 10, roadTop + 12, 6, 10);

  const retX = 622 - ((t * 52 + 80) % 236);
  drawRoundedRect(ctx, retX - 18, roadTop + 44, 36, 14, 3);
  ctx.fillStyle = BP_COLORS.tealBright;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(retX - 16, roadTop + 46, 6, 10);

  drawEntityTag(ctx, 505, 314, 'Tuyến đường chuyên dụng khép kín', BP_COLORS.amber);

  // --- RIGHT: AIRPORT APRON & WIDEBODY AIRCRAFT ---
  drawEditorialCard(ctx, 638, 84, 274, 330, { accent: BP_COLORS.blue, fill: '#fafaf8' });
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('SÂN ĐỖ CẢNG HKQT PHÚ QUỐC', 654, 108);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 9.5px Manrope, sans-serif';
  ctx.fillText('Bàn giao trực tiếp tại cửa khoang tàu bay', 654, 124);

  // Apron stand markings
  ctx.strokeStyle = 'rgba(255, 204, 0, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(786, 144);
  ctx.lineTo(786, 372);
  ctx.stroke();

  drawParkedWidebody(ctx, 786, 258);

  // Pulsing catering service docking beacon at port galley
  const pulse = 5 + ((t * 14) % 9);
  ctx.beginPath();
  ctx.arc(766, 236, pulse, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 204, 0, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Bottom standard summary strip
  drawEditorialCard(ctx, 48, 430, 864, 56, { accent: BP_COLORS.green, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 11.5px "Inter Tight", sans-serif';
  ctx.fillText('Tiêu chuẩn quốc tế áp dụng:', 66, 463);
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 11.5px "Inter Tight", sans-serif';
  ctx.fillText('ISO 22000:2018 (An toàn thực phẩm)  ·  QSAI (Chất lượng suất ăn hàng không)  ·  ISO 45001:2018 (An toàn nghề nghiệp)', 226, 463);

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'SƠ ĐỒ KHÔNG GIAN · NHÀ MÁY SUẤT ĂN HÀNG KHÔNG PHÚ QUỐC (SCA)',
    'Kết nối trực tiếp sân đỗ máy bay qua hành lang an ninh hàng không khép kín'
  );
}

function drawScaOperational(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MÔ HÌNH CHUỖI LẠNH MỘT CHIỀU & TIÊU CHUẨN CHẤT LƯỢNG HÀNG KHÔNG (SCA)',
    'ISO 22000:2018 · QSAI · ISO 45001:2018 · PHỤC VỤ HÀNG KHÔNG & PHI HÀNG KHÔNG'
  );

  const stages = [
    { x: 48, w: 164, n: 'BƯỚC 01', t: 'Kiểm định & Kho lạnh', s: 'Đầu vào truy xuất nguồn gốc, tách biệt vùng sạch', c: BP_COLORS.blue },
    { x: 226, w: 164, n: 'BƯỚC 02', t: 'Chế biến một chiều', s: 'Tuân thủ chuẩn ISO 22000:2018 & QSAI', c: BP_COLORS.teal },
    { x: 404, w: 164, n: 'BƯỚC 03', t: 'Đóng khay & Cấp đông', s: 'Kiểm soát nhiệt độ khép kín theo thực đơn bay', c: BP_COLORS.green },
    { x: 582, w: 164, n: 'BƯỚC 04', t: 'An ninh Airside', s: 'Niêm phong, kiểm tra an ninh hàng không', c: BP_COLORS.amber },
    { x: 760, w: 152, n: 'BƯỚC 05', t: 'Giao tàu bay', s: 'Xe chuyên dụng tiến thẳng sân đỗ Cảng HKQT', c: BP_COLORS.coral },
  ];

  // Horizontal conveyor backbone behind stage cards
  ctx.strokeStyle = 'rgba(36, 164, 211, 0.25)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(120, 186);
  ctx.lineTo(840, 186);
  ctx.stroke();

  stages.forEach((st, idx) => {
    drawEditorialCard(ctx, st.x, 96, st.w, 180, { accent: st.c });
    ctx.fillStyle = st.c;
    ctx.font = '700 9.5px "Inter Tight", sans-serif';
    ctx.fillText(st.n, st.x + 14, 120);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 13.5px "Inter Tight", sans-serif';
    ctx.fillText(st.t, st.x + 14, 144);
    drawWrappedText(ctx, st.s, st.x + 14, 168, st.w - 28, 16, { font: '500 10.5px Manrope, sans-serif' });

    // Active step pulse indicator at bottom of card
    const activeIdx = Math.floor(t * 0.85) % stages.length;
    const isActive = activeIdx === idx;
    drawRoundedRect(ctx, st.x + 14, 244, st.w - 28, 20, 4);
    ctx.fillStyle = isActive ? st.c : '#f5f5f3';
    ctx.fill();
    ctx.fillStyle = isActive ? '#ffffff' : BP_COLORS.muted;
    ctx.font = '700 9px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isActive ? 'ĐANG VẬN HÀNH' : 'CHUỖI KHÉP KÍN', st.x + st.w / 2, 257);
    ctx.textAlign = 'left';
  });

  // Bottom Dual Market Distribution Block
  drawEditorialCard(ctx, 48, 316, 420, 164, { accent: BP_COLORS.teal, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('NHÁNH ĐẦU RA 01 · HÀNG KHÔNG (AIRSIDE)', 66, 342);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 15px "Inter Tight", sans-serif';
  ctx.fillText('Cung ứng suất ăn tại Cảng HKQT Phú Quốc', 66, 366);
  drawWrappedText(
    ctx,
    'Bảo đảm năng lực hậu cần hàng không chất lượng cao cho lượng lớn chuyến bay quốc tế, chuyên cơ và phái đoàn đến Phú Quốc dịp APEC 2027.',
    66,
    390,
    384,
    17,
    { font: '500 11px Manrope, sans-serif' }
  );

  drawEditorialCard(ctx, 492, 316, 420, 164, { accent: BP_COLORS.green, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.green;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('NHÁNH ĐẦU RA 02 · PHI HÀNG KHÔNG', 510, 342);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 15px "Inter Tight", sans-serif';
  ctx.fillText('Dịch vụ thực phẩm chuẩn quốc tế tại đảo', 510, 366);
  drawWrappedText(
    ctx,
    'Mở rộng giá trị khai thác của tổng vốn ~2.400 tỷ đồng (GĐ1: 1.800 tỷ) sang cung ứng thực phẩm chất lượng cao cho hệ sinh thái du lịch – sự kiện Phú Quốc.',
    510,
    390,
    384,
    17,
    { font: '500 11px Manrope, sans-serif' }
  );

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'MÔ HÌNH HOẠT ĐỘNG · NHÀ MÁY SUẤT ĂN HÀNG KHÔNG PHÚ QUỐC (SCA)',
    'Kiểm soát an toàn thực phẩm & an toàn nghề nghiệp theo chuẩn quốc tế'
  );
}

export function renderScaBlueprintModel(mode) {
  const isSpatial = mode === 'spatial';
  return {
    title: isSpatial
      ? 'Mô hình không gian — Nhà máy SCA & tuyến đường chuyên dụng Airside'
      : 'Mô hình hoạt động — Dây chuyền lạnh một chiều chuẩn ISO 22000 & QSAI',
    subtitle: isSpatial
      ? 'Mô phỏng kết nối vật lý liền kề giữa nhà máy SCA (~2.400 tỷ), cổng kiểm soát an ninh khép kín và sân đỗ Cảng HKQT Phú Quốc.'
      : 'Chuỗi quy trình 5 bước kiểm soát nghiêm ngặt từ nguyên liệu đến sân đỗ tàu bay và nhánh dịch vụ thực phẩm phi hàng không.',
    caption: isSpatial
      ? 'Nhấn chọn Nhà máy SCA, Tuyến đường chuyên dụng Airside hoặc Sân đỗ để kiểm tra từng lớp kết nối.'
      : 'Áp dụng đồng thời các chuẩn quốc tế ISO 22000:2018, QSAI và ISO 45001:2018.',
    svg: '',
    mount(hostEl, { paused = false } = {}) {
      return mountInteractiveBlueprintCanvas({
        hostEl,
        ariaLabel: isSpatial ? 'Bản vẽ kết nối Airside Nhà máy suất ăn hàng không SCA' : 'Sơ đồ chuỗi lạnh chuẩn ISO của Nhà máy SCA',
        allLabel: isSpatial ? 'Toàn bộ kết nối Airside' : 'Toàn bộ dây chuyền',
        defaultNote: isSpatial
          ? 'Chọn Nhà máy SCA, Tuyến đường chuyên dụng Airside hoặc Sân đỗ để xem chi tiết.'
          : 'Chọn Chuỗi lạnh, Kiểm soát an ninh hoặc Hai nhánh đầu ra để theo dõi quy trình.',
        zones: isSpatial ? SCA_SPATIAL_ZONES : SCA_OPS_ZONES,
        initialPaused: paused,
        drawFrame: isSpatial ? drawScaSpatial : drawScaOperational,
      });
    },
  };
}

/* ==========================================================================
   PROJECT 09 — TRUNG TÂM GIÁM SÁT, ĐIỀU HÀNH THÔNG MINH (SOC) PHÚ QUỐC
   ========================================================================== */

const SOC_SPATIAL_ZONES = [
  {
    id: 'sensors',
    label: 'Lớp 1 · Camera & Quan trắc hiện trường',
    badge: 'Đa lĩnh vực toàn đảo',
    color: BP_COLORS.teal,
    rect: [42, 82, 248, 396],
    desc: 'Hệ thống camera thông minh và thiết bị quan trắc thu thập dữ liệu thời gian thực về an ninh, giao thông, môi trường, quản lý rừng, trật tự đô thị và tàu thuyền.',
  },
  {
    id: 'datacenter',
    label: 'Lớp 2 · Trung tâm Dữ liệu',
    badge: 'Tích hợp & Phân tích',
    color: BP_COLORS.blue,
    rect: [314, 82, 242, 396],
    desc: 'Hạ tầng máy chủ và trung tâm dữ liệu hợp nhất tiếp nhận luồng tín hiệu liên tục, đồng bộ cơ sở dữ liệu phục vụ chỉ đạo điều hành tập trung.',
  },
  {
    id: 'command',
    label: 'Lớp 3 · Trung tâm Giám sát SOC',
    badge: '~500 tỷ · Sở KH&CN & UBND',
    color: BP_COLORS.amber,
    rect: [580, 82, 338, 396],
    desc: 'Phòng điều hành thông minh (SOC) do Sở KH&CN tỉnh An Giang phối hợp UBND Đặc khu Phú Quốc triển khai, trực quan hóa toàn cảnh đảo để phản ứng nhanh.',
  },
];

const SOC_OPS_ZONES = [
  {
    id: 'pillars',
    label: '4 Lĩnh vực giám sát trọng yếu',
    badge: 'An ninh · Giao thông · Môi trường · KT-XH',
    color: BP_COLORS.teal,
    rect: [42, 82, 876, 212],
    desc: 'Giám sát tập trung 4 trụ cột: An ninh, giao thông, môi trường, kinh tế – xã hội; tích hợp chuyên sâu quản lý rừng, trật tự đô thị và hoạt động tàu thuyền.',
  },
  {
    id: 'progress',
    label: 'Tiến độ 86% (05/12/2026)',
    badge: 'Mục tiêu 31/12/2026',
    color: BP_COLORS.green,
    rect: [42, 314, 876, 174],
    desc: 'Tổng mức đầu tư ~500 tỷ đồng; tính đến mốc 05/12/2026 đã hoàn thành 86% khối lượng, hướng tới mục tiêu hoàn thành 31/12/2026 để sớm vận hành trước APEC 2027.',
  },
];

function drawSocSpatial(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'KIẾN TRÚC 3 LỚP HỆ THỐNG GIÁM SÁT, ĐIỀU HÀNH THÔNG MINH (SOC PHÚ QUỐC)',
    'TỔNG ĐẦU TƯ ~500 TỶ ĐỒNG · SỞ KH&CN AN GIANG & UBND ĐẶC KHU PHÚ QUỐC'
  );

  // --- TIER 1: FIELD SENSOR & CAMERA GRID ---
  drawEditorialCard(ctx, 48, 88, 236, 384, { accent: BP_COLORS.teal, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('LỚP 01 · THU THẬP HIỆN TRƯỜNG', 64, 112);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 14px "Inter Tight", sans-serif';
  ctx.fillText('Camera & Quan trắc', 64, 134);

  const sensors = [
    { t: 'Camera An ninh & Trật tự đô thị', c: BP_COLORS.coral },
    { t: 'Cảm biến & Camera Giao thông', c: BP_COLORS.teal },
    { t: 'Trạm Quan trắc Môi trường & Rừng', c: BP_COLORS.green },
    { t: 'Giám sát Hoạt động Tàu thuyền', c: BP_COLORS.blue },
  ];
  sensors.forEach((sn, i) => {
    const sy = 158 + i * 74;
    drawRoundedRect(ctx, 64, sy, 204, 58, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = sn.c;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Pulsing sensor indicator
    const r = 4 + 1.5 * Math.sin(t * 3.5 + i);
    ctx.beginPath();
    ctx.arc(80, sy + 29, r, 0, Math.PI * 2);
    ctx.fillStyle = sn.c;
    ctx.fill();

    drawWrappedText(ctx, sn.t, 96, sy + 24, 160, 15, { color: BP_COLORS.ink, font: '700 11px "Inter Tight", sans-serif' });

    // Animated telemetry stream from sensor box to Data Center
    const lineY = sy + 29;
    ctx.strokeStyle = 'rgba(36, 164, 211, 0.3)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(284, lineY);
    ctx.lineTo(320, lineY);
    ctx.stroke();

    const px = 284 + ((t * 36 + i * 11) % 36);
    ctx.beginPath();
    ctx.arc(px, lineY, 3, 0, Math.PI * 2);
    ctx.fillStyle = sn.c;
    ctx.fill();
  });

  // --- TIER 2: DATA CENTER ---
  drawEditorialCard(ctx, 320, 88, 230, 384, { accent: BP_COLORS.blue, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('LỚP 02 · HẠ TẦNG LÕI', 336, 112);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 14px "Inter Tight", sans-serif';
  ctx.fillText('Trung tâm Dữ liệu', 336, 134);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '500 10px Manrope, sans-serif';
  ctx.fillText('Tổng hợp, chuẩn hóa & bảo mật dữ liệu', 336, 152);

  // Architectural server rack visualization with live horizontal activity bars
  for (let rack = 0; rack < 4; rack++) {
    const ry = 174 + rack * 66;
    drawRoundedRect(ctx, 336, ry, 198, 52, 6);
    ctx.fillStyle = '#fafaf8';
    ctx.fill();
    ctx.strokeStyle = 'rgba(171, 105, 206, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Server rack LEDs & animated load bar
    const load = 0.42 + 0.35 * Math.sin(t * 2.1 + rack * 1.3);
    ctx.fillStyle = BP_COLORS.blue;
    ctx.fillRect(348, ry + 14, 174 * load, 8);
    ctx.fillStyle = '#d8eff8';
    ctx.fillRect(348 + 174 * load, ry + 14, 174 * (1 - load), 8);

    ctx.fillStyle = BP_COLORS.ink2;
    ctx.font = '600 9.5px Manrope, sans-serif';
    const rackLabels = [
      'Cụm xử lý Video & An ninh',
      'Cụm điều phối Giao thông & Biển',
      'Cụm dữ liệu Môi trường & Rừng',
      'Cụm phân tích Kinh tế – Xã hội',
    ];
    ctx.fillText(rackLabels[rack], 348, ry + 40);

    // Connector from Data Center to SOC
    const cy = ry + 26;
    ctx.strokeStyle = 'rgba(255, 204, 0, 0.38)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(550, cy);
    ctx.lineTo(586, cy);
    ctx.stroke();

    const px2 = 550 + ((t * 40 + rack * 9) % 36);
    ctx.beginPath();
    ctx.arc(px2, cy, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = BP_COLORS.amber;
    ctx.fill();
  }

  // --- TIER 3: SOC / IOC COMMAND ROOM ---
  drawEditorialCard(ctx, 586, 88, 326, 384, { accent: BP_COLORS.amber, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.amber;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('LỚP 03 · CHỈ HUY & PHẢN ỨNG NHANH', 602, 112);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 14px "Inter Tight", sans-serif';
  ctx.fillText('Trung tâm Giám sát SOC Phú Quốc', 602, 134);

  // Command Center Multi-Screen Video Wall (clean dark architectural display inset)
  drawRoundedRect(ctx, 602, 152, 294, 178, 8);
  ctx.fillStyle = BP_COLORS.asphalt;
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 2x2 live operational quadrant tiles inside command wall
  const quads = [
    { x: 612, y: 162, label: 'AN NINH · ĐÔ THỊ', col: BP_COLORS.coral },
    { x: 754, y: 162, label: 'GIAO THÔNG · TÀU THUYỀN', col: BP_COLORS.tealBright },
    { x: 612, y: 246, label: 'MÔI TRƯỜNG · RỪNG', col: '#42AE85' },
    { x: 754, y: 246, label: 'KINH TẾ – XÃ HỘI', col: BP_COLORS.amberLight },
  ];
  quads.forEach((q, idx) => {
    drawRoundedRect(ctx, q.x, q.y, 132, 74, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = q.col;
    ctx.font = '700 8.5px "Inter Tight", sans-serif';
    ctx.fillText(q.label, q.x + 8, q.y + 16);

    // Live animated waveform telemetry line
    ctx.strokeStyle = q.col;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let sx = 0; sx <= 114; sx += 6) {
      const sy = q.y + 48 + Math.sin(sx * 0.12 + t * 3 + idx * 1.6) * 10 * Math.cos(sx * 0.04 + idx);
      if (sx === 0) ctx.moveTo(q.x + 9 + sx, sy);
      else ctx.lineTo(q.x + 9 + sx, sy);
    }
    ctx.stroke();
  });

  // Command Desk Summary below video wall
  drawWrappedText(
    ctx,
    'Hợp nhất dữ liệu toàn đặc khu trên một màn hình điều hành tập trung, hỗ trợ ra quyết định tức thời về an ninh, điều tiết giao thông và ứng phó sự cố trong Tuần lễ Cấp cao APEC 2027.',
    602,
    356,
    294,
    17,
    { font: '500 10.5px Manrope, sans-serif' }
  );

  // Verified status pill inside SOC card
  drawRoundedRect(ctx, 602, 434, 294, 24, 5);
  ctx.fillStyle = BP_COLORS.greenSoft;
  ctx.fill();
  ctx.fillStyle = BP_COLORS.green;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIẾN ĐỘ 86% (05/12/2026) · MỤC TIÊU HOÀN THÀNH 31/12/2026', 749, 450);
  ctx.textAlign = 'left';

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'SƠ ĐỒ KHÔNG GIAN · TRUNG TÂM GIÁM SÁT, ĐIỀU HÀNH THÔNG MINH (SOC)',
    'Kết nối thời gian thực: Hiện trường → Trung tâm Dữ liệu → Phòng điều hành SOC'
  );
}

function drawSocOperational(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MÔ HÌNH GIÁM SÁT 4 LĨNH VỰC & TIẾN ĐỘ HOÀN THÀNH SOC PHÚ QUỐC (86%)',
    'MỤC TIÊU HOÀN THÀNH 31/12/2026 · NỀN TẢNG QUẢN TRỊ ĐÔ THỊ THÔNG MINH'
  );

  // Top 4 Monitoring Pillars
  const pillars = [
    { x: 46, c: BP_COLORS.coral, k: 'LĨNH VỰC 01', t: 'An ninh & Trật tự đô thị', d: 'Giám sát khu vực trọng điểm, tuyến đường lễ tân và trật tự đô thị toàn đảo.' },
    { x: 268, c: BP_COLORS.teal, k: 'LĨNH VỰC 02', t: 'Giao thông & Tàu thuyền', d: 'Điều tiết lưu lượng đường bộ, sân bay – APEC và quản lý hoạt động tàu thuyền.' },
    { x: 490, c: BP_COLORS.green, k: 'LĨNH VỰC 03', t: 'Môi trường & Quản lý rừng', d: 'Quan trắc chất lượng môi trường, tài nguyên thiên nhiên và bảo vệ rừng Phú Quốc.' },
    { x: 712, c: BP_COLORS.amber, k: 'LĨNH VỰC 04', t: 'Kinh tế – Xã hội', d: 'Tổng hợp chỉ số vận hành đặc khu, hỗ trợ điều hành nhanh của chính quyền.' },
  ];

  const activePillar = Math.floor(t * 0.9) % 4;
  pillars.forEach((p, idx) => {
    drawEditorialCard(ctx, p.x, 90, 204, 196, {
      accent: p.c,
      fill: activePillar === idx ? '#ffffff' : '#ffffff',
      border: activePillar === idx ? p.c : 'rgba(17,17,17,0.14)',
    });
    ctx.fillStyle = p.c;
    ctx.font = '700 9.5px "Inter Tight", sans-serif';
    ctx.fillText(p.k, p.x + 14, 114);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 14px "Inter Tight", sans-serif';
    ctx.fillText(p.t, p.x + 14, 140);
    drawWrappedText(ctx, p.d, p.x + 14, 166, 176, 16, { font: '500 10.5px Manrope, sans-serif' });

    // Live pulsing heartbeat bar
    const pulseW = 52 + 44 * (0.5 + 0.5 * Math.sin(t * 2.5 + idx));
    ctx.fillStyle = 'rgba(17,17,17,0.06)';
    ctx.fillRect(p.x + 14, 258, 176, 8);
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x + 14, 258, pulseW, 8);
  });

  // Bottom Verified Progress Bar (86% on 05/12/2026 -> 31/12/2026)
  drawEditorialCard(ctx, 46, 320, 870, 162, { accent: BP_COLORS.green, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.green;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('TIẾN ĐỘ TRIỂN KHAI XÁC MINH · TỔNG MỨC ĐẦU TƯ ~500 TỶ ĐỒNG', 66, 346);

  const bx = 66;
  const by = 368;
  const bw = 830;
  const bh = 28;
  const pct = 0.86;

  drawRoundedRect(ctx, bx, by, bw, bh, 6);
  ctx.fillStyle = '#f2f2f0';
  ctx.fill();

  const fw = bw * pct;
  drawRoundedRect(ctx, bx, by, fw, bh, 6);
  ctx.fillStyle = BP_COLORS.green;
  ctx.fill();

  // Animated sheen inside 86% progress fill
  ctx.save();
  drawRoundedRect(ctx, bx, by, fw, bh, 6);
  ctx.clip();
  const sh = (t * 28) % 24;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 6;
  for (let x = bx - 24 + sh; x < bx + fw + 24; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, by + bh);
    ctx.lineTo(x + 14, by);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 11.5px "Inter Tight", sans-serif';
  ctx.fillText('ĐÃ HOÀN THÀNH 86% · CẬP NHẬT 05/12/2026', bx + 16, by + 18.5);

  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Mục tiêu 31/12/2026', bx + bw - 10, by + 18);
  ctx.textAlign = 'left';

  drawWrappedText(
    ctx,
    'Trung tâm SOC Phú Quốc nằm trong nhóm công trình về đích sớm nhất trước thềm APEC 2027, tạo lập nền tảng điều hành đô thị thông minh lâu dài cho Đặc khu Phú Quốc.',
    66,
    424,
    820,
    17,
    { font: '500 11px Manrope, sans-serif' }
  );

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'MÔ HÌNH HOẠT ĐỘNG · TRUNG TÂM GIÁM SÁT, ĐIỀU HÀNH THÔNG MINH (SOC)',
    'Số liệu tiến độ 86% (05/12/2026) và mục tiêu 31/12/2026 trích từ tài liệu nguồn'
  );
}

export function renderSocBlueprintModel(mode) {
  const isSpatial = mode === 'spatial';
  return {
    title: isSpatial
      ? 'Mô hình không gian — Kiến trúc 3 lớp Camera · Dữ liệu · Trung tâm SOC'
      : 'Mô hình hoạt động — 4 lĩnh vực giám sát & tiến độ 86% (05/12/2026)',
    subtitle: isSpatial
      ? 'Trực quan hóa luồng dữ liệu từ mạng lưới camera – quan trắc toàn đảo về Trung tâm Dữ liệu và phòng điều hành SOC Phú Quốc.'
      : 'Giám sát hợp nhất an ninh, giao thông, môi trường, kinh tế – xã hội; mục tiêu hoàn thành sớm ngày 31/12/2026.',
    caption: isSpatial
      ? 'Nhấn từng lớp hệ thống để xem chức năng của hạ tầng cảm biến, trung tâm dữ liệu và phòng giám sát SOC.'
      : 'Chủ đầu tư phối hợp: Sở Khoa học & Công nghệ tỉnh An Giang và UBND Đặc khu Phú Quốc (~500 tỷ đồng).',
    svg: '',
    mount(hostEl, { paused = false } = {}) {
      return mountInteractiveBlueprintCanvas({
        hostEl,
        ariaLabel: isSpatial ? 'Bản vẽ kiến trúc 3 lớp Trung tâm SOC Phú Quốc' : 'Sơ đồ 4 lĩnh vực giám sát và tiến độ SOC Phú Quốc',
        allLabel: isSpatial ? 'Toàn bộ kiến trúc SOC' : 'Toàn bộ vận hành',
        defaultNote: isSpatial
          ? 'Chọn lớp Cảm biến hiện trường, Trung tâm Dữ liệu hoặc Phòng giám sát SOC để xem chi tiết.'
          : 'Chọn nhóm 4 lĩnh vực giám sát hoặc tiến độ xác minh 86% để kiểm tra thông số.',
        zones: isSpatial ? SOC_SPATIAL_ZONES : SOC_OPS_ZONES,
        initialPaused: paused,
        drawFrame: isSpatial ? drawSocSpatial : drawSocOperational,
      });
    },
  };
}

/* ==========================================================================
   PROJECT 10 — HỒ NƯỚC CỬA CẠN
   ========================================================================== */

const CUACAN_SPATIAL_ZONES = [
  {
    id: 'reservoir',
    label: 'Lòng hồ Cửa Cạn (~7,5 triệu m³)',
    badge: 'Khu vực Bắc Phú Quốc',
    color: BP_COLORS.blue,
    rect: [42, 82, 304, 344],
    desc: 'Hồ chứa nước ngọt quy mô lớn nhất tại Bắc đảo Phú Quốc với dung tích thiết kế khoảng 7,5 triệu m³, thu gom và tích trữ nguồn nước tự nhiên ổn định.',
  },
  {
    id: 'dam_intake',
    label: 'Đập ngăn & Cửa lấy nước',
    badge: 'Điều tiết thủy lực',
    color: BP_COLORS.amber,
    rect: [352, 82, 134, 344],
    desc: 'Kết cấu đập ngăn nước và tháp thu nước thô dẫn qua đường ống áp lực về cụm nhà máy xử lý nước sạch.',
  },
  {
    id: 'treatment',
    label: 'Nhà máy xử lý & Tuyến ống',
    badge: '~49.500 m³/ngày đêm',
    color: BP_COLORS.teal,
    rect: [494, 82, 424, 344],
    desc: 'Hệ thống xử lý nước sạch công suất thiết kế khoảng 49.500 m³/ngày đêm kết hợp mạng lưới tuyến ống truyền tải (tổng mức đầu tư điều chỉnh ~1.316 tỷ đồng).',
  },
];

const CUACAN_OPS_ZONES = [
  {
    id: 'rain_storage',
    label: 'Tích trữ mùa mưa (~7,5 triệu m³)',
    badge: 'Nguồn dự trữ Bắc đảo',
    color: BP_COLORS.blue,
    rect: [42, 86, 420, 194],
    desc: 'Tích trữ nguồn nước mặt quy mô ~7,5 triệu m³ trong mùa mưa, tạo nguồn dự trữ chiến lược chủ động ứng phó biến động mùa khô trên đảo.',
  },
  {
    id: 'supply_dry',
    label: 'Xử lý & Cấp nước (~49.500 m³/ngày)',
    badge: 'Hoàn thành trước 30/6/2027',
    color: BP_COLORS.teal,
    rect: [484, 86, 434, 194],
    desc: 'Duy trì công suất cấp nước sạch ổn định ~49.500 m³/ngày đêm qua nhà máy xử lý và tuyến ống truyền tải, dự kiến hoàn thành trước 30/6/2027.',
  },
  {
    id: 'sectors',
    label: 'Phục vụ Sinh hoạt · Du lịch · APEC',
    badge: 'An ninh nguồn nước Bắc đảo',
    color: BP_COLORS.green,
    rect: [42, 304, 876, 178],
    desc: 'Bảo đảm cấp nước an toàn cho nhu cầu sinh hoạt, sản xuất, dịch vụ du lịch và đáp ứng lượng khách tăng cao trong năm APEC 2027.',
  },
];

function drawCuaCanSpatial(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'MẶT CẮT THỦY LỰC HỒ CHỨA CỬA CẠN (~7,5 TRIỆU M³) & NHÀ MÁY XỬ LÝ NƯỚC',
    'CÔNG SUẤT ~49.500 M³/NGÀY ĐÊM · ĐẦU TƯ ĐIỀU CHỈNH ~1.316 TỶ · TRƯỚC 30/6/2027'
  );

  const groundY = 368;
  const waterSurfaceY = 176;

  // --- LEFT: RESERVOIR BASIN WITH LIVE WATER SURFACE ---
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(52, waterSurfaceY);
  for (let wx = 52; wx <= 368; wx += 8) {
    const wy = waterSurfaceY + Math.sin(wx * 0.045 + t * 2.4) * 3;
    ctx.lineTo(wx, wy);
  }
  ctx.lineTo(368, groundY);
  ctx.lineTo(52, groundY);
  ctx.closePath();
  ctx.fillStyle = BP_COLORS.seaDeep;
  ctx.fill();

  // Animated water wave highlight lines
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let wx = 52; wx <= 368; wx += 8) {
    const wy = waterSurfaceY + Math.sin(wx * 0.045 + t * 2.4) * 3;
    if (wx === 52) ctx.moveTo(wx, wy);
    else ctx.lineTo(wx, wy);
  }
  ctx.stroke();

  // Sub-surface horizontal hydrostatic contour ripples
  ctx.strokeStyle = 'rgba(171, 105, 206, 0.22)';
  ctx.lineWidth = 1;
  [218, 260, 304].forEach((ly, i) => {
    ctx.beginPath();
    for (let wx = 66; wx <= 346; wx += 14) {
      const wy = ly + Math.sin(wx * 0.04 + t * 1.6 + i) * 2;
      if (wx === 66) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();
  });
  ctx.restore();

  // Reservoir Callout Box inside water
  drawRoundedRect(ctx, 74, 214, 212, 82, 8);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('LÒNG HỒ CHỨA CỬA CẠN · BẮC ĐẢO', 88, 236);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 20px "Inter Tight", sans-serif';
  ctx.fillText('~7,5 triệu m³', 88, 264);
  ctx.fillStyle = BP_COLORS.muted;
  ctx.font = '600 9.5px Manrope, sans-serif';
  ctx.fillText('Dung tích tích trữ thiết kế', 88, 282);

  // --- CENTER-LEFT: DAM EMBANKMENT & INTAKE TOWER ---
  ctx.beginPath();
  ctx.moveTo(356, groundY);
  ctx.lineTo(392, 148);
  ctx.lineTo(432, 148);
  ctx.lineTo(476, groundY);
  ctx.closePath();
  ctx.fillStyle = '#ecece9';
  ctx.fill();
  ctx.strokeStyle = BP_COLORS.ink2;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Intake tower submerged on wet face
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = BP_COLORS.amber;
  ctx.lineWidth = 1.4;
  ctx.fillRect(344, 152, 22, 168);
  ctx.strokeRect(344, 152, 22, 168);

  ctx.fillStyle = BP_COLORS.amber;
  ctx.font = '700 9px "Inter Tight", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ĐẬP NGĂN', 412, 138);
  ctx.fillText('& CỬA THU', 355, 140);
  ctx.textAlign = 'left';

  // Raw-water hydraulic conduit through dam base into treatment plant
  ctx.strokeStyle = BP_COLORS.blue;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(355, 312);
  ctx.lineTo(520, 312);
  ctx.stroke();

  // Animated water beads through raw-water pipe
  for (let i = 0; i < 4; i++) {
    const px = 360 + ((t * 48 + i * 40) % 156);
    ctx.beginPath();
    ctx.arc(px, 312, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  // --- CENTER-RIGHT: WATER TREATMENT PLANT (~49.500 m³/day) ---
  drawEditorialCard(ctx, 514, 132, 244, 236, { accent: BP_COLORS.teal, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('NHÀ MÁY XỬ LÝ NƯỚC CỬA CẠN', 530, 156);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 17px "Inter Tight", sans-serif';
  ctx.fillText('~49.500 m³/ngày đêm', 530, 180);

  // 3 hydraulic treatment basins
  const basins = [
    { x: 530, label: 'Lắng', col: '#24A4D3' },
    { x: 604, label: 'Lọc', col: '#24A4D3' },
    { x: 678, label: 'Khử trùng', col: BP_COLORS.teal },
  ];
  basins.forEach((bs, idx) => {
    drawRoundedRect(ctx, bs.x, 206, 64, 108, 5);
    ctx.fillStyle = '#e9f6fb';
    ctx.fill();
    ctx.strokeStyle = bs.col;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Animated basin water level
    const lvl = 70 + Math.sin(t * 2 + idx) * 4;
    ctx.fillStyle = bs.col;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(bs.x + 2, 312 - lvl, 60, lvl);
    ctx.globalAlpha = 1;

    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 10px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(bs.label, bs.x + 32, 336);
    ctx.textAlign = 'left';
  });

  // --- RIGHT: CLEAN WATER TRANSMISSION MAINS ---
  drawEditorialCard(ctx, 782, 132, 130, 236, { accent: BP_COLORS.green, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.green;
  ctx.font = '700 9.5px "Inter Tight", sans-serif';
  ctx.fillText('TUYẾN ỐNG', 796, 156);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 13px "Inter Tight", sans-serif';
  ctx.fillText('Truyền tải', 796, 176);
  ctx.fillText('nước sạch', 796, 194);
  drawWrappedText(
    ctx,
    'Cấp nước ổn định cho Bắc đảo và hòa lưới nước sạch phục vụ dân sinh, du lịch & APEC 2027.',
    796,
    218,
    102,
    15,
    { font: '500 10px Manrope, sans-serif' }
  );

  // Clean-water pipe connecting treatment plant -> transmission box
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(758, 286);
  ctx.lineTo(782, 286);
  ctx.stroke();

  // Continuous geological datum floor
  ctx.fillStyle = '#ecece9';
  ctx.fillRect(48, groundY, 864, 18);
  ctx.strokeStyle = '#666666';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(48, groundY);
  ctx.lineTo(912, groundY);
  ctx.stroke();

  // Bottom engineering specs strip
  drawEditorialCard(ctx, 48, 408, 864, 74, { accent: BP_COLORS.blue, fill: '#ffffff' });
  const specs = [
    ['VỊ TRÍ', 'Khu vực Cửa Cạn, Bắc Phú Quốc'],
    ['DUNG TÍCH HỒ', '~7,5 triệu m³'],
    ['CẤP NƯỚC', '~49.500 m³/ngày đêm'],
    ['TỔNG MỨC ĐT ĐIỀU CHỈNH', '~1.316 tỷ đồng · Trước 30/6/2027'],
  ];
  specs.forEach(([k, v], i) => {
    const sx = 66 + i * 212;
    ctx.fillStyle = BP_COLORS.muted;
    ctx.font = '700 9px "Inter Tight", sans-serif';
    ctx.fillText(k, sx, 434);
    ctx.fillStyle = BP_COLORS.ink;
    ctx.font = '700 12.5px "Inter Tight", sans-serif';
    ctx.fillText(v, sx, 456);
  });

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'SƠ ĐỒ KHÔNG GIAN · HỒ NƯỚC CỬA CẠN',
    'Chuỗi thủy lực đồng bộ: Hồ chứa 7,5 triệu m³ → Nhà máy xử lý → Tuyến ống truyền tải'
  );
}

function drawCuaCanOperational(ctx, t, { focusZone }) {
  drawBlueprintGrid(ctx);
  drawBlueprintHeader(
    ctx,
    'CHU TRÌNH ĐIỀU TIẾT NGUỒN NƯỚC NGỌT THEO MÙA · HỒ CỬA CẠN',
    'TÍCH TRỮ ~7,5 TRIỆU M³ · CẤP ~49.500 M³/NGÀY ĐÊM · HOÀN THÀNH TRƯỚC 30/6/2027'
  );

  // 2 Top Hydraulic Flow Cards
  drawEditorialCard(ctx, 48, 92, 408, 180, { accent: BP_COLORS.blue });
  ctx.fillStyle = BP_COLORS.blue;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('GIAI ĐOẠN 01 · TÍCH TRỮ MÙA MƯA', 66, 118);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 18px "Inter Tight", sans-serif';
  ctx.fillText('Dự trữ ~7,5 triệu m³ nước thô', 66, 146);
  drawWrappedText(
    ctx,
    'Thu gom nước mặt tự nhiên tại lưu vực Cửa Cạn (Bắc đảo), chủ động nguồn nước ngọt chiến lược cho mùa khô và giai đoạn cao điểm sự kiện.',
    66,
    172,
    372,
    17,
    { font: '500 11px Manrope, sans-serif' }
  );

  // Live animated storage gauge bar
  const fillRatio = 0.72 + 0.14 * Math.sin(t * 1.1);
  drawRoundedRect(ctx, 66, 236, 372, 18, 4);
  ctx.fillStyle = '#e4f4fa';
  ctx.fill();
  drawRoundedRect(ctx, 66, 236, 372 * fillRatio, 18, 4);
  ctx.fillStyle = BP_COLORS.blue;
  ctx.fill();

  // Animated bridge arrow between Top Left and Top Right
  ctx.strokeStyle = BP_COLORS.teal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(456, 182);
  ctx.lineTo(492, 182);
  ctx.stroke();
  const apx = 456 + ((t * 32) % 36);
  ctx.beginPath();
  ctx.arc(apx, 182, 4, 0, Math.PI * 2);
  ctx.fillStyle = BP_COLORS.teal;
  ctx.fill();

  drawEditorialCard(ctx, 492, 92, 420, 180, { accent: BP_COLORS.teal });
  ctx.fillStyle = BP_COLORS.teal;
  ctx.font = '700 10px "Inter Tight", sans-serif';
  ctx.fillText('GIAI ĐOẠN 02 · XỬ LÝ & TRUYỀN TẢI', 510, 118);
  ctx.fillStyle = BP_COLORS.ink;
  ctx.font = '700 18px "Inter Tight", sans-serif';
  ctx.fillText('Cấp ổn định ~49.500 m³/ngày đêm', 510, 146);
  drawWrappedText(
    ctx,
    'Nước thô qua nhà máy xử lý đạt chuẩn và bơm vào hệ thống tuyến ống truyền tải liên vùng. Tổng mức đầu tư điều chỉnh ~1.316 tỷ đồng; hoàn thành trước 30/6/2027.',
    510,
    172,
    384,
    17,
    { font: '500 11px Manrope, sans-serif' }
  );

  // Animated flow pulses inside right gauge
  drawRoundedRect(ctx, 510, 236, 384, 18, 4);
  ctx.fillStyle = '#e4f4fa';
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    const ux = 518 + ((t * 72 + i * 64) % 368);
    drawRoundedRect(ctx, ux, 239, 26, 12, 3);
    ctx.fillStyle = BP_COLORS.teal;
    ctx.fill();
  }

  // Bottom 4 Demand Sectors Served
  drawEditorialCard(ctx, 48, 308, 864, 170, { accent: BP_COLORS.green, fill: '#ffffff' });
  ctx.fillStyle = BP_COLORS.green;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.fillText('GIAI ĐOẠN 03 · BẢO ĐẢM AN NINH NƯỚC NGỌT CHO 4 NHÓM NHU CẦU TRỌNG YẾU', 66, 336);

  const demands = [
    ['Sinh hoạt dân cư', 'Ổn định nguồn nước sạch cho người dân Bắc đảo & trung tâm Phú Quốc.'],
    ['Sản xuất & Kinh tế', 'Hỗ trợ hạ tầng kỹ thuật phát triển kinh tế địa phương bền vững.'],
    ['Dịch vụ & Du lịch', 'Đáp ứng nhu cầu tăng mạnh tại hệ thống khách sạn, khu nghỉ dưỡng.'],
    ['Cao điểm APEC 2027', 'Sẵn sàng vận hành trước 30/6/2027 phục vụ chuỗi sự kiện quốc tế.'],
  ];
  demands.forEach(([hd, bd], i) => {
    const dx = 66 + i * 210;
    drawRoundedRect(ctx, dx, 356, 196, 102, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(66, 174, 133, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = BP_COLORS.green;
    ctx.font = '700 12px "Inter Tight", sans-serif';
    ctx.fillText(hd, dx + 12, 380);
    drawWrappedText(ctx, bd, dx + 12, 400, 172, 15, { font: '500 10px Manrope, sans-serif' });
  });

  if (focusZone) drawZoneHighlight(ctx, focusZone);

  drawBlueprintFooter(
    ctx,
    'MÔ HÌNH HOẠT ĐỘNG · HỒ NƯỚC CỬA CẠN',
    'Hoàn thành dự kiến trước 30/6/2027 · Phối hợp cùng Hồ Dương Đông 2 bảo đảm an ninh nước đảo'
  );
}

export function renderCuaCanBlueprintModel(mode) {
  const isSpatial = mode === 'spatial';
  return {
    title: isSpatial
      ? 'Mô hình không gian — Mặt cắt thủy lực Hồ Cửa Cạn (~7,5 triệu m³)'
      : 'Mô hình hoạt động — Điều tiết mùa mưa – mùa khô (~49.500 m³/ngày đêm)',
    subtitle: isSpatial
      ? 'Mô phỏng đầy đủ chuỗi công trình thủy lợi: lòng hồ chứa ~7,5 triệu m³, đập ngăn – cửa thu, nhà máy xử lý và tuyến ống truyền tải.'
      : 'Cơ chế tích trữ mùa mưa, xử lý nước sạch và cấp nước ổn định cho dân sinh, du lịch và cao điểm APEC 2027 trước mốc 30/6/2027.',
    caption: isSpatial
      ? 'Chọn lòng hồ chứa, đập ngăn hoặc nhà máy xử lý để xem thông số thiết kế đã xác minh.'
      : 'Tổng mức đầu tư điều chỉnh ~1.316 tỷ đồng; khu vực Cửa Cạn, Bắc Phú Quốc.',
    svg: '',
    mount(hostEl, { paused = false } = {}) {
      return mountInteractiveBlueprintCanvas({
        hostEl,
        ariaLabel: isSpatial ? 'Bản vẽ mặt cắt thủy lực Hồ nước Cửa Cạn' : 'Sơ đồ chu trình cấp nước Hồ Cửa Cạn',
        allLabel: isSpatial ? 'Toàn chuỗi thủy lực' : 'Toàn bộ chu trình',
        defaultNote: isSpatial
          ? 'Chọn lòng hồ 7,5 triệu m³, đập ngăn hoặc nhà máy xử lý 49.500 m³/ngày để xem chi tiết.'
          : 'Chọn giai đoạn tích trữ, xử lý cấp nước hoặc 4 nhóm nhu cầu để xem chi tiết.',
        zones: isSpatial ? CUACAN_SPATIAL_ZONES : CUACAN_OPS_ZONES,
        initialPaused: paused,
        drawFrame: isSpatial ? drawCuaCanSpatial : drawCuaCanOperational,
      });
    },
  };
}
