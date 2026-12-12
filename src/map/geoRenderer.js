/**
 * Renders interactive GeoJSON vector overlays (polygons & polylines for the 6 base-map projects)
 * and all 11 numbered interactive map pins directly inside the original Phú Quốc SVG.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) {
      el.setAttribute(k, String(v));
    }
  }
  return el;
}

function ringToPath(ring) {
  if (!Array.isArray(ring) || ring.length === 0) return '';
  return (
    ring
      .map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0]} ${pt[1]}`)
      .join(' ') + ' Z'
  );
}

function lineToPath(coords) {
  if (!Array.isArray(coords) || coords.length === 0) return '';
  return coords.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0]} ${pt[1]}`).join(' ');
}

export function createGeoRenderer({
  svg,
  projects,
  onSelect,
  onHover,
  onLeave,
}) {
  // Remove previous mounted layers if re-initialized
  svg.querySelectorAll('.pq-layer-vectors, .pq-layer-pins').forEach((node) => node.remove());

  const vectorLayer = createSvgEl('g', { class: 'pq-layer-vectors' });
  const pinLayer = createSvgEl('g', { class: 'pq-layer-pins' });

  // Place vector layer right before the first .pl place label (so text and stations stay on top)
  const firstLabel = svg.querySelector('.pl');
  if (firstLabel && firstLabel.parentNode === svg) {
    svg.insertBefore(vectorLayer, firstLabel);
  } else {
    svg.appendChild(vectorLayer);
  }
  // Place interactive pins on top of everything else
  svg.appendChild(pinLayer);

  const vectorById = new Map();
  const pinById = new Map();
  let currentScale = 1;

  function bindInteractiveEvents(el, project) {
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      onHover?.(project, e);
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      onHover?.(project, e);
    });
    el.addEventListener('pointerleave', () => {
      onLeave?.(project);
    });
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      onSelect?.(project);
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        onSelect?.(project);
      }
    });
  }

  // 1. Mount interactive vector overlays (Polygons & LineStrings from GeoJSON)
  for (const project of projects) {
    const geom = project.feature?.geometry;
    if (!geom) continue;

    const color = project.categoryInfo?.color || '#E1674C';

    if (geom.type === 'Polygon' && Array.isArray(geom.coordinates?.[0])) {
      const d = geom.coordinates.map(ringToPath).join(' ');
      const path = createSvgEl('path', {
        class: 'pq-vec-polygon',
        d,
        'data-project-id': project.id,
        style: `--cat-color: ${color}`,
      });
      bindInteractiveEvents(path, project);
      vectorLayer.appendChild(path);
      vectorById.set(project.id, path);
    } else if (geom.type === 'LineString' && Array.isArray(geom.coordinates)) {
      const d = lineToPath(geom.coordinates);
      const isRail = project.id === 'pq-lrt';
      const g = createSvgEl('g', {
        class: `pq-vec-line${isRail ? ' is-rail' : ''}`,
        'data-project-id': project.id,
        style: `--cat-color: ${color}`,
      });
      g.appendChild(createSvgEl('path', { class: 'pq-vec-line-hit', d }));
      g.appendChild(createSvgEl('path', { class: 'pq-vec-line-stroke', d }));
      bindInteractiveEvents(g, project);
      vectorLayer.appendChild(g);
      vectorById.set(project.id, g);
    }
  }

  // 2. Mount all 11 numbered interactive pins
  for (const project of projects) {
    const [px, py] = project.pin;
    const color = project.categoryInfo?.color || '#E1674C';
    const inkColor = project.categoryInfo?.inkColor || '#ffffff';
    const anchor = project.labelAnchor === 'end' ? 'end' : 'start';
    const labelX = anchor === 'end' ? -20 : 20;

    const pinGroup = createSvgEl('g', {
      class: 'pq-pin',
      tabindex: '0',
      role: 'button',
      'aria-label': `${project.number}. ${project.name}`,
      'data-project-id': project.id,
      style: `--cat-color: ${color}; --cat-ink: ${inkColor}`,
      transform: `translate(${px} ${py}) scale(${currentScale})`,
    });

    // Subtle expanding pulse ring (visible only when selected)
    pinGroup.appendChild(
      createSvgEl('circle', {
        class: 'pq-pin-pulse',
        cx: 0,
        cy: 0,
        r: 17,
      })
    );

    // Soft hover/active halo
    pinGroup.appendChild(
      createSvgEl('circle', {
        class: 'pq-pin-halo',
        cx: 0,
        cy: 0,
        r: 20,
      })
    );

    // Pin marker body (crisp circular badge with subtle pointer tail)
    const body = createSvgEl('g', { class: 'pq-pin-body' });
    body.appendChild(
      createSvgEl('circle', {
        class: 'pq-pin-shell',
        cx: 0,
        cy: 0,
        r: 13.5,
      })
    );

    const numText = createSvgEl('text', {
      class: 'pq-pin-num',
      x: 0,
      y: 0.5,
    });
    numText.textContent = String(project.number);
    body.appendChild(numText);
    pinGroup.appendChild(body);

    // Clean shortName label beside the pin
    const label = createSvgEl('text', {
      class: 'pq-pin-label',
      x: labelX,
      y: 4,
      'text-anchor': anchor,
    });
    label.textContent = project.shortName || project.name;
    pinGroup.appendChild(label);

    bindInteractiveEvents(pinGroup, project);
    pinLayer.appendChild(pinGroup);
    pinById.set(project.id, { el: pinGroup, x: px, y: py });
  }

  // Mark SVG so old static pin2 labels hide cleanly
  svg.classList.add('pq-pins-mounted');

  function updateScale(svgUnitsPerPx) {
    if (!Number.isFinite(svgUnitsPerPx) || svgUnitsPerPx <= 0) return;
    currentScale = svgUnitsPerPx;

    for (const entry of pinById.values()) {
      entry.el.setAttribute('transform', `translate(${entry.x} ${entry.y}) scale(${currentScale})`);
    }

    // Show all pin labels cleanly when zoomed in closer
    svg.classList.toggle('pq-zoom-labels', currentScale < 3.6);
  }

  function setState({ selectedId = null, hoveredId = null, visibleIds = null } = {}) {
    const hasSelection = Boolean(selectedId);

    for (const project of projects) {
      const id = project.id;
      const isVisible = !visibleIds || visibleIds.has(id);
      const isSelected = id === selectedId;
      const isHovered = id === hoveredId;
      const isDimmed = hasSelection && !isSelected && !isHovered;

      const pinEntry = pinById.get(id);
      if (pinEntry) {
        const el = pinEntry.el;
        el.classList.toggle('is-hidden', !isVisible);
        el.classList.toggle('is-selected', isSelected);
        el.classList.toggle('is-hovered', isHovered);
        el.classList.toggle('is-dimmed', isDimmed);
        el.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      }

      const vecEl = vectorById.get(id);
      if (vecEl) {
        vecEl.classList.toggle('is-hidden', !isVisible);
        vecEl.classList.toggle('is-selected', isSelected);
        vecEl.classList.toggle('is-hovered', isHovered);
        vecEl.classList.toggle('is-dimmed', isDimmed);
      }
    }

    // Keep hovered or selected pin on top in SVG paint order
    if (hoveredId && pinById.has(hoveredId)) {
      pinLayer.appendChild(pinById.get(hoveredId).el);
    }
    if (selectedId && pinById.has(selectedId)) {
      pinLayer.appendChild(pinById.get(selectedId).el);
    }
  }

  return {
    updateScale,
    setState,
  };
}
