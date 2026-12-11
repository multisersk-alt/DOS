/**
 * ============================================================================
 * DOS MULTI SERVICES PVT. LTD. - Dynamic Job Portal Controller
 * ============================================================================
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const jobs = await DOSApi.loadData('jobs', 'jobs.json', 'dos_override_jobs');
    const filterBar = document.getElementById('jobsFilterBar');
    const grid = document.getElementById('jobsPortalGrid');
    const categories = ['All', ...new Set(jobs.map((j) => j.category))];
    let activeCat = 'All';

    if (filterBar) {
      filterBar.innerHTML = categories
        .map((c) => `<button type="button" class="filter-pill ${c === 'All' ? 'active' : ''}" data-cat="${DOSApi.escapeHtml(c)}">${DOSApi.escapeHtml(c)}</button>`)
        .join('');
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
      const filtered = activeCat === 'All' ? jobs : jobs.filter((j) => j.category === activeCat);
      grid.innerHTML = filtered
        .map(
          (job) => `
          <article class="card">
            <div class="flex-between mb-2">
              <span class="badge badge-orange">${DOSApi.escapeHtml(job.type)}</span>
              <span class="badge badge-navy">${DOSApi.escapeHtml(job.category)}</span>
            </div>
            <h2 style="font-size:1.18rem;font-weight:800;color:var(--navy-900);margin-bottom:4px;">${DOSApi.escapeHtml(job.title)}</h2>
            <p class="text-sm fw-bold text-green mb-1">${DOSApi.escapeHtml(job.company)}</p>
            <p class="text-sm text-muted mb-2">${DOSApi.escapeHtml(job.location)} &bull; <strong>${DOSApi.escapeHtml(job.salary)}</strong></p>
            <ul class="text-sm text-muted mb-3" style="padding-left:16px;list-style:disc;">
              ${job.requirements.map((r) => `<li>${DOSApi.escapeHtml(r)}</li>`).join('')}
            </ul>
            <div class="flex-between">
              <span class="text-sm text-muted">Deadline: ${DOSApi.escapeHtml(job.deadline)}</span>
              <button type="button" class="btn btn-sm btn-accent" data-open-apply data-course="Job Application: ${DOSApi.escapeHtml(job.title)}">Apply / Submit CV</button>
            </div>
          </article>
        `
        )
        .join('');
    }

    draw();
  });
})();
