/**
 * Shared editorial utilities:
 * - Safe HTML escaping & strict URL validation (blocks javascript: / data: XSS)
 * - Vietnamese accent-insensitive search normalization
 * - Animated numeric counters (replayable, Vietnamese decimal/thousand format)
 * - Verified progress percentage parser (never invents percentages)
 */

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Allow relative local assets (./ or /) or http(s) URLs only
  if (/^(\.\/|\/(?!\/))/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

export function parseVideoEmbed(rawUrl) {
  const safe = sanitizeUrl(rawUrl);
  if (!safe) return null;
  try {
    const u = new URL(safe, window.location.origin);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();

    // YouTube watch / share / shorts / embed
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = u.searchParams.get('v');
      if (v && /^[\w-]{6,20}$/.test(v)) {
        return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${v}`, original: safe };
      }
      const m = u.pathname.match(/^\/(embed|shorts)\/([\w-]{6,20})/);
      if (m) {
        return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${m[2]}`, original: safe };
      }
    }
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (id && /^[\w-]{6,20}$/.test(id)) {
        return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}`, original: safe };
      }
    }
    // Vimeo
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const m = u.pathname.match(/\/(\d{5,15})/);
      if (m) {
        return { kind: 'iframe', src: `https://player.vimeo.com/video/${m[1]}`, original: safe };
      }
    }
    // Direct video file
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(u.pathname)) {
      return { kind: 'video', src: safe, original: safe };
    }
    return { kind: 'link', src: safe, original: safe };
  } catch {
    return null;
  }
}

export function normalizeVietnamese(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatNumberVi(val, decimals = 0) {
  const parts = Number(val).toFixed(decimals).split('.');
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decimals ? `${intPart},${parts[1]}` : intPart;
}

/**
 * Extracts the first verified numeric token from a factual metric string
 * (e.g., "Khoảng 21.860 tỷ đồng", "84,45%", "19,26 km") without altering text.
 */
export function parseFirstMetricNumber(text) {
  if (!text || typeof text !== 'string') return null;
  // Avoid animating date formats like 31/3/2027 or 2025–2027
  if (/^\s*\d{1,2}\/\d{1,2}\/\d{4}/.test(text)) return null;
  const match = text.match(/^(.*?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(.*)$/);
  if (!match) return null;
  const prefix = match[1];
  const intRaw = match[2];
  const decRaw = match[3] || '';
  const suffix = match[4];
  // Do not animate if immediately followed by / (date) or -number range on a year
  if (/^\s*\//.test(suffix)) return null;
  const numericVal = parseFloat(intRaw.replace(/\./g, '') + (decRaw ? `.${decRaw}` : ''));
  if (!Number.isFinite(numericVal) || numericVal <= 0) return null;
  return {
    prefix,
    target: numericVal,
    decimals: decRaw.length,
    suffix,
    original: text,
  };
}

/**
 * Runs a smooth ease-out counter animation on an element containing a numeric string.
 * Replays cleanly on every invocation and respects prefers-reduced-motion.
 */
export function animateElementCounter(el, rawText = null, durationMs = 780) {
  if (!el) return;
  const original = rawText !== null ? String(rawText) : el.getAttribute('data-counter-raw') || el.textContent || '';
  el.setAttribute('data-counter-raw', original);

  if (el._pqCounterRaf) {
    cancelAnimationFrame(el._pqCounterRaf);
    el._pqCounterRaf = 0;
  }

  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const parsed = parseFirstMetricNumber(original);
  if (reduced || !parsed) {
    el.textContent = original;
    return;
  }

  let startTs = null;
  function tick(ts) {
    if (startTs === null) startTs = ts;
    const t = Math.min(1, (ts - startTs) / durationMs);
    const eased = 1 - Math.pow(1 - t, 3.5);
    const val = parsed.target * eased;
    el.textContent = `${parsed.prefix}${formatNumberVi(val, parsed.decimals)}${parsed.suffix}`;
    if (t < 1) {
      el._pqCounterRaf = requestAnimationFrame(tick);
    } else {
      el.textContent = parsed.original;
      el._pqCounterRaf = 0;
    }
  }
  el._pqCounterRaf = requestAnimationFrame(tick);
}

/**
 * Extracts verified completion percentage (0..100) only if an explicit % appears in progress text.
 */
export function extractProgressPercent(progressText) {
  if (!progressText || typeof progressText !== 'string') return null;
  const m = progressText.match(/(\d{1,3}(?:[.,]\d+)?)\s*%/);
  if (!m) return null;
  const num = parseFloat(m[1].replace(',', '.'));
  if (!Number.isFinite(num) || num < 0 || num > 100) return null;
  return num;
}

export function formatTimeline(start, end) {
  if (!start && !end) return null;
  if (start && end) return `${start} – ${end}`;
  return end || start;
}

/**
 * Builds a concise editorial metric summary array strictly from verified fields.
 */
export function extractProjectHighlights(project, maxCount = 3) {
  const list = [];
  if (project.investment) {
    list.push({ key: 'investment', label: 'Tổng mức đầu tư', value: project.investment });
  }
  if (project.progress) {
    list.push({ key: 'progress', label: 'Tiến độ ghi nhận', value: project.progress });
  }
  if (project.area && list.length < maxCount) {
    list.push({ key: 'area', label: 'Quy mô / Diện tích', value: project.area });
  }
  if (project.expectedCompletion && list.length < maxCount) {
    list.push({ key: 'completion', label: 'Dự kiến hoàn thành', value: project.expectedCompletion });
  }
  return list.slice(0, maxCount);
}
