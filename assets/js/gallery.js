/**
 * ============================================================================
 * DOS MULTI SERVICES PVT. LTD. - Dynamic Gallery & Lightbox Controller
 * ============================================================================
 */
(function () {
  'use strict';

  const CATEGORIES = [
    'All',
    'Classroom Activities',
    'Student Training',
    'Certificate Distribution',
    'Workshops and Seminars',
    'Student Achievements',
    'DOS Events'
  ];

  document.addEventListener('DOMContentLoaded', async () => {
    const items = await DOSApi.loadData('gallery', 'gallery.json', 'dos_override_gallery');
    const filterBar = document.getElementById('galleryFilterBar');
    const grid = document.getElementById('galleryGrid');
    const lightbox = document.getElementById('galleryLightbox');
    let activeCat = 'All';

    if (filterBar) {
      filterBar.innerHTML = CATEGORIES.map(
        (c) => `<button type="button" class="filter-pill ${c === 'All' ? 'active' : ''}" data-cat="${DOSApi.escapeHtml(c)}">${DOSApi.escapeHtml(c)}</button>`
      ).join('');
      filterBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cat]');
        if (!btn) return;
        activeCat = btn.getAttribute('data-cat');
        filterBar.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        draw();
      });
    }

    function draw() {
      const list = activeCat === 'All' ? items : items.filter((i) => i.category === activeCat);
      grid.innerHTML = list
        .map(
          (item) => `
          <figure class="gallery-item" data-open-lightbox data-img="${DOSApi.escapeHtml(item.image)}" data-title="${DOSApi.escapeHtml(item.title)}" data-caption="${DOSApi.escapeHtml(item.caption)}">
            <img src="${DOSApi.escapeHtml(item.image)}" alt="${DOSApi.escapeHtml(item.title)}" loading="lazy">
            <figcaption class="gallery-caption">
              <span class="badge badge-navy mb-1">${DOSApi.escapeHtml(item.category)}</span>
              <h3 style="font-size:1rem;font-weight:700;color:var(--navy-900);">${DOSApi.escapeHtml(item.title)}</h3>
              <p class="text-sm text-muted">${DOSApi.escapeHtml(item.caption)}</p>
            </figcaption>
          </figure>
        `
        )
        .join('');
    }

    grid?.addEventListener('click', (e) => {
      const card = e.target.closest('[data-open-lightbox]');
      if (!card || !lightbox) return;
      document.getElementById('lightboxImg').src = card.getAttribute('data-img');
      document.getElementById('lightboxTitle').textContent = card.getAttribute('data-title');
      document.getElementById('lightboxCaption').textContent = card.getAttribute('data-caption');
      lightbox.classList.add('open');
    });

    lightbox?.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.closest('[data-close-lightbox]')) {
        lightbox.classList.remove('open');
      }
    });

    draw();
  });
})();
