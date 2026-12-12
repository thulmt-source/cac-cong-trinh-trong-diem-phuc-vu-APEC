/**
 * Left floating interactive sidebar + mobile top bar:
 * - Title & live count of visible projects
 * - Vietnamese accent-insensitive search box
 * - Category filter buttons (All + 5 project groups)
 * - Scrollable numbered list of all 11 projects synced with map pins
 */
import { escapeHtml, normalizeVietnamese } from '../utils/editorialHelpers.js';

export function createLeftFilterRail({
  container,
  meta,
  categories,
  projects,
  onSelectProject,
  onHoverProject,
  onFilterChange,
  onToggleCollapse,
}) {
  let selectedId = null;
  let activeCategory = 'all';
  let searchQuery = '';
  let collapsedDesktop = false;
  let mobileOpen = false;

  // Desktop collapsed reopen trigger
  const openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'pq-sidebar-open-btn';
  openBtn.setAttribute('aria-label', 'Mở danh sách Các công trình trọng điểm phục vụ APEC');
  openBtn.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
    <span>Các công trình trọng điểm phục vụ APEC</span>
  `;
  container.appendChild(openBtn);

  // Mobile compact top bar
  const mobileBar = document.createElement('div');
  mobileBar.className = 'pq-mobile-bar';
  mobileBar.innerHTML = `
    <div class="pq-mobile-bar-title">Các công trình trọng điểm phục vụ APEC</div>
    <button type="button" class="pq-mobile-bar-btn" data-action="toggle-mobile-list">Danh sách</button>
  `;
  container.appendChild(mobileBar);

  // Main floating sidebar
  const sidebar = document.createElement('aside');
  sidebar.className = 'pq-sidebar';
  sidebar.setAttribute('aria-label', 'Các công trình trọng điểm phục vụ APEC');
  sidebar.innerHTML = `
    <div class="pq-sb-head">
      <div>
        <div class="pq-sb-kicker">Bản đồ tương tác · Phú Quốc</div>
        <h1 class="pq-sb-title">Các công trình trọng điểm phục vụ APEC</h1>
        <p class="pq-sb-sub" data-role="count-sub">Hiển thị ${projects.length}/${projects.length} công trình · Chọn ghim để xem chi tiết</p>
      </div>
      <button type="button" class="pq-icon-btn" data-action="collapse" title="Thu gọn danh sách" aria-label="Thu gọn danh sách">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
    </div>

    <div class="pq-sb-search">
      <svg class="pq-sb-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input
        type="search"
        class="pq-sb-search-input"
        placeholder="Tìm sân bay, LRT, hồ nước, Rixos..."
        aria-label="Tìm kiếm công trình"
        autocomplete="off"
      />
      <button type="button" class="pq-sb-search-clear" data-action="clear-search" aria-label="Xóa từ khóa" hidden>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>

    <div class="pq-sb-filters" role="group" aria-label="Lọc theo nhóm công trình"></div>
    <div class="pq-sb-list" role="list"></div>
  `;
  container.appendChild(sidebar);

  const countSubEl = sidebar.querySelector('[data-role="count-sub"]');
  const searchInput = sidebar.querySelector('.pq-sb-search-input');
  const clearSearchBtn = sidebar.querySelector('[data-action="clear-search"]');
  const filtersEl = sidebar.querySelector('.pq-sb-filters');
  const listEl = sidebar.querySelector('.pq-sb-list');
  const mobileToggleBtn = mobileBar.querySelector('[data-action="toggle-mobile-list"]');
  const collapseBtn = sidebar.querySelector('[data-action="collapse"]');

  // Precompute normalized search text per project
  const searchIndex = new Map(
    projects.map((p) => {
      const specsText = Array.isArray(p.specs)
        ? p.specs.map((s) => `${s.label} ${s.value}`).join(' ')
        : '';
      const haystack = normalizeVietnamese(
        `${p.number} ${p.name} ${p.shortName} ${p.location} ${p.categoryInfo?.name || ''} ${p.overview || ''} ${specsText}`
      );
      return [p.id, haystack];
    })
  );

  // Category counts
  const categoryCounts = new Map();
  for (const p of projects) {
    categoryCounts.set(p.category, (categoryCounts.get(p.category) || 0) + 1);
  }

  function getFilteredProjects() {
    const q = normalizeVietnamese(searchQuery);
    return projects.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (q && !(searchIndex.get(p.id) || '').includes(q)) return false;
      return true;
    });
  }

  function renderFilters() {
    const allActive = activeCategory === 'all';
    const items = [
      `
      <button type="button" class="pq-filter-btn${allActive ? ' is-active' : ''}" data-cat="all" aria-pressed="${allActive}">
        <span>Tất cả</span>
        <span class="pq-filter-count">${projects.length}</span>
      </button>
      `,
      ...categories.map((cat) => {
        const isActive = activeCategory === cat.id;
        const count = categoryCounts.get(cat.id) || 0;
        return `
          <button type="button" class="pq-filter-btn${isActive ? ' is-active' : ''}" data-cat="${escapeHtml(cat.id)}" aria-pressed="${isActive}">
            <span class="pq-filter-swatch" style="background:${escapeHtml(cat.color)}"></span>
            <span>${escapeHtml(cat.name)}</span>
            <span class="pq-filter-count">${count}</span>
          </button>
        `;
      }),
    ];
    filtersEl.innerHTML = items.join('');
  }

  function renderList(filtered) {
    countSubEl.textContent =
      filtered.length === projects.length
        ? `Hiển thị đủ ${projects.length} công trình · Chọn ghim trên bản đồ`
        : `Đang lọc ${filtered.length}/${projects.length} công trình`;

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="pq-sb-empty">Không tìm thấy công trình phù hợp với bộ lọc hiện tại.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((p) => {
        const isSel = p.id === selectedId;
        const color = p.categoryInfo?.color || '#E1674C';
        const inkColor = p.categoryInfo?.inkColor || '#ffffff';
        const subText = p.keyMetric
          ? `${p.keyMetric.value} · ${p.keyMetric.label}`
          : p.categoryInfo?.name || '';
        return `
          <button
            type="button"
            class="pq-proj-item${isSel ? ' is-selected' : ''}"
            data-project-id="${escapeHtml(p.id)}"
            role="listitem"
            aria-current="${isSel ? 'true' : 'false'}"
          >
            <span class="pq-proj-badge" style="background:${escapeHtml(color)};color:${escapeHtml(inkColor)}">${p.number}</span>
            <span class="pq-proj-info">
              <span class="pq-proj-name">${escapeHtml(p.shortName || p.name)}</span>
              <span class="pq-proj-sub">${escapeHtml(subText)}</span>
            </span>
          </button>
        `;
      })
      .join('');
  }

  function syncFiltered() {
    const filtered = getFilteredProjects();
    renderFilters();
    renderList(filtered);
    onFilterChange?.(new Set(filtered.map((p) => p.id)), filtered);
  }

  function isMobileViewport() {
    return window.matchMedia('(max-width: 860px)').matches;
  }

  function setDesktopCollapsed(next) {
    collapsedDesktop = Boolean(next);
    sidebar.classList.toggle('is-collapsed', collapsedDesktop);
    openBtn.classList.toggle('is-visible', collapsedDesktop);
    onToggleCollapse?.(collapsedDesktop);
  }

  function setMobileOpen(next) {
    mobileOpen = Boolean(next);
    sidebar.classList.toggle('is-mobile-open', mobileOpen);
    mobileToggleBtn.textContent = mobileOpen ? 'Đóng' : 'Danh sách';
  }

  // Events
  filtersEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.pq-filter-btn[data-cat]');
    if (!btn) return;
    activeCategory = btn.getAttribute('data-cat') || 'all';
    syncFiltered();
  });

  listEl.addEventListener('click', (e) => {
    const item = e.target.closest('.pq-proj-item[data-project-id]');
    if (!item) return;
    const id = item.getAttribute('data-project-id');
    const proj = projects.find((p) => p.id === id);
    if (!proj) return;
    if (isMobileViewport()) {
      setMobileOpen(false);
    }
    onSelectProject?.(proj);
  });

  listEl.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const item = e.target.closest('.pq-proj-item[data-project-id]');
    onHoverProject?.(item ? item.getAttribute('data-project-id') : null);
  });

  listEl.addEventListener('pointerleave', () => {
    onHoverProject?.(null);
  });

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    clearSearchBtn.hidden = searchQuery.length === 0;
    syncFiltered();
  });

  clearSearchBtn.addEventListener('click', () => {
    searchQuery = '';
    searchInput.value = '';
    clearSearchBtn.hidden = true;
    searchInput.focus();
    syncFiltered();
  });

  collapseBtn.addEventListener('click', () => {
    if (isMobileViewport()) {
      setMobileOpen(false);
    } else {
      setDesktopCollapsed(true);
    }
  });

  openBtn.addEventListener('click', () => {
    setDesktopCollapsed(false);
  });

  mobileToggleBtn.addEventListener('click', () => {
    setMobileOpen(!mobileOpen);
  });

  // Initial render
  renderFilters();
  renderList(projects);

  return {
    setSelected(id) {
      selectedId = id;
      const items = listEl.querySelectorAll('.pq-proj-item');
      items.forEach((btn) => {
        const match = btn.getAttribute('data-project-id') === id;
        btn.classList.toggle('is-selected', match);
        btn.setAttribute('aria-current', match ? 'true' : 'false');
        if (match) {
          btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      });
    },
    isCollapsed: () => collapsedDesktop,
    closeMobile: () => setMobileOpen(false),
    getFilteredProjects,
  };
}
