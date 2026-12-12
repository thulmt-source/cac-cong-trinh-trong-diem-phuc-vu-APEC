/**
 * Bottom-right compact map controls:
 * - Guided tour toggle (cycles smoothly across all 11 projects)
 * - Zoom in (+), Zoom out (−), and Toàn đảo (overview reset)
 */

export function createBottomControlBar({
  container,
  onZoomIn,
  onZoomOut,
  onOverview,
  onToggleTour,
}) {
  const bar = document.createElement('div');
  bar.className = 'pq-map-controls';
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', 'Điều khiển bản đồ');
  bar.innerHTML = `
    <div class="pq-ctrl-group">
      <button type="button" class="pq-ctrl-btn" data-action="tour" aria-pressed="false" title="Tự động đi qua lần lượt 11 công trình">
        <svg data-icon="play" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <polygon points="6 4 20 12 6 20 6 4"/>
        </svg>
        <svg data-icon="pause" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" hidden>
          <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
        </svg>
        <span data-role="tour-label">Tour 11 công trình</span>
      </button>
    </div>
    <div class="pq-ctrl-group">
      <button type="button" class="pq-ctrl-btn" data-action="zoom-in" title="Phóng to (+)" aria-label="Phóng to">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>
      <button type="button" class="pq-ctrl-btn" data-action="zoom-out" title="Thu nhỏ (−)" aria-label="Thu nhỏ">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>
      <button type="button" class="pq-ctrl-btn" data-action="overview" title="Xem toàn đảo Phú Quốc">
        <span>Toàn đảo</span>
      </button>
    </div>
  `;
  container.appendChild(bar);

  const tourBtn = bar.querySelector('[data-action="tour"]');
  const playIcon = tourBtn.querySelector('[data-icon="play"]');
  const pauseIcon = tourBtn.querySelector('[data-icon="pause"]');
  const tourLabel = tourBtn.querySelector('[data-role="tour-label"]');

  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    if (action === 'zoom-in') onZoomIn?.();
    else if (action === 'zoom-out') onZoomOut?.();
    else if (action === 'overview') onOverview?.();
    else if (action === 'tour') onToggleTour?.();
  });

  function setTourRunning(running) {
    tourBtn.classList.toggle('is-active', running);
    tourBtn.setAttribute('aria-pressed', running ? 'true' : 'false');
    playIcon.hidden = running;
    pauseIcon.hidden = !running;
    tourLabel.textContent = running ? 'Dừng tour' : 'Tour 11 công trình';
  }

  return { setTourRunning };
}
