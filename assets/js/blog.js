/**
 * ============================================================================
 * DOS MULTI SERVICES PVT. LTD. - Dynamic Blog & Article Renderer
 * ============================================================================
 */
(function () {
  'use strict';

  const CATEGORIES = [
    'All',
    'Accounting Tips',
    'Advanced Excel',
    'AI in Accounting',
    'Korean Language',
    'German Language',
    'Career Guidance',
    'Computer Education',
    'DOS News and Updates'
  ];

  document.addEventListener('DOMContentLoaded', async () => {
    const page = document.body.getAttribute('data-page');
    const posts = await DOSApi.loadData('blog', 'blog.json', 'dos_override_blog');

    if (page === 'blog') initBlogList(posts);
    if (page === 'blog-post') initBlogDetail(posts);
  });

  function initBlogList(posts) {
    let activeCat = 'All';
    let searchTerm = '';

    const catBar = document.getElementById('blogCategoryBar');
    const searchInput = document.getElementById('blogSearchInput');
    const featuredBox = document.getElementById('featuredBlogGrid');
    const grid = document.getElementById('blogPostsGrid');

    if (catBar) {
      catBar.innerHTML = CATEGORIES.map(
        (c) => `<button type="button" class="filter-pill ${c === 'All' ? 'active' : ''}" data-cat="${DOSApi.escapeHtml(c)}">${DOSApi.escapeHtml(c)}</button>`
      ).join('');
      catBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cat]');
        if (!btn) return;
        activeCat = btn.getAttribute('data-cat');
        catBar.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        draw();
      });
    }

    searchInput?.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim().toLowerCase();
      draw();
    });

    if (featuredBox) {
      const featured = posts.filter((p) => p.featured).slice(0, 2);
      featuredBox.innerHTML = featured.map(renderCard).join('');
    }

    function draw() {
      const filtered = posts.filter((p) => {
        const matchCat = activeCat === 'All' || p.category === activeCat;
        const matchSearch =
          !searchTerm ||
          p.title.toLowerCase().includes(searchTerm) ||
          p.excerpt.toLowerCase().includes(searchTerm) ||
          p.category.toLowerCase().includes(searchTerm);
        return matchCat && matchSearch;
      });

      grid.innerHTML = filtered.length
        ? filtered.map(renderCard).join('')
        : `<div class="alert alert-info">No blog articles matched your search filter.</div>`;
    }

    draw();
  }

  function renderCard(post) {
    return `
      <article class="card course-card">
        <div class="course-card-thumb">
          <img src="${DOSApi.escapeHtml(post.image)}" alt="${DOSApi.escapeHtml(post.title)}" loading="lazy">
          <span class="badge badge-navy course-card-badge">${DOSApi.escapeHtml(post.category)}</span>
        </div>
        <div class="course-card-body">
          <div class="course-card-meta">
            <span>${DOSApi.escapeHtml(post.date)}</span>
            <span>${DOSApi.escapeHtml(post.readTime)}</span>
          </div>
          <h3 class="course-card-title">${DOSApi.escapeHtml(post.title)}</h3>
          <p class="course-card-desc">${DOSApi.escapeHtml(post.excerpt)}</p>
          <div class="course-card-footer">
            <a href="blog-post.html?slug=${encodeURIComponent(post.slug)}" class="btn btn-sm btn-outline">Read Full Article</a>
          </div>
        </div>
      </article>
    `;
  }

  function initBlogDetail(posts) {
    const slug = new URLSearchParams(window.location.search).get('slug');
    const post = posts.find((p) => p.slug === slug) || posts[0];
    if (!post) return;

    document.title = `${post.title} | DOS Multi Services Blog`;
    document.getElementById('postTitle').textContent = post.title;
    document.getElementById('postBreadcrumb').textContent = post.title;
    document.getElementById('postMeta').innerHTML = `
      <span class="badge badge-green">${DOSApi.escapeHtml(post.category)}</span>
      <span class="text-sm">By <strong>${DOSApi.escapeHtml(post.author)}</strong></span>
      <span class="text-sm">${DOSApi.escapeHtml(post.date)}</span>
      <span class="text-sm">${DOSApi.escapeHtml(post.readTime)}</span>
    `;
    const img = document.getElementById('postImage');
    if (img) {
      img.src = post.image;
      img.alt = post.title;
    }
    const bodyEl = document.getElementById('postContentBody');
    if (bodyEl) {
      bodyEl.innerHTML = (post.content || []).map((para) => `<p class="mb-2">${DOSApi.escapeHtml(para)}</p>`).join('');
    }
  }
})();
