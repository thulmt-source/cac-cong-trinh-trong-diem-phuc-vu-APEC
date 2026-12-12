/**
 * Interactive Architectural Aviation Monograph & Real-Logic Simulation Engine
 * for Project 01: Mở rộng Cảng Hàng không Quốc tế Phú Quốc (1.050 ha · ICAO 4E).
 *
 * Style: Clean Editorial Architectural Plan & Data Journalism Motion Graphics
 * (harmonized natively with the Phú Quốc coastal map palette: #ffffff, #e4f4fa, #24A4D3, #111111).
 *
 * Two strictly logical, real-physics interactive modes on Retina-DPI HTML5 <canvas>:
 *  1. SPATIAL ('spatial'): Scaled top-down architectural masterplan of the 1.050 ha ICAO 4E expansion:
 *     - Real 3-layer spatial zoning: Airside (Khu bay) -> Terminal Core (Nhà ga T2 & VIP) -> Landside (LRT & ĐT.975)
 *     - True ICAO 4E runway separation: Runway 1 (3.500 m, Landing) & Runway 2 (3.500 m, Takeoff)
 *     - Real aviation kinematics: Approach -> Touchdown tire puff -> Deceleration -> 30° Rapid-Exit Taxiway ->
 *       Parallel Taxiway -> Dock at T2 Contact Gate / VIP Apron; and Pushback -> Holding Point -> Line-up ->
 *       Acceleration roll -> Liftoff climb!
 *     - Sculpted architectural roof plans: Nhà ga T2 (Phượng Hoàng lửa) with aerobridges + Nhà ga VIP (Cá đại bàng biển)
 *     - Live 360° ATC radar sweep + interactive clickable/hoverable architectural zone inspection
 *
 *  2. OPERATIONAL ('operational'): True chronological Smart Airport flow simulator (Changi Airport Group):
 *     - Luồng 1 (Hành khách T2): Tiếp cận LRT -> Check-in & Sinh trắc học -> Soi chiếu Smiths Detection (Đức) ->
 *       Phòng chờ Nhà ga T2 -> Cầu ống lồng lên tàu bay thân rộng
 *     - Luồng 2 (Nguyên thủ & Đoàn APEC): Chuyên cơ sân đỗ VIP -> Nhà ga VIP (Cá đại bàng biển) -> Tuyến ưu tiên APEC
 *     - Lớp điều phối trên cùng: Trung tâm quản trị TAM (Total Airport Management) với luồng dữ liệu đồng bộ
 *     - Biểu đồ năng lực khai thác thực tế: 20–24 triệu khách/năm (2030) -> 50 triệu khách/năm (2050)
 */

const W = 960;
const H_SPATIAL = 560;
const H_OPERATIONAL = 540;

const PALETTE = {
  bg: '#ffffff',
  sea: '#e4f4fa',
  seaLine: '#7bc9e6',
  land: '#ffffff',
  turf: '#f2f9e5',
  turfStroke: '#98C44C',
  grid: 'rgba(17, 17, 17, 0.05)',
  ink: '#111111',
  ink2: '#2e2e2e',
  muted: '#666666',
  teal: '#24A4D3',
  tealBright: '#42AE85',
  tealSoft: 'rgba(36, 164, 211, 0.12)',
  asphalt: '#161616',
  asphaltLight: '#333333',
  taxiway: '#ecece9',
  taxiwayEdge: '#c8c8c4',
  apron: '#f5f5f3',
  amber: '#E1674C',
  amberLight: '#FFCC00',
  coral: '#E1674C',
  coralSoft: 'rgba(225, 103, 76, 0.12)',
  green: '#42AE85',
  white: '#ffffff',
};

/* ============================================================================
   POLYLINE KINEMATIC PATH HELPER (Arc-length parameterized for smooth speed)
   ============================================================================ */
function buildPolyline(points) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len > 0.001) {
      segs.push({ x1, y1, x2, y2, len, start: total, angle: Math.atan2(y2 - y1, x2 - x1) });
      total += len;
    }
  }
  return {
    total,
    sample(tNorm) {
      const d = Math.max(0, Math.min(1, tNorm)) * total;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        if (d <= s.start + s.len || i === segs.length - 1) {
          const local = s.len > 0 ? Math.max(0, Math.min(1, (d - s.start) / s.len)) : 0;
          // Smooth corner heading blend near segment junctions
          let angle = s.angle;
          if (local > 0.82 && i < segs.length - 1) {
            angle = lerpAngle(s.angle, segs[i + 1].angle, (local - 0.82) / 0.18 * 0.5);
          } else if (local < 0.18 && i > 0) {
            angle = lerpAngle(segs[i - 1].angle, s.angle, 0.5 + (local / 0.18) * 0.5);
          }
          return {
            x: s.x1 + (s.x2 - s.x1) * local,
            y: s.y1 + (s.y2 - s.y1) * local,
            angle,
          };
        }
      }
      const last = points[points.length - 1];
      return { x: last[0], y: last[1], angle: 0 };
    },
  };
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + diff * t;
}

/* ============================================================================
   CRISP ARCHITECTURAL AIRCRAFT SILHOUETTE (Wide-Body B787 / A350 Plan View)
   ============================================================================ */
function drawPlanAircraft(ctx, x, y, angle, scale = 1, { fill = '#ffffff', stroke = '#111111', accent = '#24A4D3', altitude = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);

  // Soft ground elevation shadow (shifts cleanly when airborne!)
  const shOffset = 3 + altitude * 14;
  ctx.save();
  ctx.translate(shOffset * 0.5, shOffset);
  ctx.rotate(angle);
  ctx.scale(scale * (1 - altitude * 0.08), scale * (1 - altitude * 0.08));
  ctx.fillStyle = `rgba(17, 17, 17, ${Math.max(0.06, 0.22 - altitude * 0.12)})`;
  traceAircraftHull(ctx);
  ctx.fill();
  ctx.restore();

  // Aircraft body (grows subtly with climb altitude)
  const airScale = scale * (1 + altitude * 0.26);
  ctx.rotate(angle);
  ctx.scale(airScale, airScale);

  // Main swept wings + fuselage
  traceAircraftHull(ctx);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.15 / airScale;
  ctx.strokeStyle = stroke;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Engine pods (4 wide-body / twin-aisle turbofan nacelles)
  ctx.fillStyle = '#555555';
  for (const [ex, ey] of [
    [1.5, -8.5],
    [-2.5, -14.5],
    [1.5, 8.5],
    [-2.5, 14.5],
  ]) {
    ctx.beginPath();
    ctx.roundRect(ex - 2.6, ey - 1.3, 5.2, 2.6, 1.2);
    ctx.fill();
  }

  // Tail fin stripe & cockpit glass
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-17, 0);
  ctx.lineTo(-10.5, -1.6);
  ctx.lineTo(-10.5, 1.6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(14.2, 0, 1.8, -1.1, 1.1);
  ctx.fill();

  ctx.restore();
}

function traceAircraftHull(ctx) {
  ctx.beginPath();
  // Nose -> right leading wing -> tip -> trailing wing -> tail -> horizontal stab -> left side
  ctx.moveTo(19, 0);
  ctx.quadraticCurveTo(17, 2.7, 11, 2.8);
  ctx.lineTo(5.5, 2.8);
  ctx.lineTo(-4.5, 20.5);
  ctx.lineTo(-8.2, 20.5);
  ctx.lineTo(-2.5, 2.8);
  ctx.lineTo(-12.5, 2.2);
  ctx.lineTo(-17.8, 7.6);
  ctx.lineTo(-20.2, 7.6);
  ctx.lineTo(-17.2, 1.4);
  ctx.lineTo(-20.8, 0);
  ctx.lineTo(-17.2, -1.4);
  ctx.lineTo(-20.2, -7.6);
  ctx.lineTo(-17.8, -7.6);
  ctx.lineTo(-12.5, -2.2);
  ctx.lineTo(-2.5, -2.8);
  ctx.lineTo(-8.2, -20.5);
  ctx.lineTo(-4.5, -20.5);
  ctx.lineTo(5.5, -2.8);
  ctx.lineTo(11, -2.8);
  ctx.quadraticCurveTo(17, -2.7, 19, 0);
  ctx.closePath();
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/* ============================================================================
   MODE 1: SCALED ARCHITECTURAL AIRPORT MASTERPLAN + REAL AVIATION KINEMATICS
   ============================================================================ */
const SPATIAL_ZONES = [
  {
    id: 'runways',
    label: '2 đường băng 3.500 m',
    badge: 'ICAO 4E',
    color: '#24A4D3',
    rect: [56, 62, 848, 134],
    desc: '2 đường băng song song dài 3.500 m khai thác độc lập (Đường băng 1 chuyên hạ cánh có đường lăn thoát nhanh 30°, Đường băng 2 chuyên cất cánh), đón tàu bay thân rộng B747, B787, A350.',
  },
  {
    id: 'apron',
    label: 'Sân đỗ > 120 vị trí',
    badge: 'Khu bay',
    color: '#42AE85',
    rect: [86, 212, 788, 128],
    desc: 'Hệ thống sân đỗ hơn 120 vị trí gồm bãi đỗ tiếp giáp cầu ống lồng Nhà ga T2, bãi đỗ từ xa (Remote Stands) và sân đỗ chuyên cơ riêng cho đoàn nguyên thủ APEC 2027.',
  },
  {
    id: 'terminal-t2',
    label: 'Nhà ga T2 · Phượng Hoàng lửa',
    badge: 'Marco Casamonti',
    color: '#E1674C',
    rect: [194, 340, 384, 98],
    desc: 'Thiết kế biểu tượng Phượng Hoàng lửa do KTS Ý Marco Casamonti kiến tạo, tích hợp cầu ống lồng đôi phục vụ tàu bay thân rộng, công suất giai đoạn 1 đạt 20–24 triệu khách/năm.',
  },
  {
    id: 'terminal-vip',
    label: 'Nhà ga VIP · Cá đại bàng biển',
    badge: 'APEC 2027',
    color: '#E1674C',
    rect: [626, 336, 206, 102],
    desc: 'Nhà ga VIP lấy cảm hứng từ Cá đại bàng biển nằm tách biệt phía Đông cùng sân đỗ chuyên cơ riêng, bảo đảm nghi thức ngoại giao và an ninh tuyệt đối cho các đoàn cấp cao APEC.',
  },
  {
    id: 'landside',
    label: 'Kết nối LRT & ĐT.975',
    badge: 'Đa phương thức',
    color: '#42AE85',
    rect: [72, 448, 816, 72],
    desc: 'Sảnh giao thông mặt đất liên thông trực tiếp với ga đầu tuyến Tàu điện đô thị LRT (~18 km) và trục đại lộ ĐT.975, rút ngắn thời gian di chuyển về Trung tâm Hội nghị APEC.',
  },
];

function mountSpatialMasterplan(hostEl, initialPaused) {
  hostEl.innerHTML = `
    <div class="pq-bp-wrap">
      <div class="pq-bp-stage">
        <canvas class="pq-bp-canvas" aria-label="Bản vẽ kiến trúc động khu bay 1.050 ha Cảng HKQT Phú Quốc"></canvas>
      </div>
      <div class="pq-bp-bar">
        <div class="pq-bp-zones" role="group" aria-label="Chọn phân khu kiến trúc để làm nổi bật">
          <button type="button" class="pq-bp-zone-btn is-active" data-zone="all">Toàn khu 1.050 ha</button>
          ${SPATIAL_ZONES.map(
            (z) => `
              <button type="button" class="pq-bp-zone-btn" data-zone="${z.id}">
                <span class="pq-bp-dot" style="background:${z.color}"></span>
                <span>${z.label}</span>
              </button>
            `
          ).join('')}
        </div>
        <p class="pq-bp-note" data-role="zone-note">
          Bấm hoặc di chuột vào từng phân khu trên bản vẽ để xem logic quy hoạch chuẩn ICAO 4E (từ Khu bay phía Bắc → Nhà ga T2 &amp; VIP ở trung tâm → Ga LRT kết nối mặt đất phía Nam).
        </p>
      </div>
    </div>
  `;

  const canvas = hostEl.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const noteEl = hostEl.querySelector('[data-role="zone-note"]');
  const zoneBtns = Array.from(hostEl.querySelectorAll('[data-zone]'));

  let paused = Boolean(initialPaused);
  let activeZone = 'all';
  let hoverZone = null;
  let rafId = 0;
  let lastTs = 0;
  let simTime = 2.4; // Start mid-action so user immediately sees landing, taxiing & takeoff

  // Real aviation kinematic paths (mathematically aligned to runway centerlines, 30° RETs, and apron stands)
  // Runway 1 (y = 94): Landing West -> East, exits at 30° Rapid-Exit Taxiway to Parallel Taxiway (y = 216), taxis to Stand B3 (x = 428, y = 302)
  const landingPath = buildPolyline([
    [-40, 94],
    [130, 94],
    [540, 94],
    [608, 128], // 30° Rapid Exit Taxiway
    [608, 216], // Parallel Apron Taxiway
    [428, 216],
    [428, 286], // Turning cleanly nose-in toward Terminal T2 contact gate
  ]);

  // Runway 2 (y = 166): Pushback/Taxi from Stand A2 (x = 278, y = 286) -> Parallel Taxiway (y = 216) -> Holding point (x = 122, y = 166) -> Takeoff roll West -> East -> Climb!
  const takeoffPath = buildPolyline([
    [278, 286],
    [278, 216],
    [122, 216],
    [122, 166], // Line up Runway 2 (3.500 m)
    [640, 166], // Rotation (Vr)
    [1015, 166], // Climb out
  ]);

  // VIP Diplomatic Jet arriving on Runway 1 -> exiting to Eastern VIP Apron (x = 730, y = 294)
  const vipArrivalPath = buildPolyline([
    [-40, 94],
    [640, 94],
    [708, 128],
    [730, 216],
    [730, 290], // Nose-in at VIP Sea Eagle Ray Terminal
  ]);

  // LRT Shuttle train gliding smoothly along the Southern Landside station (y = 486)
  const lrtPath = buildPolyline([
    [46, 486],
    [388, 486],
    [914, 486],
  ]);

  // Parked aircraft at contact gates & remote stands (all cleanly nose-in facing terminals!)
  const staticStands = [
    { x: 222, y: 294, angle: Math.PI / 2, scale: 0.72, accent: '#24A4D3' },
    { x: 332, y: 294, angle: Math.PI / 2, scale: 0.76, accent: '#E1674C' },
    { x: 382, y: 294, angle: Math.PI / 2, scale: 0.72, accent: '#24A4D3' },
    { x: 482, y: 294, angle: Math.PI / 2, scale: 0.76, accent: '#AB69CE' },
    { x: 534, y: 294, angle: Math.PI / 2, scale: 0.72, accent: '#24A4D3' },
    // Remote stands (west apron)
    { x: 132, y: 266, angle: Math.PI / 2, scale: 0.64, accent: '#666666' },
    { x: 174, y: 266, angle: Math.PI / 2, scale: 0.64, accent: '#666666' },
    // VIP stand (east diplomatic apron)
    { x: 786, y: 292, angle: Math.PI / 2, scale: 0.68, accent: '#E1674C' },
  ];

  function setupDpi() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H_SPATIAL * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function setZone(zoneId) {
    activeZone = zoneId;
    zoneBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-zone') === zoneId));
    const found = SPATIAL_ZONES.find((z) => z.id === zoneId);
    if (noteEl) {
      noteEl.textContent = found
        ? `${found.label} (${found.badge}): ${found.desc}`
        : 'Bấm hoặc di chuột vào từng phân khu trên bản vẽ để xem logic quy hoạch chuẩn ICAO 4E (từ Khu bay phía Bắc → Nhà ga T2 & VIP ở trung tâm → Ga LRT kết nối mặt đất phía Nam).';
    }
    if (paused) draw(simTime);
  }

  function hitTestZone(mx, my) {
    for (const z of SPATIAL_ZONES) {
      const [rx, ry, rw, rh] = z.rect;
      if (mx >= rx && mx <= rx + rw && my >= ry && my <= ry + rh) return z.id;
    }
    return null;
  }

  function toCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return [((e.clientX - rect.left) / rect.width) * W, ((e.clientY - rect.top) / rect.height) * H_SPATIAL];
  }

  const onMouseMove = (e) => {
    const [mx, my] = toCanvasCoords(e);
    const nextHover = hitTestZone(mx, my);
    if (nextHover !== hoverZone) {
      hoverZone = nextHover;
      canvas.style.cursor = hoverZone ? 'pointer' : 'default';
      if (paused) draw(simTime);
    }
  };

  const onMouseLeave = () => {
    if (hoverZone !== null) {
      hoverZone = null;
      canvas.style.cursor = 'default';
      if (paused) draw(simTime);
    }
  };

  const onCanvasClick = (e) => {
    const [mx, my] = toCanvasCoords(e);
    const hit = hitTestZone(mx, my);
    if (hit) {
      setZone(activeZone === hit ? 'all' : hit);
    } else if (activeZone !== 'all') {
      setZone('all');
    }
  };

  const onBarClick = (e) => {
    const btn = e.target.closest('[data-zone]');
    if (!btn) return;
    setZone(btn.getAttribute('data-zone') || 'all');
  };

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mouseleave', onMouseLeave);
  canvas.addEventListener('click', onCanvasClick);
  hostEl.querySelector('.pq-bp-zones').addEventListener('click', onBarClick);

  function draw(t) {
    ctx.clearRect(0, 0, W, H_SPATIAL);

    // 1. Coastal Sea-to-Island Architectural Ground
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, W, H_SPATIAL);

    // Subtle western coastal ocean edge (matching Phú Quốc west coast geography!)
    ctx.fillStyle = PALETTE.sea;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(74, 0);
    ctx.quadraticCurveTo(46, 180, 62, 340);
    ctx.quadraticCurveTo(78, 460, 48, H_SPATIAL);
    ctx.lineTo(0, H_SPATIAL);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = PALETTE.seaLine;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(74, 0);
    ctx.quadraticCurveTo(46, 180, 62, 340);
    ctx.quadraticCurveTo(78, 460, 48, H_SPATIAL);
    ctx.stroke();

    // Subtle architectural coordinate grid (24px module)
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 24; x < W; x += 24) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H_SPATIAL);
    }
    for (let y = 24; y < H_SPATIAL; y += 24) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    // 2. Airport Expansion Perimeter (~1.050 ha ICAO 4E Boundary)
    ctx.save();
    drawRoundedRect(ctx, 72, 54, 836, 392, 16);
    ctx.fillStyle = PALETTE.turf;
    ctx.fill();
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = 'rgba(36, 164, 211, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Architectural Left Zoning Guide Rails (KHU BAY / NHÀ GA / MẶT ĐẤT)
    drawZoneGuideLabel(ctx, 26, 185, 'KHU BAY (AIRSIDE)', '#24A4D3');
    drawZoneGuideLabel(ctx, 26, 388, 'NHÀ GA', '#E1674C');
    drawZoneGuideLabel(ctx, 26, 488, 'MẶT ĐẤT', '#42AE85');

    // 3. Concrete Apron & Taxiway System (Sân đỗ > 120 vị trí)
    ctx.fillStyle = PALETTE.apron;
    drawRoundedRect(ctx, 100, 210, 744, 128, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.taxiwayEdge;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Parallel Taxiways & 30° Rapid-Exit Taxiways (RET — True ICAO 4E design!)
    ctx.strokeStyle = PALETTE.taxiway;
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Parallel Apron Taxiway (y = 216)
    ctx.moveTo(116, 216);
    ctx.lineTo(824, 216);
    // West & East End Connectors between Runways 1 & 2 and Apron
    ctx.moveTo(122, 94);
    ctx.lineTo(122, 216);
    ctx.moveTo(816, 94);
    ctx.lineTo(816, 216);
    // 30° Rapid-Exit Taxiways (RET) from Runway 1 (Landing) -> Runway 2 -> Apron
    ctx.moveTo(540, 94);
    ctx.lineTo(608, 128);
    ctx.lineTo(608, 216);
    ctx.moveTo(640, 94);
    ctx.lineTo(708, 128);
    ctx.lineTo(730, 216);
    // Mid-field cross connector
    ctx.moveTo(356, 94);
    ctx.lineTo(356, 216);
    ctx.stroke();

    // Yellow ICAO Taxiway Centerlines
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(116, 216);
    ctx.lineTo(824, 216);
    ctx.moveTo(122, 108);
    ctx.lineTo(122, 216);
    ctx.moveTo(816, 108);
    ctx.lineTo(816, 216);
    ctx.moveTo(540, 94);
    ctx.lineTo(608, 128);
    ctx.lineTo(608, 216);
    ctx.moveTo(640, 94);
    ctx.lineTo(708, 128);
    ctx.lineTo(730, 216);
    ctx.stroke();

    // Apron Stand Guide Markings (>120 stands architectural grid)
    ctx.strokeStyle = 'rgba(255, 204, 0, 0.55)';
    ctx.lineWidth = 1.2;
    for (const sx of [132, 174, 222, 278, 332, 382, 428, 482, 534, 730, 786]) {
      ctx.beginPath();
      ctx.moveTo(sx, 246);
      ctx.lineTo(sx, 314);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx - 9, 306);
      ctx.lineTo(sx + 9, 306);
      ctx.stroke();
    }

    // Apron Capacity Architectural Annotation
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '600 11px Manrope, sans-serif';
    ctx.fillText('Bãi đỗ từ xa (Remote)', 114, 236);
    ctx.fillText('Sân đỗ cầu ống lồng T2 · Hơn 120 vị trí đỗ chuẩn 4E', 242, 236);
    ctx.fillStyle = PALETTE.coral;
    ctx.fillText('Sân đỗ chuyên cơ VIP', 694, 236);

    // 4. TWO PARALLEL 3.500 m RUNWAYS (ICAO 4E Standard Separation)
    drawRunway(ctx, 102, 78, 744, 32, '10L', '28R', 'ĐƯỜNG BĂNG 1 · 3.500 M · HẠ CÁNH');
    drawRunway(ctx, 102, 150, 744, 32, '10R', '28L', 'ĐƯỜNG BĂNG 2 · 3.500 M · CẤT CÁNH');

    // Runway 3.500 m Architectural Dimension Line at Top
    ctx.strokeStyle = PALETTE.teal;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(102, 42);
    ctx.lineTo(846, 42);
    ctx.moveTo(102, 36);
    ctx.lineTo(102, 48);
    ctx.moveTo(846, 36);
    ctx.lineTo(846, 48);
    ctx.stroke();
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(344, 31, 260, 20);
    ctx.fillStyle = PALETTE.teal;
    ctx.font = '700 12px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHIỀU DÀI ĐƯỜNG BĂNG: 3.500 M · CẤP 4E', 474, 45);
    ctx.textAlign = 'left';

    // 5. ARCHITECTURAL TERMINAL ROOFS & AEROBRIDGES (Plan View — Sculpted & Recognizable!)
    // Contact Aerobridges connecting Terminal T2 pier to parked aircraft doors
    ctx.strokeStyle = '#666666';
    ctx.lineWidth = 4;
    for (const gx of [222, 278, 332, 382, 428, 482, 534]) {
      ctx.beginPath();
      ctx.moveTo(gx, 344);
      ctx.lineTo(gx, 316);
      ctx.stroke();
    }

    // Terminal T2 — Phượng Hoàng lửa (Sculpted Twin-Wing Architectural Plan)
    ctx.save();
    // Soft elevation drop shadow
    ctx.shadowColor = 'rgba(17, 17, 17, 0.14)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.moveTo(202, 364);
    ctx.bezierCurveTo(258, 334, 336, 342, 386, 342);
    ctx.bezierCurveTo(436, 342, 514, 334, 570, 364);
    ctx.bezierCurveTo(540, 396, 466, 412, 386, 422);
    ctx.bezierCurveTo(306, 412, 232, 396, 202, 364);
    ctx.closePath();
    const t2Grad = ctx.createLinearGradient(202, 342, 570, 422);
    t2Grad.addColorStop(0, '#E1674C');
    t2Grad.addColorStop(0.5, '#FFCC00');
    t2Grad.addColorStop(1, '#E1674C');
    ctx.fillStyle = t2Grad;
    ctx.fill();
    ctx.restore();

    // Architectural skylight ribs on Fire Phoenix roof
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 1.4;
    for (let i = -5; i <= 5; i++) {
      const rx = 386 + i * 28;
      ctx.beginPath();
      ctx.moveTo(rx, 350 + Math.abs(i) * 2);
      ctx.lineTo(rx * 0.94 + 386 * 0.06, 408 - Math.abs(i) * 3.8);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 13px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NHÀ GA T2 · PHƯỢNG HOÀNG LỬA', 386, 382);
    ctx.font = '500 10.5px Manrope, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText('KTS Marco Casamonti · 20–24 triệu khách/năm', 386, 398);

    // Terminal VIP — Cá đại bàng biển (Sculpted Winged Sea Eagle Ray Roof Plan)
    ctx.save();
    ctx.shadowColor = 'rgba(17, 17, 17, 0.14)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.beginPath();
    ctx.moveTo(730, 338); // Head facing diplomatic apron
    ctx.bezierCurveTo(772, 352, 816, 368, 826, 382); // Right wingtip
    ctx.bezierCurveTo(796, 396, 762, 404, 730, 424); // Tail sweep
    ctx.bezierCurveTo(698, 404, 664, 396, 634, 382); // Left wingtip
    ctx.bezierCurveTo(644, 368, 688, 352, 730, 338);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PALETTE.coral;
    ctx.stroke();
    ctx.restore();

    // Inner wing contour on VIP terminal
    ctx.beginPath();
    ctx.moveTo(730, 350);
    ctx.quadraticCurveTo(780, 372, 804, 382);
    ctx.quadraticCurveTo(760, 394, 730, 410);
    ctx.quadraticCurveTo(700, 394, 656, 382);
    ctx.quadraticCurveTo(680, 372, 730, 350);
    ctx.fillStyle = PALETTE.coralSoft;
    ctx.fill();

    ctx.fillStyle = PALETTE.coral;
    ctx.font = '700 12px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NHÀ GA VIP', 730, 379);
    ctx.font = '600 10px Manrope, sans-serif';
    ctx.fillStyle = PALETTE.ink2;
    ctx.fillText('Cá đại bàng biển · APEC', 730, 394);
    ctx.textAlign = 'left';

    // 6. ATC CONTROL TOWER WITH LIVE 360° RADAR SWEEP (positioned with clear sightline of both runways)
    const atcX = 610;
    const atcY = 382;
    const radarAngle = (t * 1.45) % (Math.PI * 2);
    ctx.save();
    ctx.translate(atcX, atcY);
    // Concentric radar rings
    for (const r of [16, 30]) {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(36, 164, 211, 0.24)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // Sweeping radar cone
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 30, radarAngle, radarAngle + 0.72);
    ctx.closePath();
    ctx.fillStyle = 'rgba(66, 174, 133, 0.26)';
    ctx.fill();
    // Tower core octagon
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.teal;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 10px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Đài ATC', 0, 21);
    ctx.restore();

    // 7. LANDSIDE CORRIDOR: ĐT.975 + GA ĐẦU TUYẾN TÀU ĐIỆN LRT (~18 km -> Trung tâm APEC)
    // Boulevard ĐT.975
    ctx.fillStyle = '#f1f1ef';
    ctx.fillRect(72, 456, 836, 18);
    ctx.strokeStyle = '#d4d4d0';
    ctx.lineWidth = 1;
    ctx.strokeRect(72, 456, 836, 18);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '600 10.5px Manrope, sans-serif';
    ctx.fillText('Trục tiếp cận ĐT.975 (10 làn xe) · Luồng đón đoàn nguyên thủ APEC', 92, 469);

    // LRT Track + Station directly linked to Terminal T2
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(72, 486);
    ctx.lineTo(908, 486);
    ctx.stroke();

    // Pedestrian skybridge from Terminal T2 -> LRT Station
    ctx.fillStyle = 'rgba(36, 164, 211, 0.16)';
    ctx.fillRect(366, 422, 40, 56);
    drawRoundedRect(ctx, 326, 476, 122, 22, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 10.5px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GA ĐẦU TUYẾN LRT', 387, 490);
    ctx.textAlign = 'left';

    // Animated LRT Train departing Airport Station toward APEC Center
    const lrtCycle = (t * 0.11) % 1;
    const lrtPos = lrtPath.sample(lrtCycle);
    ctx.save();
    ctx.translate(lrtPos.x, lrtPos.y);
    drawRoundedRect(ctx, -20, -5, 40, 10, 4);
    ctx.fillStyle = PALETTE.ink;
    ctx.fill();
    ctx.fillStyle = '#59bce0';
    ctx.fillRect(-14, -2.5, 7, 5);
    ctx.fillRect(-3.5, -2.5, 7, 5);
    ctx.fillRect(7, -2.5, 7, 5);
    ctx.restore();

    // 8. STATIC PARKED WIDE-BODY AIRCRAFT AT GATES
    for (const st of staticStands) {
      drawPlanAircraft(ctx, st.x, st.y, st.angle, st.scale, { accent: st.accent, altitude: 0 });
    }

    // 9. LIVE KINEMATIC AIRCRAFT #1 — REAL LANDING -> DECELERATION -> 30° RET -> TAXI TO GATE
    const landCycle = (t * 0.068) % 1;
    // Ease speed: fast approach (0..0.38), decelerating on runway (0.38..0.55), steady taxi (0.55..1)
    let landDist;
    let landAlt = 0;
    let landLabel = 'Hạ cánh · ĐB 1';
    if (landCycle < 0.22) {
      const k = landCycle / 0.22;
      landDist = k * 0.22;
      landAlt = Math.max(0, 1 - k * 1.15);
      landLabel = 'Tiếp cận hạ cánh';
    } else if (landCycle < 0.48) {
      const k = (landCycle - 0.22) / 0.26;
      landDist = 0.22 + (1 - Math.pow(1 - k, 1.55)) * 0.34;
      landAlt = 0;
      landLabel = 'Giảm tốc · 3.500 m';
    } else {
      const k = (landCycle - 0.48) / 0.52;
      landDist = 0.56 + k * 0.44;
      landAlt = 0;
      landLabel = k < 0.35 ? 'Thoát đường lăn nhanh' : 'Lăn vào cầu ống lồng T2';
    }
    const landPose = landingPath.sample(landDist);

    // Subtle touchdown tire smoke puff right after touching RWY 10L
    if (landCycle >= 0.20 && landCycle <= 0.28) {
      const puffK = (landCycle - 0.20) / 0.08;
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - puffK) * 0.72})`;
      ctx.beginPath();
      ctx.arc(178 - puffK * 14, 90, 3 + puffK * 7, 0, Math.PI * 2);
      ctx.arc(178 - puffK * 14, 98, 3 + puffK * 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawPlanAircraft(ctx, landPose.x, landPose.y, landPose.angle, 0.86, {
      fill: '#ffffff',
      accent: PALETTE.teal,
      altitude: landAlt,
    });
    drawFlightTag(ctx, landPose.x, landPose.y - 24, landLabel, PALETTE.teal);

    // 10. LIVE KINEMATIC AIRCRAFT #2 — TAXI OUT -> HOLDING -> ACCELERATION ROLL -> LIFTOFF CLIMB!
    const toCycle = ((t * 0.068) + 0.46) % 1;
    let toDist;
    let toAlt = 0;
    let toLabel = 'Lăn ra đường băng 2';
    if (toCycle < 0.42) {
      const k = toCycle / 0.42;
      toDist = k * 0.25;
      toLabel = 'Lăn ra điểm chờ ĐB 2';
    } else if (toCycle < 0.72) {
      const k = (toCycle - 0.42) / 0.30;
      toDist = 0.25 + Math.pow(k, 1.85) * 0.42; // Realistic jet acceleration!
      toAlt = 0;
      toLabel = 'Chạy đà cất cánh · 4E';
    } else {
      const k = (toCycle - 0.72) / 0.28;
      toDist = 0.67 + k * 0.33;
      toAlt = Math.min(1, k * 1.15);
      toLabel = 'Cất cánh rời Phú Quốc';
    }
    const toPose = takeoffPath.sample(toDist);
    drawPlanAircraft(ctx, toPose.x, toPose.y, toPose.angle, 0.88, {
      fill: '#fffdf2',
      accent: PALETTE.amber,
      altitude: toAlt,
    });
    if (toPose.x < 920) {
      drawFlightTag(ctx, toPose.x, toPose.y + 26, toLabel, PALETTE.amber);
    }

    // 11. LIVE KINEMATIC AIRCRAFT #3 — VIP DIPLOMATIC JET ARRIVING AT SEA EAGLE RAY TERMINAL
    const vipCycle = ((t * 0.052) + 0.72) % 1;
    const vipAlt = vipCycle < 0.16 ? Math.max(0, 1 - vipCycle / 0.16) : 0;
    const vipPose = vipArrivalPath.sample(vipCycle);
    drawPlanAircraft(ctx, vipPose.x, vipPose.y, vipPose.angle, 0.74, {
      fill: '#ffffff',
      accent: PALETTE.coral,
      altitude: vipAlt,
    });
    if (vipPose.x > 60 && vipPose.x < 900) {
      drawFlightTag(ctx, vipPose.x, vipPose.y - 22, 'Chuyên cơ VIP · APEC', PALETTE.coral);
    }

    // 12. ACTIVE / HOVERED ARCHITECTURAL ZONE HIGHLIGHT OVERLAY
    const focusId = hoverZone || (activeZone !== 'all' ? activeZone : null);
    if (focusId) {
      const z = SPATIAL_ZONES.find((item) => item.id === focusId);
      if (z) {
        const [rx, ry, rw, rh] = z.rect;
        ctx.save();
        drawRoundedRect(ctx, rx, ry, rw, rh, 12);
        ctx.fillStyle = 'rgba(36, 164, 211, 0.07)';
        ctx.fill();
        ctx.strokeStyle = z.color;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // 13. ARCHITECTURAL SCALE BAR & COMPASS ROSE (Bottom Editorial Footer inside Canvas)
    ctx.fillStyle = PALETTE.ink2;
    ctx.font = '700 10.5px "Inter Tight", sans-serif';
    ctx.fillText('BẢN VẼ MẶT BẰNG PHÂN KHU 1.050 HA', 72, 536);

    // Scale bar: 744px = 3.500 m -> 212.6px = 1.000 m
    const sbX = 636;
    const sbY = 532;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sbX, sbY);
    ctx.lineTo(sbX + 212, sbY);
    ctx.moveTo(sbX, sbY - 5);
    ctx.lineTo(sbX, sbY + 2);
    ctx.moveTo(sbX + 106, sbY - 4);
    ctx.lineTo(sbX + 106, sbY + 2);
    ctx.moveTo(sbX + 212, sbY - 5);
    ctx.lineTo(sbX + 212, sbY + 2);
    ctx.stroke();
    ctx.font = '600 10px Manrope, sans-serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('0', sbX - 3, sbY + 14);
    ctx.fillText('500 m', sbX + 92, sbY + 14);
    ctx.fillText('1.000 m', sbX + 194, sbY + 14);

    // North Arrow
    const nx = 894;
    const ny = 528;
    ctx.beginPath();
    ctx.moveTo(nx, ny - 14);
    ctx.lineTo(nx + 5, ny + 4);
    ctx.lineTo(nx, ny);
    ctx.lineTo(nx - 5, ny + 4);
    ctx.closePath();
    ctx.fillStyle = PALETTE.ink;
    ctx.fill();
    ctx.font = '700 10px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('B', nx, ny + 16);
    ctx.textAlign = 'left';
  }

  function drawRunway(c, x, y, w, h, codeL, codeR, title) {
    c.save();
    drawRoundedRect(c, x, y, w, h, 3);
    c.fillStyle = PALETTE.asphalt;
    c.fill();

    // White edge lines
    c.strokeStyle = 'rgba(255,255,255,0.45)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x + 6, y + 3);
    c.lineTo(x + w - 6, y + 3);
    c.moveTo(x + 6, y + h - 3);
    c.lineTo(x + w - 6, y + h - 3);
    c.stroke();

    // Piano keys at both thresholds
    c.fillStyle = '#ffffff';
    for (let k = 0; k < 4; k++) {
      const ky = y + 6 + k * 6;
      c.fillRect(x + 8, ky, 14, 2.5);
      c.fillRect(x + w - 22, ky, 14, 2.5);
    }

    // Centerline dashes
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1.6;
    c.setLineDash([18, 12]);
    c.beginPath();
    c.moveTo(x + 56, y + h / 2);
    c.lineTo(x + w - 56, y + h / 2);
    c.stroke();
    c.setLineDash([]);

    // Threshold runway designators
    c.fillStyle = '#ffffff';
    c.font = '700 10px "Inter Tight", sans-serif';
    c.textAlign = 'center';
    c.fillText(codeL, x + 38, y + h / 2 + 3.5);
    c.fillText(codeR, x + w - 38, y + h / 2 + 3.5);

    // Subtle label above runway
    c.fillStyle = PALETTE.ink2;
    c.font = '700 10.5px "Inter Tight", sans-serif';
    c.textAlign = 'left';
    c.fillText(title, x + 64, y - 6);
    c.restore();
  }

  function drawZoneGuideLabel(c, x, y, text, color) {
    c.save();
    c.translate(x, y);
    c.rotate(-Math.PI / 2);
    c.fillStyle = color;
    c.font = '700 10px "Inter Tight", sans-serif';
    c.textAlign = 'center';
    c.fillText(text, 0, 0);
    c.restore();
  }

  function drawFlightTag(c, x, y, text, color) {
    c.save();
    c.font = '600 10px Manrope, sans-serif';
    const tw = c.measureText(text).width + 14;
    const tx = Math.max(76, Math.min(W - tw - 12, x - tw / 2));
    const ty = Math.max(12, Math.min(H_SPATIAL - 30, y - 10));
    drawRoundedRect(c, tx, ty, tw, 18, 4);
    c.fillStyle = 'rgba(255, 255, 255, 0.94)';
    c.fill();
    c.strokeStyle = color;
    c.lineWidth = 1.1;
    c.stroke();
    c.fillStyle = PALETTE.ink;
    c.textAlign = 'left';
    c.fillText(text, tx + 7, ty + 12.5);
    c.restore();
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!paused) {
      simTime += dt;
    }
    draw(simTime);
    if (!paused) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      rafId = 0;
    }
  }

  setupDpi();
  draw(simTime);
  if (!paused) {
    rafId = window.requestAnimationFrame(loop);
  }

  return {
    setPaused(nextPaused) {
      paused = Boolean(nextPaused);
      if (!paused && !rafId) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(loop);
      } else if (paused && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        draw(simTime);
      }
    },
    destroy() {
      if (rafId) window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('click', onCanvasClick);
    },
  };
}

/* ============================================================================
   MODE 2: TRUE CHRONOLOGICAL SMART AIRPORT FLOW SIMULATOR (TAM + T2 + VIP)
   ============================================================================ */
const OP_STAGES = [
  {
    id: 'checkin',
    x: 44,
    y: 150,
    w: 152,
    h: 96,
    step: '01 · TIẾP CẬN',
    title: 'Ga LRT & Sảnh T2',
    sub: 'Làm thủ tục tự động · Ký gửi hành lý thông minh',
    accent: '#24A4D3',
  },
  {
    id: 'biometric',
    x: 224,
    y: 150,
    w: 152,
    h: 96,
    step: '02 · ĐỊNH DANH',
    title: 'Sinh trắc học',
    sub: 'Cổng e-Gate nhận diện khuôn mặt không chạm',
    accent: '#24A4D3',
  },
  {
    id: 'smiths',
    x: 404,
    y: 150,
    w: 152,
    h: 96,
    step: '03 · AN NINH',
    title: 'Smiths Detection',
    sub: 'Hệ thống soi chiếu công nghệ Đức tốc độ cao',
    accent: '#AB69CE',
  },
  {
    id: 'lounge',
    x: 584,
    y: 150,
    w: 152,
    h: 96,
    step: '04 · PHÒNG CHỜ',
    title: 'Nhà ga T2',
    sub: 'Cổng ra tàu bay · Cầu ống lồng tiếp cận trực tiếp',
    accent: '#E1674C',
  },
  {
    id: 'boarding',
    x: 764,
    y: 150,
    w: 152,
    h: 96,
    step: '05 · LÊN TÀU BAY',
    title: 'Khu bay chuẩn 4E',
    sub: 'Boeing 747 / 787 / A350 · 2 đường băng 3.500 m',
    accent: '#24A4D3',
  },
];

function mountOperationalSimulator(hostEl, initialPaused) {
  hostEl.innerHTML = `
    <div class="pq-bp-wrap">
      <div class="pq-bp-stage">
        <canvas class="pq-bp-canvas" aria-label="Mô phỏng luồng vận hành sân bay thông minh Phú Quốc theo trình tự thực tế"></canvas>
      </div>
      <div class="pq-bp-bar">
        <div class="pq-bp-zones" role="group" aria-label="Chọn luồng vận hành để quan sát">
          <button type="button" class="pq-bp-zone-btn is-active" data-flow="all">Cả hai luồng vận hành</button>
          <button type="button" class="pq-bp-zone-btn" data-flow="t2">
            <span class="pq-bp-dot" style="background:#24A4D3"></span>
            <span>Luồng hành khách T2 (5 bước)</span>
          </button>
          <button type="button" class="pq-bp-zone-btn" data-flow="vip">
            <span class="pq-bp-dot" style="background:#E1674C"></span>
            <span>Luồng nguyên thủ APEC (Nhà ga VIP)</span>
          </button>
          <button type="button" class="pq-bp-zone-btn" data-flow="tam">
            <span class="pq-bp-dot" style="background:#AB69CE"></span>
            <span>Điều phối trung tâm TAM (Changi)</span>
          </button>
        </div>
        <p class="pq-bp-note" data-role="flow-note">
          Hai luồng vận hành tách biệt hoàn toàn: hành khách thương mại đi theo trình tự 5 bước không chạm qua Nhà ga T2, trong khi đoàn đại biểu cấp cao APEC đi theo hành lang ngoại giao riêng tại Nhà ga VIP — cùng được đồng bộ bởi trung tâm TAM (Changi Airport Group).
        </p>
      </div>
    </div>
  `;

  const canvas = hostEl.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const noteEl = hostEl.querySelector('[data-role="flow-note"]');
  const flowBtns = Array.from(hostEl.querySelectorAll('[data-flow]'));

  let paused = Boolean(initialPaused);
  let activeFlow = 'all';
  let rafId = 0;
  let lastTs = 0;
  let simTime = 1.2;

  const flowNotes = {
    all: 'Hai luồng vận hành tách biệt hoàn toàn: hành khách thương mại đi theo trình tự 5 bước không chạm qua Nhà ga T2, trong khi đoàn đại biểu cấp cao APEC đi theo hành lang ngoại giao riêng tại Nhà ga VIP — cùng được đồng bộ bởi trung tâm TAM (Changi Airport Group).',
    t2: 'Luồng hành khách Nhà ga T2 đi đúng trình tự hàng không: Tiếp cận Ga LRT/Sảnh check-in → Định danh sinh trắc học → Soi chiếu Smiths Detection (Đức) → Phòng chờ cổng ra tàu bay → Lên tàu bay thân rộng chuẩn 4E.',
    vip: 'Luồng ngoại giao APEC 2027 tách biệt tuyệt đối: Chuyên cơ hạ cánh vào sân đỗ VIP → Nghi thức đón tiếp tại Nhà ga VIP (Cá đại bàng biển) → Kết nối trực tiếp tuyến ưu tiên về Trung tâm Hội nghị APEC.',
    tam: 'Mô hình quản trị sân bay tổng thể TAM (Total Airport Management) với sự tham gia của Changi Airport Group (Singapore) giám sát và cân bằng tải thời gian thực giữa khu bay, nhà ga, an ninh soi chiếu và luồng VIP.',
  };

  function setupDpi() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H_OPERATIONAL * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  hostEl.querySelector('.pq-bp-zones').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-flow]');
    if (!btn) return;
    activeFlow = btn.getAttribute('data-flow') || 'all';
    flowBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-flow') === activeFlow));
    if (noteEl) noteEl.textContent = flowNotes[activeFlow] || flowNotes.all;
    if (paused) draw(simTime);
  });

  function draw(t) {
    ctx.clearRect(0, 0, W, H_OPERATIONAL);

    // Architectural Paper Background & Grid
    ctx.fillStyle = PALETTE.bg;
    ctx.fillRect(0, 0, W, H_OPERATIONAL);
    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 24; x < W; x += 24) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H_OPERATIONAL);
    }
    for (let y = 24; y < H_OPERATIONAL; y += 24) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    const dimT2 = activeFlow !== 'all' && activeFlow !== 't2' && activeFlow !== 'tam';
    const dimVip = activeFlow !== 'all' && activeFlow !== 'vip' && activeFlow !== 'tam';
    const dimTam = activeFlow !== 'all' && activeFlow !== 'tam';

    // ========================================================================
    // LAYER 1 (TOP): TAM CENTRAL COMMAND HUB (Changi Airport Group)
    // ========================================================================
    ctx.save();
    ctx.globalAlpha = dimTam ? 0.25 : 1;

    // Telemetry data links from TAM down to all 5 T2 stages + VIP corridor
    const tamCenterX = 480;
    const tamBottomY = 92;
    for (let i = 0; i < OP_STAGES.length; i++) {
      const st = OP_STAGES[i];
      const sx = st.x + st.w / 2;
      ctx.strokeStyle = 'rgba(36, 164, 211, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(tamCenterX, tamBottomY);
      ctx.quadraticCurveTo((tamCenterX + sx) / 2, 122, sx, st.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Live telemetry packet pulsing down/up each TAM link
      const pT = (t * 0.42 + i * 0.19) % 1;
      const mx = (tamCenterX + sx) / 2;
      const px = (1 - pT) * (1 - pT) * tamCenterX + 2 * (1 - pT) * pT * mx + pT * pT * sx;
      const py = (1 - pT) * (1 - pT) * tamBottomY + 2 * (1 - pT) * pT * 122 + pT * pT * st.y;
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.tealBright;
      ctx.fill();
    }

    // TAM Command Header Card
    drawRoundedRect(ctx, 214, 24, 532, 68, 12);
    ctx.fillStyle = PALETTE.ink;
    ctx.fill();
    ctx.fillStyle = '#24A4D3';
    ctx.font = '700 11px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LỚP ĐIỀU PHỐI TRUNG TÂM · CHANGI AIRPORT GROUP (SINGAPORE)', 480, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 15.5px "Inter Tight", sans-serif';
    ctx.fillText('MÔ HÌNH QUẢN TRỊ TỔNG THỂ TAM (TOTAL AIRPORT MANAGEMENT)', 480, 68);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '500 11px Manrope, sans-serif';
    ctx.fillText('Đồng bộ dữ liệu thời gian thực giữa Khu bay 4E · Sinh trắc học · Smiths Detection · Nhà ga VIP', 480, 84);
    ctx.textAlign = 'left';
    ctx.restore();

    // ========================================================================
    // LAYER 2 (MIDDLE): LUỒNG 1 — 5-STEP CHRONOLOGICAL PASSENGER FLOW (NHÀ GA T2)
    // ========================================================================
    ctx.save();
    ctx.globalAlpha = dimT2 ? 0.22 : 1;

    ctx.fillStyle = PALETTE.teal;
    ctx.font = '700 11.5px "Inter Tight", sans-serif';
    ctx.fillText('LUỒNG 1 · HÀNH KHÁCH THƯƠNG MẠI (NHÀ GA T2 — PHƯỢNG HOÀNG LỬA) · TRÌNH TỰ 5 BƯỚC', 44, 136);

    // Continuous horizontal guide rail connecting Stage 1 -> Stage 5
    const railY = 198;
    ctx.strokeStyle = '#cfeaf6';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(120, railY);
    ctx.lineTo(840, railY);
    ctx.stroke();

    // Animated passenger flow stream (16 distinct passenger dots moving smoothly left -> right)
    for (let i = 0; i < 16; i++) {
      const u = (t * 0.14 + i / 16) % 1;
      const px = 44 + u * 872;
      // Subtle dual-lane stream offset
      const laneOffset = i % 2 === 0 ? -3.5 : 3.5;
      ctx.beginPath();
      ctx.arc(px, railY + laneOffset, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? PALETTE.amber : PALETTE.teal;
      ctx.fill();
    }

    // Draw the 5 chronological stage cards with bespoke subtle live icons
    for (let i = 0; i < OP_STAGES.length; i++) {
      const st = OP_STAGES[i];
      drawRoundedRect(ctx, st.x, st.y, st.w, st.h, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = 'rgba(17, 17, 17, 0.13)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Top thin accent hairline
      ctx.fillStyle = st.accent;
      drawRoundedRect(ctx, st.x + 12, st.y, st.w - 24, 3, 2);
      ctx.fill();

      // Stage step kicker
      ctx.fillStyle = st.accent;
      ctx.font = '700 10px "Inter Tight", sans-serif';
      ctx.fillText(st.step, st.x + 12, st.y + 22);

      // Stage title
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '700 14px "Inter Tight", sans-serif';
      ctx.fillText(st.title, st.x + 12, st.y + 42);

      // Wrapped 2-line description
      drawWrappedText(ctx, st.sub, st.x + 12, st.y + 60, st.w - 24, 14, PALETTE.muted);

      // Live scanning beam inside Biometric (02) & Smiths Detection (03) cards!
      if (st.id === 'biometric' || st.id === 'smiths') {
        const scanK = (Math.sin(t * 3.4 + i) + 1) * 0.5;
        const barX = st.x + 12 + scanK * (st.w - 36);
        ctx.fillStyle = st.id === 'biometric' ? 'rgba(36, 164, 211, 0.25)' : 'rgba(171, 105, 206, 0.25)';
        ctx.fillRect(barX, st.y + 84, 16, 4);
      }

      // Directional chevron arrow between stages
      if (i < OP_STAGES.length - 1) {
        const ax = st.x + st.w + 14;
        ctx.strokeStyle = PALETTE.teal;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ax - 4, railY - 5);
        ctx.lineTo(ax + 2, railY);
        ctx.lineTo(ax - 4, railY + 5);
        ctx.stroke();
      }
    }
    ctx.restore();

    // ========================================================================
    // LAYER 3: LUỒNG 2 — SEPARATE DIPLOMATIC APEC VIP CORRIDOR (NHÀ GA VIP)
    // ========================================================================
    ctx.save();
    ctx.globalAlpha = dimVip ? 0.22 : 1;

    ctx.fillStyle = PALETTE.coral;
    ctx.font = '700 11.5px "Inter Tight", sans-serif';
    ctx.fillText('LUỒNG 2 · ĐOÀN NGUYÊN THỦ & ĐẠI BIỂU CẤP CAO APEC 2027 (TÁCH BIỆT TUYỆT ĐỐI)', 44, 286);

    drawRoundedRect(ctx, 44, 298, 872, 74, 11);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(225, 103, 76, 0.34)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // VIP corridor animated flow line
    const vipY = 335;
    ctx.strokeStyle = 'rgba(225, 103, 76, 0.28)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(220, vipY);
    ctx.lineTo(740, vipY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving VIP diplomatic convoy pulses along dedicated corridor
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.2 + i * 0.25) % 1;
      const vx = 230 + u * 500;
      ctx.beginPath();
      ctx.arc(vx, vipY, 4, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.coral;
      ctx.fill();
    }

    // 3 VIP Nodes (Airside VIP Apron -> VIP Terminal -> Dedicated APEC Convoy Route)
    drawVipPillNode(ctx, 60, 312, 232, 46, 'Sân đỗ chuyên cơ VIP', 'Tiếp nhận trực tiếp tàu bay nguyên thủ');
    drawVipPillNode(ctx, 364, 312, 232, 46, 'Nhà ga VIP · Cá đại bàng biển', 'Nghi thức ngoại giao & an ninh riêng biệt');
    drawVipPillNode(ctx, 668, 312, 232, 46, 'Kết nối Trung tâm APEC', 'Tuyến ưu tiên ĐT.975 & Đại lộ APEC');
    ctx.restore();

    // ========================================================================
    // LAYER 4 (BOTTOM): VERIFIED CAPACITY TRAJECTORY & 18-MONTH SCHEDULE
    // ========================================================================
    drawRoundedRect(ctx, 44, 398, 872, 118, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(17, 17, 17, 0.12)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 13.5px "Inter Tight", sans-serif';
    ctx.fillText('LỘ TRÌNH CÔNG SUẤT KHAI THÁC & TIẾN ĐỘ THI CÔNG', 66, 424);

    ctx.fillStyle = PALETTE.teal;
    ctx.font = '700 12px Manrope, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Thi công: 18 tháng (9/2025 – 3/2027) · Kịp phục vụ APEC 2027', 894, 424);
    ctx.textAlign = 'left';

    // Animated growth bars (strictly verified numbers: 20-24M by 2030, 50M by 2050)
    const barTrackX = 252;
    const barTrackW = 642;
    const pulseEase = 0.94 + 0.06 * Math.sin(t * 1.8);

    // Bar 1: Giai đoạn 1 (đến 2030) -> 24 / 50 = 48%
    ctx.fillStyle = PALETTE.ink2;
    ctx.font = '600 12px Manrope, sans-serif';
    ctx.fillText('Giai đoạn 1 (đến 2030)', 66, 458);
    drawRoundedRect(ctx, barTrackX, 444, barTrackW, 20, 5);
    ctx.fillStyle = '#f4f4f2';
    ctx.fill();
    drawRoundedRect(ctx, barTrackX, 444, barTrackW * 0.48 * pulseEase, 20, 5);
    ctx.fillStyle = PALETTE.tealBright;
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 12px "Inter Tight", sans-serif';
    ctx.fillText('20–24 triệu hành khách / năm', barTrackX + barTrackW * 0.48 + 14, 459);

    // Bar 2: Tầm nhìn 2050 -> 50 / 50 = 100%
    ctx.fillStyle = PALETTE.ink2;
    ctx.font = '600 12px Manrope, sans-serif';
    ctx.fillText('Tầm nhìn dài hạn (2050)', 66, 494);
    drawRoundedRect(ctx, barTrackX, 480, barTrackW, 20, 5);
    ctx.fillStyle = '#f4f4f2';
    ctx.fill();
    drawRoundedRect(ctx, barTrackX, 480, barTrackW * (0.96 + 0.04 * Math.sin(t * 1.8 + 0.7)), 20, 5);
    ctx.fillStyle = PALETTE.teal;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12px "Inter Tight", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Hướng tới 50 triệu hành khách / năm', barTrackX + barTrackW - 14, 494);
    ctx.textAlign = 'left';
  }

  function drawVipPillNode(c, x, y, w, h, title, sub) {
    drawRoundedRect(c, x, y, w, h, 8);
    c.fillStyle = '#ffffff';
    c.fill();
    c.strokeStyle = 'rgba(225, 103, 76, 0.42)';
    c.lineWidth = 1.2;
    c.stroke();
    c.fillStyle = PALETTE.coral;
    c.font = '700 12.5px "Inter Tight", sans-serif';
    c.fillText(title, x + 12, y + 19);
    c.fillStyle = PALETTE.muted;
    c.font = '500 10.5px Manrope, sans-serif';
    c.fillText(sub, x + 12, y + 36);
  }

  function drawWrappedText(c, text, x, y, maxW, lineH, color) {
    c.fillStyle = color;
    c.font = '500 10.5px Manrope, sans-serif';
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (c.measureText(test).width > maxW && line) {
        c.fillText(line, x, cy);
        line = w;
        cy += lineH;
      } else {
        line = test;
      }
    }
    if (line) c.fillText(line, x, cy);
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!paused) {
      simTime += dt;
    }
    draw(simTime);
    if (!paused) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      rafId = 0;
    }
  }

  setupDpi();
  draw(simTime);
  if (!paused) {
    rafId = window.requestAnimationFrame(loop);
  }

  return {
    setPaused(nextPaused) {
      paused = Boolean(nextPaused);
      if (!paused && !rafId) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(loop);
      } else if (paused && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        draw(simTime);
      }
    },
    destroy() {
      if (rafId) window.cancelAnimationFrame(rafId);
    },
  };
}

/**
 * Public entry point for Project 01 ('pq-airport') architectural blueprint & flow simulation.
 */
export function renderAirportBlueprintModel(mode = 'spatial') {
  if (mode === 'operational') {
    return {
      title: 'Mô phỏng luồng vận hành Sân bay Thông minh theo trình tự thực tế',
      subtitle: 'Tách biệt Luồng hành khách T2 (5 bước không chạm) và Luồng nguyên thủ APEC (Nhà ga VIP) · Điều phối trung tâm TAM (Changi)',
      caption: 'Sơ đồ mô phỏng đúng trình tự vận hành hàng không: hành khách thương mại đi qua 5 bước liên hoàn từ Ga LRT/Check-in → Sinh trắc học → Soi chiếu Smiths Detection (Đức) → Nhà ga T2 → Tàu bay 4E; đoàn nguyên thủ APEC đi hành lang riêng tại Nhà ga VIP, tất cả đồng bộ dưới trung tâm quản trị TAM.',
      svg: '',
      mount: (hostEl, { paused = false } = {}) => mountOperationalSimulator(hostEl, paused),
    };
  }
  return {
    title: 'Bản vẽ kiến trúc & mô phỏng khai thác khu bay 1.050 ha (ICAO 4E)',
    subtitle: 'Phân khu chuẩn hàng không: Khu bay (2 đường băng 3.500 m + đường lăn thoát nhanh 30°) → Nhà ga T2 & VIP → Ga đầu tuyến LRT',
    caption: 'Bản vẽ mặt bằng tỷ lệ thể hiện logic khai thác đồng thời 2 đường băng 3.500 m (Đường băng 1 chuyên hạ cánh rẽ đường lăn thoát nhanh 30° vào sân đỗ >120 vị trí; Đường băng 2 chạy đà cất cánh), kết nối trực tiếp Nhà ga T2 (Phượng Hoàng lửa), Nhà ga VIP (Cá đại bàng biển) và ga đầu tuyến LRT.',
    svg: '',
    mount: (hostEl, { paused = false } = {}) => mountSpatialMasterplan(hostEl, paused),
  };
}
