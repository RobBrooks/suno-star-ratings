'use strict';

/**
 * SUNO STAR RATINGS CONTENT SCRIPT (Create + Library)
 *
 * - Finds any little "v5" / "v6" style version badges by their TEXT, not class
 * - Inserts a 1–5 star rating widget next to them
 * - Uses the artwork image UUID as a unique song/clip ID
 * - Saves ratings in chrome.storage.sync as "suno_ratings_v3"
 */

const CONTAINER_SELECTOR = 'div.flex.items-center.gap-2';
const RATING_CLASS = 'suno-rating-stars';

/** Debounce helper */
function debounce(fn, delay) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/** Inject CSS for stars */
function injectStyles() {
  if (document.getElementById('suno-star-ratings-style')) return;

  const style = document.createElement('style');
  style.id = 'suno-star-ratings-style';
  style.textContent = `
    .${RATING_CLASS} {
      display: inline-flex;
      gap: 2px;
      align-items: center;
      font-size: 14px;
      cursor: pointer;
      user-select: none;
      margin-left: 6px;
    }
    .${RATING_CLASS} .star {
      font-size: 16px;
      line-height: 1;
      opacity: 0.35;
      transition: opacity 0.15s ease, transform 0.1s ease;
    }
    .${RATING_CLASS} .star.filled {
      opacity: 1;
    }
    .${RATING_CLASS} .star.hovered {
      transform: scale(1.15);
    }
  `;
  document.head.appendChild(style);
}

/** Find the “clip row” for a badge */
function getClipRowFromBadge(badgeEl) {
  if (!badgeEl) return null;
  return (
    badgeEl.closest('[data-testid="clip-row"]') ||
    badgeEl.closest('.clip-row') ||
    badgeEl.closest('div[role="row"]') ||
    badgeEl.closest('div')
  );
}

/**
 * Try to get a stable track ID from a row:
 *  1) artwork UUID in image URL
 *  2) audio src
 *  3) song/audio link href
 *  4) fallback: text + row index
 */
function getTrackIdForRow(row, indexFallback) {
  if (!row) return `suno-fallback-${indexFallback}`;

  // 1. Artwork <img src="...image_large_UUID.jpeg">
  const img = row.querySelector('img[src*="image_large_"], img[src*="image_"]');
  if (img && img.src) {
    const m = img.src.match(/image_(?:large_)?([a-f0-9\-]{36})/i);
    if (m && m[1]) return `suno-${m[1]}`;
  }

  // 2. Audio src
  const audio = row.querySelector('audio[src]');
  if (audio && audio.src) return `suno-${audio.src}`;

  // 3. Links with /song/… etc
  const link = row.querySelector(
    'a[href*="/song/"], a[href*="/audio/"], a[href*="/track/"], a[href*="/play/"]'
  );
  if (link && link.href) {
    const m = link.href.match(/(?:song|audio|track|play)\/([^/?#]+)/i);
    if (m && m[1]) return `suno-${m[1]}`;
  }

  // 4. Fallback
  const text = (row.innerText || '').trim();
  const firstLine = text.split('\n')[0] || 'untitled';
  const hashBase = `${firstLine}|row-${indexFallback}`;
  const hash = btoa(unescape(encodeURIComponent(hashBase))).replace(/=+$/, '');
  return `suno-${hash}`;
}

function getIdFromContainer(container, badgeEl) {
  const row = getClipRowFromBadge(badgeEl || container);
  const allRows = Array.from(
    document.querySelectorAll('[data-testid="clip-row"], .clip-row, div[role="row"]')
  );
  const index = row ? allRows.indexOf(row) : -1;
  const idx = index === -1 ? 0 : index;
  return getTrackIdForRow(row, idx);
}

/** Storage helpers (v3 = per-song IDs) */
function loadAllRatings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['suno_ratings_v3'], (result) => {
      resolve(result.suno_ratings_v3 || {});
    });
  });
}

function saveRating(id, rating) {
  loadAllRatings().then((all) => {
    all[id] = rating;
    chrome.storage.sync.set({ suno_ratings_v3: all });
  });
}

/** Build a 5-star widget */
function createStarWidget(id, initialRating) {
  const container = document.createElement('div');
  container.className = RATING_CLASS;
  container.setAttribute('data-rating-id', id);

  let currentRating = initialRating || 0;
  const stars = [];

  const render = (hoverIndex = null) => {
    stars.forEach((starEl, i) => {
      const starNumber = i + 1;
      const filled = hoverIndex !== null
        ? starNumber <= hoverIndex
        : starNumber <= currentRating;

      starEl.textContent = filled ? '★' : '☆';
      starEl.classList.toggle('filled', filled);
      starEl.classList.toggle('hovered', hoverIndex !== null && starNumber === hoverIndex);
    });
  };

  for (let i = 1; i <= 5; i++) {
    const star = document.createElement('span');
    star.className = 'star';
    star.textContent = '☆';

    star.addEventListener('mouseenter', () => render(i));
    star.addEventListener('mouseleave', () => render(null));

    star.addEventListener('click', (e) => {
      e.stopPropagation();
      currentRating = i;
      render(null);
      saveRating(id, currentRating);
    });

    stars.push(star);
    container.appendChild(star);
  }

  render(null);
  return container;
}

/** Find the flex container around the badge */
function findContainerForBadge(badgeEl) {
  const specific = badgeEl.closest(CONTAINER_SELECTOR);
  return specific || badgeEl.parentElement || badgeEl;
}

/** Find ALL version badges on the page by text (v1, v2, v5, etc.) */
function findVersionBadges() {
  const spans = Array.from(document.querySelectorAll('span'));
  return spans.filter((span) => {
    const text = (span.textContent || '').trim();
    return /^v\d+$/.test(text);
  });
}

/** Attach rating widgets next to each version badge */
async function attachRatingsToBadges() {
  injectStyles();

  const badges = findVersionBadges();
  if (!badges.length) return;

  const allRatings = await loadAllRatings();

  badges.forEach((badgeEl) => {
    if (!badgeEl || !badgeEl.parentElement) return;

    // Don’t duplicate if already added
    if (badgeEl.parentElement.querySelector(`.${RATING_CLASS}`)) return;

    const container = findContainerForBadge(badgeEl);
    const id = getIdFromContainer(container, badgeEl);
    const rating = allRatings[id] || 0;

    const widget = createStarWidget(id, rating);

    if (badgeEl.nextSibling) {
      badgeEl.parentElement.insertBefore(widget, badgeEl.nextSibling);
    } else {
      badgeEl.parentElement.appendChild(widget);
    }
  });
}

/** Init + MutationObserver */
function initSunoStarRatings() {
  attachRatingsToBadges();

  const observer = new MutationObserver(
    debounce(() => {
      attachRatingsToBadges();
    }, 300)
  );

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSunoStarRatings);
} else {
  initSunoStarRatings();
}