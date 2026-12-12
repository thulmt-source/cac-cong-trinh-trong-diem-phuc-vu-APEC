/**
 * Main entry point for the interactive Phú Quốc APEC 2027 map & architectural dossier.
 * - Top section (#pqMap): Original Phú Quốc SVG map with 11 interactive pins, filter sidebar,
 *   compact focus card, zoom/tour controls, and scroll bridge.
 * - Below map (#pqDossier): Complete editorial breakdown of all 11 projects featuring
 *   interactive Spatial Modeling & Operational Modeling schematics.
 */

import { loadProjectDataset } from './map/dataLoader.js';
import { createGeoRenderer } from './map/geoRenderer.js';
import { createMapController } from './map/mapController.js';
import { createMapTooltip } from './ui/tooltip.js';
import { createLeftFilterRail } from './ui/leftFilterRail.js';
import { createProjectPreview } from './ui/projectPreview.js';
import { createBottomControlBar } from './ui/bottomControlBar.js';
import { createProjectDossier } from './ui/projectDossier.js';

const TOUR_INTERVAL_MS = 4800;

async function initApp() {
  const rootWrap = document.getElementById('zacPQ');
  const mapSection = document.getElementById('pqMap');
  const pinStage = mapSection?.querySelector('.pin');
  const svg = pinStage?.querySelector('svg.msv');

  if (!rootWrap || !mapSection || !pinStage || !svg) {
    console.error('Không tìm thấy cấu trúc bản đồ Phú Quốc gốc (#pqMap .pin svg.msv).');
    return;
  }

  const dataset = await loadProjectDataset();
  const { meta, categories, projects, projectsById } = dataset;

  let selectedId = null;
  let hoveredId = null;
  let visibleIds = new Set(projects.map((p) => p.id));
  let filteredList = [...projects];
  let tourTimer = 0;
  let tourRunning = false;

  const tooltip = createMapTooltip(pinStage);

  function computeSafeInsets({ sidebarCollapsed, detailOpen }) {
    const mobile = window.matchMedia('(max-width: 860px)').matches;
    if (mobile) {
      return {
        top: 66,
        right: 16,
        bottom: detailOpen ? 235 : 68,
        left: 16,
      };
    }
    return {
      top: 24,
      right: detailOpen ? 390 : 28,
      bottom: 66,
      left: sidebarCollapsed ? 28 : 344,
    };
  }

  function stopTour() {
    if (!tourRunning) return;
    tourRunning = false;
    if (tourTimer) {
      window.clearInterval(tourTimer);
      tourTimer = 0;
    }
    controls.setTourRunning(false);
  }

  const mapController = createMapController({
    mapSection,
    svg,
    onScaleChange: (u) => {
      geoRenderer.updateScale(u);
    },
    onUserInteract: () => {
      stopTour();
      tooltip.hide();
    },
    onBackgroundClick: () => {
      if (selectedId) {
        clearSelection({ resetCamera: false });
      }
    },
  });

  const geoRenderer = createGeoRenderer({
    svg,
    projects,
    onSelect: (project) => {
      stopTour();
      selectProject(project);
    },
    onHover: (project, event) => {
      hoveredId = project.id;
      geoRenderer.setState({ selectedId, hoveredId, visibleIds });
      tooltip.show(project, event);
    },
    onLeave: () => {
      hoveredId = null;
      geoRenderer.setState({ selectedId, hoveredId, visibleIds });
      tooltip.hide();
    },
  });

  const sidebar = createLeftFilterRail({
    container: pinStage,
    meta,
    categories,
    projects,
    onSelectProject: (project) => {
      stopTour();
      selectProject(project);
    },
    onHoverProject: (id) => {
      hoveredId = id;
      geoRenderer.setState({ selectedId, hoveredId, visibleIds });
    },
    onFilterChange: (nextVisibleIds, nextFilteredList) => {
      visibleIds = nextVisibleIds;
      filteredList = nextFilteredList;
      geoRenderer.setState({ selectedId, hoveredId, visibleIds });
      if (selectedId && !visibleIds.has(selectedId)) {
        clearSelection({ resetCamera: false });
      }
    },
    onToggleCollapse: (collapsed) => {
      mapController.setLayoutInsets(
        computeSafeInsets({
          sidebarCollapsed: collapsed,
          detailOpen: focusCard.isOpen(),
        })
      );
      if (selectedId) {
        mapController.focusProject(projectsById.get(selectedId), { animate: true });
      } else {
        mapController.resetOverview({ animate: true });
      }
    },
  });

  const dossier = createProjectDossier({
    mountTarget: rootWrap,
    meta,
    categories,
    projects,
    onLocateOnMap: (projectId) => {
      stopTour();
      const proj = projectsById.get(projectId);
      if (!proj) return;
      mapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      selectProject(proj, { animate: true });
    },
    onSelectFromDossier: (projectId) => {
      stopTour();
      const proj = projectsById.get(projectId);
      if (!proj) return;
      // Keep the map state synced quietly without jumping away from the dossier
      selectProject(proj, { animate: false });
    },
    onScrollToMap: () => {
      mapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
  });

  const focusCard = createProjectPreview({
    container: pinStage,
    onClose: () => {
      stopTour();
      clearSelection({ resetCamera: true });
    },
    onPrev: () => {
      stopTour();
      stepProject(-1);
    },
    onNext: () => {
      stopTour();
      stepProject(1);
    },
    onOverview: () => {
      stopTour();
      clearSelection({ resetCamera: true });
    },
    onViewDossier: (project) => {
      stopTour();
      if (project?.id) {
        dossier.showProject(project.id, { scroll: true });
      } else {
        document.getElementById('pqDossier')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
  });

  const controls = createBottomControlBar({
    container: pinStage,
    onZoomIn: () => {
      stopTour();
      mapController.zoomBy(0.72);
    },
    onZoomOut: () => {
      stopTour();
      mapController.zoomBy(1.38);
    },
    onOverview: () => {
      stopTour();
      clearSelection({ resetCamera: true });
    },
    onToggleTour: () => {
      if (tourRunning) {
        stopTour();
      } else {
        startTour();
      }
    },
  });

  function updateHash(id) {
    const nextHash = id ? `#project=${encodeURIComponent(id)}` : '';
    if (window.location.hash !== nextHash) {
      window.history.replaceState(
        null,
        '',
        nextHash || window.location.pathname + window.location.search
      );
    }
  }

  function selectProject(project, { animate = true } = {}) {
    if (!project) return;
    selectedId = project.id;
    tooltip.hide();
    sidebar.closeMobile();
    sidebar.setSelected(selectedId);
    focusCard.open(project, projects.length);
    dossier.showProject(selectedId, { scroll: false });

    mapController.setLayoutInsets(
      computeSafeInsets({
        sidebarCollapsed: sidebar.isCollapsed(),
        detailOpen: true,
      })
    );
    mapController.setFocusProjectVisuals(project);
    geoRenderer.setState({ selectedId, hoveredId, visibleIds });
    mapController.focusProject(project, { animate });
    updateHash(selectedId);
  }

  function clearSelection({ resetCamera = true } = {}) {
    selectedId = null;
    tooltip.hide();
    sidebar.setSelected(null);
    focusCard.close();

    mapController.setLayoutInsets(
      computeSafeInsets({
        sidebarCollapsed: sidebar.isCollapsed(),
        detailOpen: false,
      })
    );
    mapController.setFocusProjectVisuals(null);
    geoRenderer.setState({ selectedId: null, hoveredId, visibleIds });
    updateHash(null);

    if (resetCamera) {
      mapController.resetOverview({ animate: true });
    }
  }

  function stepProject(delta) {
    const pool = filteredList.length > 0 ? filteredList : projects;
    if (pool.length === 0) return;
    const currentIdx = pool.findIndex((p) => p.id === selectedId);
    let nextIdx;
    if (currentIdx === -1) {
      nextIdx = delta > 0 ? 0 : pool.length - 1;
    } else {
      nextIdx = (currentIdx + delta + pool.length) % pool.length;
    }
    selectProject(pool[nextIdx], { animate: true });
  }

  function startTour() {
    const pool = filteredList.length > 0 ? filteredList : projects;
    if (pool.length === 0) return;

    tourRunning = true;
    controls.setTourRunning(true);

    if (!selectedId || !pool.some((p) => p.id === selectedId)) {
      selectProject(pool[0], { animate: true });
    } else {
      stepProject(1);
    }

    tourTimer = window.setInterval(() => {
      if (!tourRunning) return;
      stepProject(1);
    }, TOUR_INTERVAL_MS);
  }

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) return;

    if (e.key === 'Escape' && selectedId) {
      stopTour();
      clearSelection({ resetCamera: true });
    } else if (e.key === 'ArrowRight') {
      stopTour();
      stepProject(1);
    } else if (e.key === 'ArrowLeft') {
      stopTour();
      stepProject(-1);
    } else if (e.key === '+' || e.key === '=') {
      stopTour();
      mapController.zoomBy(0.75);
    } else if (e.key === '-') {
      stopTour();
      mapController.zoomBy(1.34);
    }
  });

  // Keep layout insets accurate across viewport resize
  window.addEventListener('resize', () => {
    mapController.setLayoutInsets(
      computeSafeInsets({
        sidebarCollapsed: sidebar.isCollapsed(),
        detailOpen: focusCard.isOpen(),
      })
    );
  });

  // Initial camera frame & deep-link support (#project=<id>)
  mapController.setLayoutInsets(
    computeSafeInsets({
      sidebarCollapsed: false,
      detailOpen: false,
    })
  );
  mapController.resetOverview({ animate: false });
  geoRenderer.setState({ selectedId: null, hoveredId: null, visibleIds });

  const hashMatch = window.location.hash.match(/project=([^&]+)/);
  if (hashMatch) {
    const targetId = decodeURIComponent(hashMatch[1]);
    const targetProj = projectsById.get(targetId);
    if (targetProj) {
      selectProject(targetProj, { animate: false });
    }
  }
}

initApp().catch((err) => {
  console.error('Lỗi khởi tạo bản đồ Phú Quốc APEC 2027:', err);
});
