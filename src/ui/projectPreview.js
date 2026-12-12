/**
 * Compact Map Focus Card (appears on map when a pin is selected) +
 * subtle "Explore 11 projects below" bridge cue when browsing the full island.
 * Full details & spatial/operational models live prominently below the map (#pqDossier).
 */
import { escapeHtml } from '../utils/editorialHelpers.js';

export function createProjectPreview({
  container,
  onClose,
  onPrev,
  onNext,
  onOverview,
  onViewDossier,
}) {
  // Subtle bottom-center scroll cue to the dossier below the map
  const scrollCue = document.createElement('button');
  scrollCue.type = 'button';
  scrollCue.className = 'pq-scroll-cue';
  scrollCue.innerHTML = `
    <span>Mô hình động &amp; chi tiết từng công trình</span>
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  `;
  container.appendChild(scrollCue);

  scrollCue.addEventListener('click', () => {
    onViewDossier?.(null);
  });

  // Compact Floating Map Focus Card
  const card = document.createElement('aside');
  card.className = 'pq-focus-card';
  card.setAttribute('aria-label', 'Thông tin nhanh công trình đang chọn');
  card.setAttribute('aria-hidden', 'true');
  card.innerHTML = `
    <div class="pq-fc-head">
      <div class="pq-detail-kicker" data-role="kicker"></div>
      <div class="pq-detail-head-actions">
        <button type="button" class="pq-icon-btn" data-action="prev" title="Công trình trước (←)" aria-label="Công trình trước">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <button type="button" class="pq-icon-btn" data-action="next" title="Công trình tiếp theo (→)" aria-label="Công trình tiếp theo">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
        <button type="button" class="pq-icon-btn" data-action="close" title="Đóng (Esc)" aria-label="Đóng thẻ thông tin">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
    <div class="pq-fc-body" data-role="body"></div>
    <div class="pq-fc-foot">
      <button type="button" class="pq-foot-btn" data-action="overview">Toàn đảo</button>
      <button type="button" class="pq-foot-btn pq-foot-btn--primary" data-action="view-dossier">
        <span>Xem mô hình &amp; chi tiết ↓</span>
      </button>
    </div>
  `;
  container.appendChild(card);

  const kickerEl = card.querySelector('[data-role="kicker"]');
  const bodyEl = card.querySelector('[data-role="body"]');
  let isOpen = false;
  let currentProject = null;

  card.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    if (action === 'close') onClose?.();
    else if (action === 'prev') onPrev?.();
    else if (action === 'next') onNext?.();
    else if (action === 'overview') onOverview?.();
    else if (action === 'view-dossier') onViewDossier?.(currentProject);
  });

  function open(project, totalCount = 11) {
    if (!project) {
      close();
      return;
    }
    currentProject = project;

    const color = project.categoryInfo?.color || '#E1674C';
    const inkColor = project.categoryInfo?.inkColor || '#ffffff';
    const catName = project.categoryInfo?.name || 'Công trình APEC 2027';

    kickerEl.innerHTML = `
      <span class="pq-detail-num" style="background:${escapeHtml(color)};color:${escapeHtml(inkColor)}">${project.number}</span>
      <span>${escapeHtml(catName)} · ${project.number}/${totalCount}</span>
    `;

    const highlights = Array.isArray(project.highlights) ? project.highlights.slice(0, 3) : [];
    const firstSentence = (project.overview || '').split(/(?<=[.!?])\s+/)[0] || '';

    bodyEl.innerHTML = `
      <h2 class="pq-fc-title">${escapeHtml(project.name)}</h2>
      <p class="pq-fc-loc">${escapeHtml(project.location || '')}</p>
      <div class="pq-fc-metrics">
        ${highlights
          .map(
            (h) => `
              <div class="pq-metric-cell">
                <span class="pq-metric-label">${escapeHtml(h.label)}</span>
                <span class="pq-metric-value">${escapeHtml(h.value)}</span>
              </div>
            `
          )
          .join('')}
      </div>
      ${firstSentence ? `<p class="pq-fc-excerpt">${escapeHtml(firstSentence)}</p>` : ''}
    `;

    card.classList.add('is-open');
    card.setAttribute('aria-hidden', 'false');
    scrollCue.classList.add('is-hidden');
    isOpen = true;
  }

  function close() {
    currentProject = null;
    card.classList.remove('is-open');
    card.setAttribute('aria-hidden', 'true');
    scrollCue.classList.remove('is-hidden');
    isOpen = false;
  }

  return {
    open,
    close,
    isOpen: () => isOpen,
  };
}
