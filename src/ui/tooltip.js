/**
 * Lightweight hover tooltip for map pins and vector footprints on desktop.
 */
import { escapeHtml } from '../utils/editorialHelpers.js';

export function createMapTooltip(container) {
  const el = document.createElement('div');
  el.className = 'pq-tooltip';
  el.setAttribute('role', 'tooltip');
  el.setAttribute('aria-hidden', 'true');
  container.appendChild(el);

  let activeProjectId = null;

  function positionAt(clientX, clientY) {
    const rect = container.getBoundingClientRect();
    const tipRect = el.getBoundingClientRect();
    const pad = 14;
    const offset = 16;

    let left = clientX - rect.left + offset;
    let top = clientY - rect.top - tipRect.height - 10;

    if (left + tipRect.width > rect.width - pad) {
      left = clientX - rect.left - tipRect.width - offset;
    }
    if (left < pad) left = pad;

    if (top < pad) {
      top = clientY - rect.top + offset;
    }
    if (top + tipRect.height > rect.height - pad) {
      top = Math.max(pad, rect.height - tipRect.height - pad);
    }

    el.style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
  }

  function show(project, event) {
    if (!project || !event) return;
    if (activeProjectId !== project.id) {
      activeProjectId = project.id;
      const color = project.categoryInfo?.color || '#E1674C';
      const catName = project.categoryInfo?.name || 'APEC 2027';
      const metric = project.keyMetric
        ? `${project.keyMetric.value} · ${project.keyMetric.label}`
        : project.location || '';

      el.innerHTML = `
        <div class="pq-tooltip-kicker">
          <span class="pq-tooltip-dot" style="background:${escapeHtml(color)}"></span>
          <span>#${project.number} · ${escapeHtml(catName)}</span>
        </div>
        <div class="pq-tooltip-title">${escapeHtml(project.name)}</div>
        ${metric ? `<div class="pq-tooltip-metric">${escapeHtml(metric)}</div>` : ''}
      `;
    }

    el.classList.add('is-visible');
    el.setAttribute('aria-hidden', 'false');
    positionAt(event.clientX, event.clientY);
  }

  function hide() {
    activeProjectId = null;
    el.classList.remove('is-visible');
    el.setAttribute('aria-hidden', 'true');
  }

  return { show, hide };
}
