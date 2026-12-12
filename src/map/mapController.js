/**
 * Full-viewport SVG camera controller for the original Phú Quốc base map:
 * - Smooth viewBox pan (pointer drag), mouse-wheel zoom around cursor, and 2-finger pinch zoom
 * - Safe-inset framing accounting for open left sidebar / right detail drawer / mobile bottom sheet
 * - Scale-invariant base-map labels (.pl), LRT stations (.st), rail ties (.lrtt/.lrtb/.lrt), and animated train (.tram)
 * - Smooth ease-out fly-to transitions for every project pin or island overview
 */

const OVERVIEW_BBOX = [57, 114, 2953, 6100];
const MIN_VIEW_W = 420;
const MAX_VIEW_W = 9200;

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function createMapController({
  mapSection,
  svg,
  onScaleChange,
  onUserInteract,
  onBackgroundClick,
}) {
  // Parse original place labels (.pl text) once so we can scale them cleanly around their anchor points
  const placeLabels = [];
  svg.querySelectorAll('.pl text').forEach((txt) => {
    const ox = parseFloat(txt.getAttribute('x') || '0');
    const oy = parseFloat(txt.getAttribute('y') || '0');
    txt.setAttribute('x', '0');
    txt.setAttribute('y', '0');
    placeLabels.push({ el: txt, x: ox, y: oy });
  });

  // Parse LRT stations (.st[data-p]) so they scale cleanly with zoom
  const lrtStations = [];
  svg.querySelectorAll('.st[data-p]').forEach((st) => {
    const parts = (st.getAttribute('data-p') || '').split(',').map(Number);
    if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      lrtStations.push({ el: st, x: parts[0], y: parts[1] });
    }
  });

  // Base-map strokes that scale with zoom
  const lrtTies = svg.querySelector('.lrtt');
  const lrtBase = svg.querySelector('.lrtb');
  const lrtLine = svg.querySelector('.lrt');
  const reclPath = svg.querySelector('.recl');
  const tramEl = svg.querySelector('.tram');

  let lrtTotalLength = 0;
  if (lrtLine && typeof lrtLine.getTotalLength === 'function') {
    try {
      lrtTotalLength = lrtLine.getTotalLength();
    } catch {
      lrtTotalLength = 0;
    }
  }

  // Camera state: viewBox { x, y, w, h }
  let camera = { x: 0, y: 0, w: 3287, h: 6791 };
  let animRaf = 0;
  let insets = { top: 24, right: 24, bottom: 24, left: 24 };
  let currentScale = 1;

  // LRT train animation state
  let lrtActive = false;
  let tramRaf = 0;
  let tramProgress = 0;
  let tramLastTs = 0;

  function getViewportSize() {
    const rect = svg.getBoundingClientRect();
    return {
      vw: Math.max(1, rect.width || window.innerWidth),
      vh: Math.max(1, rect.height || window.innerHeight),
    };
  }

  function applyCamera(next) {
    const { vw, vh } = getViewportSize();
    const aspect = vh / vw;
    const w = clamp(next.w, MIN_VIEW_W, MAX_VIEW_W);
    const h = w * aspect;

    // Keep island within reasonable pan bounds
    const minX = -w * 0.45;
    const maxX = 3287 - w * 0.55;
    const minY = -h * 0.35;
    const maxY = 6791 - h * 0.65;

    camera = {
      x: clamp(next.x, Math.min(minX, maxX), Math.max(minX, maxX)),
      y: clamp(next.y, Math.min(minY, maxY), Math.max(minY, maxY)),
      w,
      h,
    };

    svg.setAttribute(
      'viewBox',
      `${camera.x.toFixed(2)} ${camera.y.toFixed(2)} ${camera.w.toFixed(2)} ${camera.h.toFixed(2)}`
    );

    currentScale = camera.w / vw;
    syncScaleDependentElements(currentScale);
    onScaleChange?.(currentScale);
  }

  function syncScaleDependentElements(u) {
    for (const lbl of placeLabels) {
      lbl.el.setAttribute('transform', `translate(${lbl.x} ${lbl.y}) scale(${u})`);
    }
    for (const st of lrtStations) {
      st.el.setAttribute('transform', `translate(${st.x} ${st.y}) scale(${u})`);
    }
    if (lrtTies) {
      lrtTies.setAttribute('stroke-width', (8.5 * u).toFixed(2));
      lrtTies.setAttribute('stroke-dasharray', `${(2.2 * u).toFixed(2)} ${(6 * u).toFixed(2)}`);
    }
    if (lrtBase) {
      lrtBase.setAttribute('stroke-width', (4.8 * u).toFixed(2));
    }
    if (lrtLine) {
      lrtLine.setAttribute('stroke-width', (2.3 * u).toFixed(2));
    }
    if (reclPath) {
      reclPath.setAttribute('stroke-width', (1.6 * u).toFixed(2));
      reclPath.setAttribute('stroke-dasharray', `${(5 * u).toFixed(2)} ${(4 * u).toFixed(2)}`);
    }
    if (lrtActive && tramEl && lrtLine && lrtTotalLength > 0) {
      positionTram(tramProgress, u);
    }
  }

  function positionTram(t, u) {
    if (!tramEl || !lrtLine || lrtTotalLength <= 0) return;
    const dist = clamp(t, 0, 1) * lrtTotalLength;
    const pt = lrtLine.getPointAtLength(dist);
    const ahead = lrtLine.getPointAtLength(Math.min(lrtTotalLength, dist + 8));
    const behind = lrtLine.getPointAtLength(Math.max(0, dist - 8));
    const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
    tramEl.setAttribute(
      'transform',
      `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${u.toFixed(3)})`
    );
  }

  function startTramLoop() {
    stopTramLoop();
    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !lrtLine || lrtTotalLength <= 0) {
      positionTram(0.45, currentScale);
      return;
    }
    tramLastTs = 0;
    function tick(ts) {
      if (!lrtActive) return;
      if (!tramLastTs) tramLastTs = ts;
      const dt = Math.min(0.05, (ts - tramLastTs) / 1000);
      tramLastTs = ts;
      tramProgress = (tramProgress + dt * 0.095) % 1;
      positionTram(tramProgress, currentScale);
      tramRaf = requestAnimationFrame(tick);
    }
    tramRaf = requestAnimationFrame(tick);
  }

  function stopTramLoop() {
    if (tramRaf) {
      cancelAnimationFrame(tramRaf);
      tramRaf = 0;
    }
  }

  function computeCameraForBbox(bbox, customInsets = insets, padFactor = 1.16) {
    const [bx1, by1, bx2, by2] = bbox;
    const bw = Math.max(220, bx2 - bx1);
    const bh = Math.max(220, by2 - by1);
    const cx = (bx1 + bx2) / 2;
    const cy = (by1 + by2) / 2;

    const { vw, vh } = getViewportSize();
    const safeW = Math.max(180, vw - customInsets.left - customInsets.right);
    const safeH = Math.max(180, vh - customInsets.top - customInsets.bottom);

    const scaleX = (bw * padFactor) / safeW;
    const scaleY = (bh * padFactor) / safeH;
    const u = Math.max(scaleX, scaleY);

    const w = clamp(u * vw, MIN_VIEW_W, MAX_VIEW_W);
    const h = w * (vh / vw);

    // Place the bbox center in the middle of the safe visible area
    const safeCenterPxX = customInsets.left + safeW / 2;
    const safeCenterPxY = customInsets.top + safeH / 2;
    const x = cx - (safeCenterPxX / vw) * w;
    const y = cy - (safeCenterPxY / vh) * h;

    return { x, y, w, h };
  }

  function cancelAnimation() {
    if (animRaf) {
      cancelAnimationFrame(animRaf);
      animRaf = 0;
    }
  }

  function animateTo(target, duration = 620) {
    cancelAnimation();
    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || duration <= 0) {
      applyCamera(target);
      return;
    }

    const start = { ...camera };
    const startTs = performance.now();

    function step(now) {
      const t = clamp((now - startTs) / duration, 0, 1);
      const k = easeOutCubic(t);
      applyCamera({
        x: start.x + (target.x - start.x) * k,
        y: start.y + (target.y - start.y) * k,
        w: start.w + (target.w - start.w) * k,
      });
      if (t < 1) {
        animRaf = requestAnimationFrame(step);
      } else {
        animRaf = 0;
      }
    }
    animRaf = requestAnimationFrame(step);
  }

  function fitBbox(bbox, { animate = true, duration = 640, padFactor = 1.16 } = {}) {
    const target = computeCameraForBbox(bbox, insets, padFactor);
    if (animate) {
      animateTo(target, duration);
    } else {
      cancelAnimation();
      applyCamera(target);
    }
  }

  function resetOverview({ animate = true } = {}) {
    fitBbox(OVERVIEW_BBOX, { animate, duration: 640, padFactor: 1.08 });
  }

  function focusProject(project, { animate = true } = {}) {
    if (!project) {
      resetOverview({ animate });
      return;
    }
    if (Array.isArray(project.bbox) && project.bbox.length === 4) {
      fitBbox(project.bbox, { animate, duration: 660, padFactor: 1.24 });
      return;
    }
    const [px, py] = project.pin || [1884, 4742];
    fitBbox([px - 420, py - 420, px + 420, py + 420], {
      animate,
      duration: 640,
      padFactor: 1.2,
    });
  }

  function zoomBy(factor, clientX = null, clientY = null, { animate = true } = {}) {
    const rect = svg.getBoundingClientRect();
    const { vw, vh } = getViewportSize();

    // Anchor around pointer or center of safe area
    let normX;
    let normY;
    if (clientX !== null && clientY !== null) {
      normX = (clientX - rect.left) / vw;
      normY = (clientY - rect.top) / vh;
    } else {
      const safeW = Math.max(180, vw - insets.left - insets.right);
      const safeH = Math.max(180, vh - insets.top - insets.bottom);
      normX = (insets.left + safeW / 2) / vw;
      normY = (insets.top + safeH / 2) / vh;
    }

    const nextW = clamp(camera.w * factor, MIN_VIEW_W, MAX_VIEW_W);
    const nextH = nextW * (vh / vw);
    const worldX = camera.x + normX * camera.w;
    const worldY = camera.y + normY * camera.h;

    const target = {
      x: worldX - normX * nextW,
      y: worldY - normY * nextH,
      w: nextW,
      h: nextH,
    };

    if (animate) {
      animateTo(target, 260);
    } else {
      cancelAnimation();
      applyCamera(target);
    }
  }

  function setFocusProjectVisuals(project) {
    if (project?.legacyLayerClass) {
      mapSection.setAttribute('data-focus-layer', project.legacyLayerClass);
    } else {
      mapSection.removeAttribute('data-focus-layer');
    }

    const shouldRunLrt = project?.id === 'pq-lrt';
    lrtActive = shouldRunLrt;
    mapSection.classList.toggle('pq-lrt-active', shouldRunLrt);
    if (shouldRunLrt) {
      startTramLoop();
    } else {
      stopTramLoop();
    }
  }

  function setLayoutInsets(nextInsets) {
    insets = { ...insets, ...nextInsets };
  }

  // --- Pointer Pan + Multi-Touch Pinch Zoom + Wheel Zoom ---
  const activePointers = new Map();
  let dragStart = null;
  let didDrag = false;
  let pinchPrevDist = 0;

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      dragStart = {
        pointerId: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        camX: camera.x,
        camY: camera.y,
        startedOnFeature: Boolean(e.target.closest('.pq-pin, .pq-vec-polygon, .pq-vec-line')),
      };
      didDrag = false;
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      pinchPrevDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      dragStart = null;
    }
  }

  function onPointerMove(e) {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchPrevDist > 10 && dist > 10) {
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const factor = pinchPrevDist / dist;
        zoomBy(factor, midX, midY, { animate: false });
        onUserInteract?.();
      }
      pinchPrevDist = dist;
      didDrag = true;
      return;
    }

    if (dragStart && dragStart.pointerId === e.pointerId) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      if (!didDrag && Math.hypot(dx, dy) > 5) {
        didDrag = true;
        cancelAnimation();
        svg.classList.add('is-panning');
        onUserInteract?.();
      }
      if (didDrag) {
        const { vw, vh } = getViewportSize();
        applyCamera({
          x: dragStart.camX - (dx / vw) * camera.w,
          y: dragStart.camY - (dy / vh) * camera.h,
          w: camera.w,
        });
      }
    }
  }

  function onPointerUp(e) {
    const wasSingleBackgroundTap =
      dragStart &&
      dragStart.pointerId === e.pointerId &&
      !didDrag &&
      !dragStart.startedOnFeature;

    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) {
      pinchPrevDist = 0;
    }
    if (activePointers.size === 0) {
      dragStart = null;
      svg.classList.remove('is-panning');
      if (wasSingleBackgroundTap) {
        onBackgroundClick?.();
      }
    }
  }

  function onWheel(e) {
    // Allow natural page scrolling down to the 11-project dossier below the map;
    // zoom the map when holding Ctrl/Cmd (or trackpad pinch gesture, which sets ctrlKey=true).
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    onUserInteract?.();
    const delta = clamp(e.deltaY, -160, 160);
    const factor = Math.exp(delta * 0.004);
    zoomBy(factor, e.clientX, e.clientY, { animate: false });
  }

  function onDblClick(e) {
    if (e.target.closest('.pq-pin, .pq-vec-polygon, .pq-vec-line')) return;
    onUserInteract?.();
    zoomBy(0.68, e.clientX, e.clientY, { animate: true });
  }

  svg.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  svg.addEventListener('wheel', onWheel, { passive: false });
  svg.addEventListener('dblclick', onDblClick);

  // Keep viewBox aspect ratio accurate on window resize
  let resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const cx = camera.x + camera.w / 2;
      const cy = camera.y + camera.h / 2;
      const { vw, vh } = getViewportSize();
      const nextH = camera.w * (vh / vw);
      applyCamera({ x: cx - camera.w / 2, y: cy - nextH / 2, w: camera.w });
    }, 60);
  }
  window.addEventListener('resize', onResize);

  return {
    resetOverview,
    focusProject,
    zoomBy,
    setLayoutInsets,
    setFocusProjectVisuals,
    getCurrentScale: () => currentScale,
    destroy() {
      cancelAnimation();
      stopTramLoop();
      svg.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      svg.removeEventListener('wheel', onWheel);
      svg.removeEventListener('dblclick', onDblClick);
      window.removeEventListener('resize', onResize);
    },
  };
}
