/**
 * Shared Architectural Monograph & Retina HTML5 Canvas Utilities
 * powering all 11 APEC 2027 Phú Quốc interactive spatial & operational models.
 */

export const BP_W = 960;
export const BP_H = 540;

export const BP_COLORS = {
  bg: '#ffffff',
  sea: '#e4f4fa',
  seaDeep: '#bce4f3',
  seaLine: '#24A4D3',
  land: '#ffffff',
  turf: '#f1f8e4',
  turfStroke: '#98C44C',
  grid: 'rgba(17, 17, 17, 0.05)',
  ink: '#111111',
  ink2: '#2e2e2e',
  muted: '#666666',
  turq: '#42AE85',
  turqSoft: 'rgba(66, 174, 133, 0.14)',
  lime: '#98C44C',
  limeSoft: 'rgba(152, 196, 76, 0.16)',
  yellow: '#FFCC00',
  yellowSoft: 'rgba(255, 204, 0, 0.20)',
  orange: '#E1674C',
  orangeSoft: 'rgba(225, 103, 76, 0.14)',
  purple: '#AB69CE',
  purpleSoft: 'rgba(171, 105, 206, 0.14)',
  sky: '#24A4D3',
  skySoft: 'rgba(36, 164, 211, 0.14)',
  teal: '#42AE85',
  tealBright: '#24A4D3',
  tealSoft: 'rgba(66, 174, 133, 0.14)',
  asphalt: '#161616',
  asphaltLight: '#333333',
  road: '#f2f2f0',
  roadBorder: '#d2d2ce',
  amber: '#E1674C',
  amberLight: '#FFCC00',
  amberSoft: 'rgba(255, 204, 0, 0.18)',
  coral: '#E1674C',
  coralSoft: 'rgba(225, 103, 76, 0.14)',
  blue: '#24A4D3',
  blueSoft: 'rgba(36, 164, 211, 0.14)',
  green: '#42AE85',
  greenSoft: 'rgba(66, 174, 133, 0.14)',
  white: '#ffffff',
};

export function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Draw crisp architectural paper backdrop + 24px drafting coordinate grid.
 */
export function drawBlueprintGrid(ctx, w = BP_W, h = BP_H) {
  ctx.fillStyle = BP_COLORS.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = BP_COLORS.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 24; x < w; x += 24) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = 24; y < h; y += 24) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
}

/**
 * Draw crisp architectural header kicker + right badge inside the canvas.
 */
export function drawBlueprintHeader(ctx, leftTitle, rightMeta, accent = BP_COLORS.teal) {
  ctx.fillStyle = accent;
  ctx.font = '700 11.5px "Inter Tight", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(leftTitle, 36, 30);

  if (rightMeta) {
    ctx.fillStyle = BP_COLORS.muted;
    ctx.font = '600 11px Manrope, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(rightMeta, BP_W - 36, 30);
    ctx.textAlign = 'left';
  }
}

/**
 * Draw horizontal engineering dimension callout line with end ticks and centered label.
 */
export function drawDimensionLine(ctx, x1, x2, y, label, color = BP_COLORS.teal) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.moveTo(x1, y - 5);
  ctx.lineTo(x1, y + 5);
  ctx.moveTo(x2, y - 5);
  ctx.lineTo(x2, y + 5);
  ctx.stroke();

  const mid = (x1 + x2) / 2;
  ctx.font = '700 11px "Inter Tight", sans-serif';
  const tw = ctx.measureText(label).width + 16;
  ctx.fillStyle = BP_COLORS.bg;
  ctx.fillRect(mid - tw / 2, y - 9, tw, 18);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(label, mid, y + 4);
  ctx.restore();
}

/**
 * Draw multi-line wrapped text cleanly inside a card.
 */
export function drawWrappedText(ctx, text, x, y, maxW, lineH, { color = BP_COLORS.muted, font = '500 11px Manrope, sans-serif', align = 'left' } = {}) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = align;
  const words = String(text || '').split(' ');
  let line = '';
  let cy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = w;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  ctx.restore();
}

/**
 * Draw crisp floating architectural tag pill on moving entities.
 */
export function drawEntityTag(ctx, x, y, text, color = BP_COLORS.teal) {
  ctx.save();
  ctx.font = '600 10px Manrope, sans-serif';
  const tw = ctx.measureText(text).width + 14;
  const tx = Math.max(24, Math.min(BP_W - tw - 24, x - tw / 2));
  const ty = Math.max(14, Math.min(BP_H - 28, y - 9));
  drawRoundedRect(ctx, tx, ty, tw, 18, 4);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.fillStyle = BP_COLORS.ink;
  ctx.textAlign = 'left';
  ctx.fillText(text, tx + 7, ty + 12.5);
  ctx.restore();
}

/**
 * Draw subtle dashed highlight border around a hovered or selected zone.
 */
export function drawZoneHighlight(ctx, zone) {
  if (!zone || !zone.rect) return;
  const [rx, ry, rw, rh] = zone.rect;
  ctx.save();
  drawRoundedRect(ctx, rx, ry, rw, rh, 12);
  ctx.fillStyle = 'rgba(255, 204, 0, 0.10)';
  ctx.fill();
  ctx.strokeStyle = zone.color || BP_COLORS.orange;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([6, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/**
 * Draw a clean editorial card with thin top accent bar.
 */
export function drawEditorialCard(ctx, x, y, w, h, { accent = BP_COLORS.orange, fill = '#ffffff', border = 'rgba(17, 17, 17, 0.13)', radius = 10 } = {}) {
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  if (accent) {
    ctx.fillStyle = accent;
    drawRoundedRect(ctx, x + 12, y, w - 24, 3, 2);
    ctx.fill();
  }
}

/**
 * Draw subtle architectural footer note + optional north arrow inside canvas.
 */
export function drawBlueprintFooter(ctx, leftLabel, rightLabel, { showNorth = false } = {}) {
  ctx.save();
  ctx.fillStyle = BP_COLORS.ink2;
  ctx.font = '700 10.5px "Inter Tight", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(leftLabel, 36, BP_H - 18);

  if (rightLabel) {
    ctx.fillStyle = BP_COLORS.muted;
    ctx.font = '600 10.5px Manrope, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(rightLabel, showNorth ? BP_W - 64 : BP_W - 36, BP_H - 18);
  }

  if (showNorth) {
    const nx = BP_W - 40;
    const ny = BP_H - 22;
    ctx.beginPath();
    ctx.moveTo(nx, ny - 12);
    ctx.lineTo(nx + 4.5, ny + 3);
    ctx.lineTo(nx, ny);
    ctx.lineTo(nx - 4.5, ny + 3);
    ctx.closePath();
    ctx.fillStyle = BP_COLORS.ink;
    ctx.fill();
    ctx.font = '700 9.5px "Inter Tight", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('B', nx, ny + 13);
  }
  ctx.restore();
}

/**
 * Arc-length parameterized polyline for smooth realistic kinematics & corner angle blending.
 */
export function buildPolyline(points) {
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
          let angle = s.angle;
          if (local > 0.82 && i < segs.length - 1) {
            angle = lerpAngle(s.angle, segs[i + 1].angle, ((local - 0.82) / 0.18) * 0.5);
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
  const diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + diff * t;
}

/**
 * Sample quadratic bezier curve cleanly for smooth telemetry / water / transit arcs.
 */
export function sampleQuad(x0, y0, cx, cy, x1, y1, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
    y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
  };
}

/**
 * Unified Retina HTML5 Canvas + Interactive Zone/Layer Inspection Bar mount helper.
 * Mirrors the exact UX & lifecycle of Project 01 (airportBlueprintCanvas.js).
 */
export function mountInteractiveBlueprintCanvas({
  hostEl,
  width = BP_W,
  height = BP_H,
  ariaLabel,
  allLabel = 'Toàn bộ sơ đồ',
  defaultNote,
  zones = [],
  initialPaused = false,
  initialTime = 1.6,
  drawFrame,
}) {
  hostEl.innerHTML = `
    <div class="pq-bp-wrap">
      <div class="pq-bp-stage">
        <canvas class="pq-bp-canvas" aria-label="${escapeAttr(ariaLabel)}"></canvas>
      </div>
      <div class="pq-bp-bar">
        <div class="pq-bp-zones" role="group" aria-label="Chọn phân khu hoặc lớp vận hành để xem chi tiết">
          <button type="button" class="pq-bp-zone-btn is-active" data-zone="all">${escapeAttr(allLabel)}</button>
          ${zones
            .map(
              (z) => `
                <button type="button" class="pq-bp-zone-btn" data-zone="${escapeAttr(z.id)}">
                  <span class="pq-bp-dot" style="background:${escapeAttr(z.color)}"></span>
                  <span>${escapeAttr(z.label)}</span>
                </button>
              `
            )
            .join('')}
        </div>
        <p class="pq-bp-note" data-role="zone-note">${escapeAttr(defaultNote)}</p>
      </div>
    </div>
  `;

  const canvas = hostEl.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const noteEl = hostEl.querySelector('[data-role="zone-note"]');
  const zonesBar = hostEl.querySelector('.pq-bp-zones');
  const zoneBtns = Array.from(zonesBar.querySelectorAll('[data-zone]'));

  let paused = Boolean(initialPaused);
  let activeZone = 'all';
  let hoverZone = null;
  let rafId = 0;
  let lastTs = 0;
  let simTime = initialTime;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  function setZone(zoneId) {
    activeZone = zoneId;
    zoneBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-zone') === zoneId));
    const found = zones.find((z) => z.id === zoneId);
    if (noteEl) {
      noteEl.textContent = found
        ? found.badge
          ? `${found.label} (${found.badge}): ${found.desc}`
          : `${found.label}: ${found.desc}`
        : defaultNote;
    }
    if (paused) render();
  }

  function hitTestZone(mx, my) {
    for (const z of zones) {
      if (!z.rect) continue;
      const [rx, ry, rw, rh] = z.rect;
      if (mx >= rx && mx <= rx + rw && my >= ry && my <= ry + rh) return z.id;
    }
    return null;
  }

  function toCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return [((e.clientX - rect.left) / rect.width) * width, ((e.clientY - rect.top) / rect.height) * height];
  }

  const onMouseMove = (e) => {
    const [mx, my] = toCanvasCoords(e);
    const nextHover = hitTestZone(mx, my);
    if (nextHover !== hoverZone) {
      hoverZone = nextHover;
      canvas.style.cursor = hoverZone ? 'pointer' : 'default';
      if (paused) render();
    }
  };

  const onMouseLeave = () => {
    if (hoverZone !== null) {
      hoverZone = null;
      canvas.style.cursor = 'default';
      if (paused) render();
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
  zonesBar.addEventListener('click', onBarClick);

  function render() {
    const focusId = hoverZone || (activeZone !== 'all' ? activeZone : null);
    const focusZone = focusId ? zones.find((z) => z.id === focusId) || null : null;
    drawFrame(ctx, simTime, { activeZone, hoverZone, focusId, focusZone, width, height });
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!paused) {
      simTime += dt;
    }
    render();
    if (!paused) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      rafId = 0;
    }
  }

  render();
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
        render();
      }
    },
    destroy() {
      if (rafId) window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseleave', onMouseLeave);
      canvas.removeEventListener('click', onCanvasClick);
      zonesBar.removeEventListener('click', onBarClick);
    },
  };
}

function escapeAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
