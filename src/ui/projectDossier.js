/**
 * Dedicated Single-Project Interactive Spotlight View mounted directly below the Phú Quốc map.
 * - Top selector bar: Category filter + 11-project clickable index strip (01..11) synced 1:1 with map pins.
 * - Spotlight stage: Displays ONE selected project at a time with full editorial depth:
 *     1. Project header, location, Prev/Next buttons, and "Locate on Map ↑" action
 *     2. Live Animated Model Showcase (Mô hình không gian / Mô hình hoạt động) with Play/Pause control
 *     3. 3-column quantitative metrics strip
 *     4. Two-column spread: Overview & APEC 2027 role + hairline technical specifications
 *     5. Bottom Prev/Next project pagination cards
 */

import { escapeHtml } from '../utils/editorialHelpers.js';
import { renderProjectModel } from './spatialModels.js';

export function createProjectDossier({
  mountTarget,
  meta,
  categories,
  projects,
  onLocateOnMap,
  onSelectFromDossier,
  onScrollToMap,
}) {
  const section = document.createElement('section');
  section.id = 'pqDossier';
  section.className = 'pq-dossier';
  section.setAttribute('aria-label', 'Nội dung chi tiết và mô hình động từng công trình APEC 2027');

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeCategory = 'all';
  let activeProjectId = projects[0]?.id || null;
  let isMotionPaused = prefersReducedMotion;
  let activeModelController = null;
  const projectModes = new Map(projects.map((p) => [p.id, 'spatial']));

  const categoryCounts = new Map();
  for (const p of projects) {
    categoryCounts.set(p.category, (categoryCounts.get(p.category) || 0) + 1);
  }

  section.innerHTML = `
    <!-- Sticky Project Selector Header (Categories + 11-Project Index Strip) -->
    <div class="pq-dos-nav-wrap">
      <div class="pq-dos-nav" role="navigation" aria-label="Chọn công trình để xem nội dung và mô hình động">
        <div class="pq-dos-nav-row">
          <div class="pq-dos-nav-cats" data-role="dos-cats"></div>
          <button type="button" class="pq-dos-top-btn" data-action="back-to-map">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="18 15 12 9 6 15"/>
            </svg>
            <span>Lên bản đồ</span>
          </button>
        </div>
        <div class="pq-proj-strip" role="tablist" aria-label="Danh sách 11 công trình trọng điểm" data-role="proj-strip"></div>
      </div>
    </div>

    <!-- Dedicated Single-Project Editorial & Animated Model Stage -->
    <div class="pq-dos-wrap">
      <div class="pq-spotlight-host" data-role="spotlight-host"></div>

      <footer class="pq-dos-footer">
        <div class="pq-dos-footer-meta">
          <p class="pq-dos-footer-src">
            Nguồn dữ liệu: ${escapeHtml((meta.sources || []).join(' · ') || 'Tài liệu tổng hợp 11 công trình trọng điểm APEC 2027 tại Phú Quốc')}.
          </p>
          <p class="pq-dos-footer-note">
            Mỗi công trình có hai mô hình động tương tác (không gian &amp; hoạt động) dựng trực quan từ thông số thực tế trong tài liệu; vị trí ghim trên bản đồ mang tính minh họa tương đối.
          </p>
        </div>
        <button type="button" class="pq-foot-btn pq-foot-btn--primary" data-action="back-to-map">
          ↑ Quay lại bản đồ Phú Quốc
        </button>
      </footer>
    </div>
  `;

  mountTarget.appendChild(section);

  const catsEl = section.querySelector('[data-role="dos-cats"]');
  const stripEl = section.querySelector('[data-role="proj-strip"]');
  const stageHostEl = section.querySelector('[data-role="spotlight-host"]');

  function getFilteredProjects() {
    if (activeCategory === 'all') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }

  function renderCategoryBar() {
    const allActive = activeCategory === 'all';
    catsEl.innerHTML = [
      `<button type="button" class="pq-dos-cat-btn${allActive ? ' is-active' : ''}" data-cat="all" aria-pressed="${allActive}">Tất cả (${projects.length})</button>`,
      ...categories.map((cat) => {
        const isActive = activeCategory === cat.id;
        const count = categoryCounts.get(cat.id) || 0;
        return `
          <button type="button" class="pq-dos-cat-btn${isActive ? ' is-active' : ''}" data-cat="${escapeHtml(cat.id)}" aria-pressed="${isActive}">
            <span class="pq-filter-swatch" style="background:${escapeHtml(cat.color)}"></span>
            <span>${escapeHtml(cat.name)} (${count})</span>
          </button>
        `;
      }),
    ].join('');
  }

  function renderProjectStrip() {
    const list = getFilteredProjects();
    stripEl.innerHTML = list
      .map((p) => {
        const isCurrent = p.id === activeProjectId;
        const color = p.categoryInfo?.color || '#E1674C';
        const inkColor = p.categoryInfo?.inkColor || '#ffffff';
        const numStr = String(p.number).padStart(2, '0');
        return `
          <button
            type="button"
            class="pq-proj-tab${isCurrent ? ' is-active' : ''}"
            role="tab"
            aria-selected="${isCurrent}"
            data-proj-tab="${escapeHtml(p.id)}"
            style="--cat-color: ${escapeHtml(color)}; --cat-ink: ${escapeHtml(inkColor)}"
            title="${p.number}. ${escapeHtml(p.name)}"
          >
            <span class="pq-proj-tab-num">${numStr}</span>
            <span class="pq-proj-tab-name">${escapeHtml(p.shortName || p.name)}</span>
          </button>
        `;
      })
      .join('');

    // Keep the active tab scrolled gently into view inside the horizontal strip
    const activeTab = stripEl.querySelector('.pq-proj-tab.is-active');
    if (activeTab && typeof activeTab.scrollIntoView === 'function') {
      activeTab.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }

  function destroyActiveModel() {
    if (activeModelController && typeof activeModelController.destroy === 'function') {
      activeModelController.destroy();
    }
    activeModelController = null;
  }

  function mountModelContent(canvasEl, model) {
    destroyActiveModel();
    if (!canvasEl || !model) return;
    if (typeof model.mount === 'function') {
      canvasEl.innerHTML = '';
      activeModelController = model.mount(canvasEl, { paused: isMotionPaused }) || null;
    } else {
      canvasEl.innerHTML = model.svg || '';
    }
  }

  function syncMotionState() {
    const box = stageHostEl.querySelector('.pq-model-box');
    if (!box) return;
    box.classList.toggle('is-paused', isMotionPaused);

    if (activeModelController && typeof activeModelController.setPaused === 'function') {
      activeModelController.setPaused(isMotionPaused);
    }

    const svgEl = box.querySelector('svg');
    if (svgEl) {
      try {
        if (isMotionPaused && typeof svgEl.pauseAnimations === 'function') {
          svgEl.pauseAnimations();
        } else if (!isMotionPaused && typeof svgEl.unpauseAnimations === 'function') {
          svgEl.unpauseAnimations();
        }
      } catch {
        // Safe fallback for environments without SMIL pause API
      }
    }

    const playBtn = box.querySelector('[data-action="toggle-motion"]');
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', isMotionPaused ? 'true' : 'false');
      playBtn.innerHTML = isMotionPaused
        ? `
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <polygon points="6 4 20 12 6 20 6 4"/>
          </svg>
          <span>Phát mô hình</span>
        `
        : `
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>
          </svg>
          <span>Tạm dừng</span>
        `;
    }
  }

  function renderSpotlight() {
    const list = getFilteredProjects();
    if (list.length === 0) return;

    let currentIdx = list.findIndex((p) => p.id === activeProjectId);
    if (currentIdx === -1) {
      currentIdx = 0;
      activeProjectId = list[0].id;
    }

    const project = list[currentIdx];
    const prevProject = list[(currentIdx - 1 + list.length) % list.length];
    const nextProject = list[(currentIdx + 1) % list.length];

    const color = project.categoryInfo?.color || '#E1674C';
    const inkColor = project.categoryInfo?.inkColor || '#ffffff';
    const catName = project.categoryInfo?.name || 'APEC 2027';
    const mode = projectModes.get(project.id) || 'spatial';
    const model = renderProjectModel(project.id, mode);
    const numStr = String(project.number).padStart(2, '0');
    const figCode = mode === 'spatial' ? `Hình ${numStr}a` : `Hình ${numStr}b`;

    const highlights = Array.isArray(project.highlights) ? project.highlights : [];
    const specs = Array.isArray(project.specs) ? project.specs : [];

    stageHostEl.innerHTML = `
      <article
        class="pq-spotlight"
        id="chapter-${escapeHtml(project.id)}"
        data-chapter-id="${escapeHtml(project.id)}"
        style="--cat-color: ${escapeHtml(color)}; --cat-ink: ${escapeHtml(inkColor)}"
      >
        <!-- Header Row -->
        <header class="pq-spotlight-head">
          <div class="pq-ch-heading-wrap">
            <div class="pq-ch-meta">
              <span class="pq-ch-index">${numStr} / ${String(projects.length).padStart(2, '0')}</span>
              <span class="pq-ch-sep" aria-hidden="true">·</span>
              <span class="pq-ch-cat">${escapeHtml(catName)}</span>
              <span class="pq-ch-sep" aria-hidden="true">·</span>
              <span class="pq-ch-loc">${escapeHtml(project.location || '')}</span>
            </div>
            <h2 class="pq-spotlight-title">${escapeHtml(project.name)}</h2>
          </div>

          <div class="pq-spotlight-actions">
            <div class="pq-step-group" role="group" aria-label="Chuyển công trình liền kề">
              <button
                type="button"
                class="pq-step-btn"
                data-step-id="${escapeHtml(prevProject.id)}"
                title="Công trình trước: ${escapeHtml(prevProject.shortName || prevProject.name)}"
                aria-label="Công trình trước"
              >← Trước</button>
              <button
                type="button"
                class="pq-step-btn"
                data-step-id="${escapeHtml(nextProject.id)}"
                title="Công trình tiếp theo: ${escapeHtml(nextProject.shortName || nextProject.name)}"
                aria-label="Công trình tiếp theo"
              >Tiếp theo →</button>
            </div>
            <button type="button" class="pq-ch-locate-btn" data-locate-id="${escapeHtml(project.id)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              <span>Định vị trên bản đồ ↑</span>
            </button>
          </div>
        </header>

        <!-- Primary Animated Model Stage (Spatial & Operational Kinetic Showcase) -->
        <section class="pq-model-box${isMotionPaused ? ' is-paused' : ''}" data-model-box="${escapeHtml(project.id)}" aria-label="Mô hình động minh họa công trình">
          <div class="pq-model-bar">
            <div class="pq-model-bar-info">
              <h3 class="pq-model-bar-title" data-role="model-title">${escapeHtml(model.title)}</h3>
              <p class="pq-model-bar-sub" data-role="model-sub">${escapeHtml(model.subtitle)}</p>
            </div>

            <div class="pq-model-controls">
              <div class="pq-seg" role="tablist" aria-label="Chế độ mô hình động cho ${escapeHtml(project.shortName || project.name)}">
                <button
                  type="button"
                  class="pq-seg-btn${mode === 'spatial' ? ' is-active' : ''}"
                  role="tab"
                  aria-selected="${mode === 'spatial'}"
                  data-model-toggle="${escapeHtml(project.id)}"
                  data-mode="spatial"
                >Mô hình không gian</button>
                <button
                  type="button"
                  class="pq-seg-btn${mode === 'operational' ? ' is-active' : ''}"
                  role="tab"
                  aria-selected="${mode === 'operational'}"
                  data-model-toggle="${escapeHtml(project.id)}"
                  data-mode="operational"
                >Mô hình hoạt động</button>
              </div>
              <button
                type="button"
                class="pq-play-btn"
                data-action="toggle-motion"
                aria-pressed="${isMotionPaused}"
                title="Tạm dừng hoặc phát chuyển động mô hình"
              ></button>
            </div>
          </div>

          <div class="pq-model-canvas" data-role="model-canvas"></div>

          <p class="pq-fig-caption" data-role="model-caption">
            <strong>${figCode}</strong> — ${escapeHtml(model.caption)}
          </p>
        </section>

        <!-- 3-Column Bold Quantitative Proof Strip -->
        <div class="pq-ch-metrics">
          ${highlights
            .map(
              (h) => `
                <div class="pq-ch-metric">
                  <span class="pq-ch-metric-label">${escapeHtml(h.label)}</span>
                  <span class="pq-ch-metric-value">${escapeHtml(h.value)}</span>
                </div>
              `
            )
            .join('')}
        </div>

        <!-- Two-Column Asymmetric Narrative & Archival Specs -->
        <div class="pq-ch-grid">
          <div class="pq-ch-narrative">
            <div class="pq-ch-block">
              <h3 class="pq-ch-subhead">Tổng quan công trình</h3>
              <p class="pq-ch-prose">${escapeHtml(project.overview || '')}</p>
            </div>
            <div class="pq-ch-block">
              <h3 class="pq-ch-subhead">Vai trò đối với APEC 2027</h3>
              <p class="pq-ch-prose">${escapeHtml(project.role || '')}</p>
            </div>
          </div>

          <div class="pq-ch-specs-col">
            <h3 class="pq-ch-subhead">Thông số kỹ thuật &amp; đầu tư</h3>
            <dl class="pq-ch-specs">
              ${specs
                .map(
                  (spec) => `
                    <div class="pq-ch-spec-row">
                      <dt>${escapeHtml(spec.label)}</dt>
                      <dd>${escapeHtml(spec.value)}</dd>
                    </div>
                  `
                )
                .join('')}
            </dl>
          </div>
        </div>

        <!-- Bottom Prev / Next Monograph Pagination -->
        ${
          list.length > 1
            ? `
              <nav class="pq-spotlight-pager" aria-label="Chuyển đổi giữa các công trình">
                <button type="button" class="pq-pager-card pq-pager-card--prev" data-step-id="${escapeHtml(prevProject.id)}">
                  <span class="pq-pager-dir">← Công trình trước</span>
                  <span class="pq-pager-name">
                    <span class="pq-pager-num">${String(prevProject.number).padStart(2, '0')}</span>
                    <span>${escapeHtml(prevProject.shortName || prevProject.name)}</span>
                  </span>
                </button>
                <button type="button" class="pq-pager-card pq-pager-card--next" data-step-id="${escapeHtml(nextProject.id)}">
                  <span class="pq-pager-dir">Công trình tiếp theo →</span>
                  <span class="pq-pager-name">
                    <span>${escapeHtml(nextProject.shortName || nextProject.name)}</span>
                    <span class="pq-pager-num">${String(nextProject.number).padStart(2, '0')}</span>
                  </span>
                </button>
              </nav>
            `
            : ''
        }
      </article>
    `;

    const canvasEl = stageHostEl.querySelector('[data-role="model-canvas"]');
    mountModelContent(canvasEl, model);
    syncMotionState();
  }

  function updateModelMode(projectId, nextMode) {
    projectModes.set(projectId, nextMode);
    const box = stageHostEl.querySelector(`[data-model-box="${CSS.escape(projectId)}"]`);
    const project = projects.find((p) => p.id === projectId);
    if (!box || !project) return;

    const model = renderProjectModel(projectId, nextMode);
    const numStr = String(project.number).padStart(2, '0');
    const figCode = nextMode === 'spatial' ? `Hình ${numStr}a` : `Hình ${numStr}b`;

    const titleEl = box.querySelector('[data-role="model-title"]');
    const subEl = box.querySelector('[data-role="model-sub"]');
    const canvasEl = box.querySelector('[data-role="model-canvas"]');
    const captionEl = box.querySelector('[data-role="model-caption"]');

    if (titleEl) titleEl.textContent = model.title;
    if (subEl) subEl.textContent = model.subtitle;
    mountModelContent(canvasEl, model);
    if (captionEl) captionEl.innerHTML = `<strong>${figCode}</strong> — ${escapeHtml(model.caption)}`;

    box.querySelectorAll('[data-model-toggle]').forEach((btn) => {
      const match = btn.getAttribute('data-mode') === nextMode;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });

    syncMotionState();
  }

  function showProject(projectId, { scroll = false, smooth = true } = {}) {
    if (!projectId) return;
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    // If a category filter currently excludes this project, switch back to All so it is visible
    if (activeCategory !== 'all' && project.category !== activeCategory) {
      activeCategory = 'all';
      renderCategoryBar();
    }

    const changed = activeProjectId !== projectId;
    activeProjectId = projectId;
    renderProjectStrip();
    if (changed || !stageHostEl.firstElementChild) {
      renderSpotlight();
    }

    if (scroll) {
      section.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    }
  }

  // Event bindings
  catsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    activeCategory = btn.getAttribute('data-cat') || 'all';
    const filtered = getFilteredProjects();
    const stillVisible = filtered.some((p) => p.id === activeProjectId);
    if (!stillVisible && filtered.length > 0) {
      activeProjectId = filtered[0].id;
      onSelectFromDossier?.(activeProjectId);
    }
    renderCategoryBar();
    renderProjectStrip();
    renderSpotlight();
  });

  stripEl.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-proj-tab]');
    if (!tab) return;
    const id = tab.getAttribute('data-proj-tab');
    if (!id) return;
    showProject(id, { scroll: false });
    onSelectFromDossier?.(id);
  });

  stageHostEl.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-model-toggle]');
    if (toggleBtn) {
      const projectId = toggleBtn.getAttribute('data-model-toggle');
      const mode = toggleBtn.getAttribute('data-mode');
      if (projectId && mode) {
        updateModelMode(projectId, mode);
      }
      return;
    }

    const motionBtn = e.target.closest('[data-action="toggle-motion"]');
    if (motionBtn) {
      isMotionPaused = !isMotionPaused;
      syncMotionState();
      return;
    }

    const stepBtn = e.target.closest('[data-step-id]');
    if (stepBtn) {
      const targetId = stepBtn.getAttribute('data-step-id');
      if (targetId) {
        showProject(targetId, { scroll: false });
        onSelectFromDossier?.(targetId);
        // Smoothly bring the spotlight header into clean view if scrolled down at bottom pager
        const rect = section.getBoundingClientRect();
        if (rect.top < -40) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      return;
    }

    const locateBtn = e.target.closest('[data-locate-id]');
    if (locateBtn) {
      const projectId = locateBtn.getAttribute('data-locate-id');
      if (projectId) {
        onLocateOnMap?.(projectId);
      }
    }
  });

  section.addEventListener('click', (e) => {
    const topBtn = e.target.closest('[data-action="back-to-map"]');
    if (topBtn) {
      onScrollToMap?.();
    }
  });

  // Initial render (shows Project #1 immediately below the map)
  renderCategoryBar();
  renderProjectStrip();
  renderSpotlight();

  return {
    showProject,
    setCategory(catId) {
      activeCategory = catId || 'all';
      const filtered = getFilteredProjects();
      if (filtered.length > 0 && !filtered.some((p) => p.id === activeProjectId)) {
        activeProjectId = filtered[0].id;
      }
      renderCategoryBar();
      renderProjectStrip();
      renderSpotlight();
    },
    getActiveProjectId: () => activeProjectId,
  };
}
