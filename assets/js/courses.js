/**
 * ============================================================================
 * DOS MULTI SERVICES PVT. LTD. - Dynamic Courses, Notices & Services Renderer
 * ============================================================================
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', async () => {
    const page = document.body.getAttribute('data-page');
    try {
      if (page === 'home') await renderHomepageSections();
      if (page === 'accounting') await renderAccountingPage();
      if (page === 'computer') await renderComputerPage();
      if (page === 'course-detail') await renderCourseDetailPage();
      if (page === 'korean') await renderKoreanPage();
      if (page === 'german') await renderGermanPage();
      if (page === 'digital-services') await renderDigitalServicesPage();
      if (page === 'contact') await renderContactPage();
    } catch (err) {
      console.error('Error initializing dynamic page data:', err);
    }
  });

  async function getCoursesData() {
    return DOSApi.loadData('courses', 'courses.json', 'dos_override_courses');
  }

  async function renderHomepageSections() {
    const [coursesData, notices, siteContent, blogPosts, jobs] = await Promise.all([
      getCoursesData(),
      DOSApi.loadData('notices', 'notices.json', 'dos_override_notices'),
      DOSApi.loadData('siteContent', 'site-content.json', 'dos_override_site_content'),
      DOSApi.loadData('blog', 'blog.json', 'dos_override_blog'),
      DOSApi.loadData('jobs', 'jobs.json', 'dos_override_jobs')
    ]);

    // Featured Courses
    const featuredEl = document.getElementById('featuredCoursesGrid');
    if (featuredEl) {
      const featuredCards = [
        {
          title: coursesData.accounting.title,
          category: 'Professional Accounting',
          duration: coursesData.accounting.duration,
          image: coursesData.accounting.image,
          desc: 'Complete 13-module NFRS accounting cycle, Tally Prime, Swastik, VAT, TDS/eTDS, Payroll, and AI Tools.',
          url: 'accounting.html',
          badge: 'badge-green'
        },
        ...coursesData.computerCourses
          .filter((c) => c.featured)
          .slice(0, 2)
          .map((c) => ({
            title: c.title,
            category: c.category,
            duration: c.duration,
            image: c.image,
            desc: c.description,
            url: `course-detail.html?id=${encodeURIComponent(c.id)}`,
            badge: 'badge-navy'
          })),
        {
          title: coursesData.korean.title,
          category: 'Language Training',
          duration: coursesData.korean.duration,
          image: coursesData.korean.image,
          desc: 'Structured Hangul, 60-chapter EPS-TOPIK standard curriculum, UBT Listening & Reading mock tests.',
          url: 'korean.html',
          badge: 'badge-orange'
        },
        {
          title: coursesData.german.title,
          category: 'Language Training',
          duration: coursesData.german.duration,
          image: coursesData.german.image,
          desc: 'Goethe-aligned German A1, A2, B1 & B2 classes with speaking labs and Ausbildung preparation guidance.',
          url: 'german.html',
          badge: 'badge-navy'
        }
      ];

      featuredEl.innerHTML = featuredCards
        .map(
          (item) => `
          <article class="card course-card">
            <div class="course-card-thumb">
              <img src="${DOSApi.escapeHtml(item.image)}" alt="${DOSApi.escapeHtml(item.title)}" loading="lazy">
              <span class="badge ${item.badge} course-card-badge">${DOSApi.escapeHtml(item.category)}</span>
            </div>
            <div class="course-card-body">
              <div class="course-card-meta">
                <span>Duration: <strong>${DOSApi.escapeHtml(item.duration)}</strong></span>
              </div>
              <h3 class="course-card-title">${DOSApi.escapeHtml(item.title)}</h3>
              <p class="course-card-desc">${DOSApi.escapeHtml(item.desc)}</p>
              <div class="course-card-footer">
                <a href="${DOSApi.escapeHtml(item.url)}" class="btn btn-sm btn-outline">Course Details</a>
                <button type="button" class="btn btn-sm btn-accent" data-open-apply data-course="${DOSApi.escapeHtml(item.title)}">Apply Now</button>
              </div>
            </div>
          </article>
        `
        )
        .join('');
    }

    // Upcoming Classes & Admission Notices
    const noticesEl = document.getElementById('homeNoticesList');
    if (noticesEl) {
      noticesEl.innerHTML = notices
        .slice(0, 4)
        .map(
          (n) => `
          <div class="notice-item">
            <div>
              <div class="flex-center mb-1">
                <span class="badge badge-green">${DOSApi.escapeHtml(n.status)}</span>
                <span class="badge badge-navy">${DOSApi.escapeHtml(n.category)}</span>
              </div>
              <h3 style="font-size:1.05rem;font-weight:700;color:var(--navy-900);margin-bottom:4px;">${DOSApi.escapeHtml(n.title)}</h3>
              <p class="text-sm text-muted">${DOSApi.escapeHtml(n.description)}</p>
              <p class="text-sm mt-1"><strong>Schedule:</strong> ${DOSApi.escapeHtml(n.timing)}</p>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
              <span class="notice-date">${DOSApi.escapeHtml(n.date)}</span>
              <button type="button" class="btn btn-sm btn-primary" data-open-apply data-course="${DOSApi.escapeHtml(n.title)}">Reserve Seat</button>
            </div>
          </div>
        `
        )
        .join('');
    }

    // Student Success Stories
    const storiesEl = document.getElementById('successStoriesGrid');
    if (storiesEl && siteContent.successStories) {
      storiesEl.innerHTML = siteContent.successStories
        .map(
          (s) => `
          <article class="card">
            <span class="badge badge-green mb-2">${DOSApi.escapeHtml(s.program)}</span>
            <h3 style="font-size:1.08rem;font-weight:700;color:var(--navy-900);">${DOSApi.escapeHtml(s.name)}</h3>
            <p class="text-sm text-green fw-bold mb-2">${DOSApi.escapeHtml(s.outcome)}</p>
            <p class="text-sm text-muted">"${DOSApi.escapeHtml(s.quote)}"</p>
          </article>
        `
        )
        .join('');
    }

    // Testimonials
    const testEl = document.getElementById('testimonialsGrid');
    if (testEl && siteContent.testimonials) {
      testEl.innerHTML = siteContent.testimonials
        .map(
          (t) => `
          <blockquote class="card">
            <p style="font-size:0.96rem;color:var(--slate-700);margin-bottom:16px;">"${DOSApi.escapeHtml(t.text)}"</p>
            <footer>
              <strong style="color:var(--navy-900);display:block;">${DOSApi.escapeHtml(t.name)}</strong>
              <span class="text-sm text-muted">${DOSApi.escapeHtml(t.role)}</span>
            </footer>
          </blockquote>
        `
        )
        .join('');
    }

    // Latest News & Blog Highlights
    const blogEl = document.getElementById('homeBlogGrid');
    if (blogEl) {
      blogEl.innerHTML = blogPosts
        .slice(0, 3)
        .map(
          (post) => `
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
                <a href="blog-post.html?slug=${encodeURIComponent(post.slug)}" class="btn btn-sm btn-outline">Read Article</a>
              </div>
            </div>
          </article>
        `
        )
        .join('');
    }

    // Job Portal Highlights
    const jobsEl = document.getElementById('homeJobsGrid');
    if (jobsEl) {
      jobsEl.innerHTML = jobs
        .slice(0, 3)
        .map(
          (job) => `
          <article class="card">
            <div class="flex-between mb-1">
              <span class="badge badge-orange">${DOSApi.escapeHtml(job.type)}</span>
              <span class="text-sm text-muted">Deadline: ${DOSApi.escapeHtml(job.deadline)}</span>
            </div>
            <h3 style="font-size:1.08rem;font-weight:700;color:var(--navy-900);margin-bottom:4px;">${DOSApi.escapeHtml(job.title)}</h3>
            <p class="text-sm fw-bold text-green mb-1">${DOSApi.escapeHtml(job.company)}</p>
            <p class="text-sm text-muted mb-2">${DOSApi.escapeHtml(job.location)} &bull; ${DOSApi.escapeHtml(job.salary)}</p>
            <a href="jobs.html" class="btn btn-sm btn-outline">View &amp; Apply</a>
          </article>
        `
        )
        .join('');
    }
  }

  async function renderAccountingPage() {
    const data = await getCoursesData();
    const acc = data.accounting;

    const setElText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };

    setElText('accDuration', acc.duration);
    setElText('accSchedule', acc.schedule);
    setElText('accAdmissionStatus', acc.admissionStatus);
    setElText('accOverviewText', acc.overview);

    const outcomesEl = document.getElementById('accOutcomesList');
    if (outcomesEl) {
      outcomesEl.innerHTML = acc.outcomes
        .map((o) => `<li style="padding:6px 0;border-bottom:1px solid var(--slate-100);">&#10003; ${DOSApi.escapeHtml(o)}</li>`)
        .join('');
    }

    const modulesEl = document.getElementById('accModulesGrid');
    if (modulesEl) {
      modulesEl.innerHTML = acc.modules
        .map(
          (m) => `
          <div class="accordion-item ${m.number <= 2 ? 'open' : ''}">
            <button type="button" class="accordion-trigger" aria-expanded="${m.number <= 2}">
              <span>Module ${m.number}: ${DOSApi.escapeHtml(m.title)}</span>
              <span class="acc-icon">${m.number <= 2 ? '−' : '+'}</span>
            </button>
            <div class="accordion-content">
              <p>${DOSApi.escapeHtml(m.topics)}</p>
            </div>
          </div>
        `
        )
        .join('');
    }

    const jobSeekersEl = document.getElementById('accJobSeekersList');
    if (jobSeekersEl) {
      jobSeekersEl.innerHTML = acc.tracks.jobSeekers.map((t) => `<li>&#10003; ${DOSApi.escapeHtml(t)}</li>`).join('');
    }

    const ownersEl = document.getElementById('accBusinessOwnersList');
    if (ownersEl) {
      ownersEl.innerHTML = acc.tracks.businessOwners.map((t) => `<li>&#10003; ${DOSApi.escapeHtml(t)}</li>`).join('');
    }
  }

  async function renderComputerPage() {
    const data = await getCoursesData();
    const courses = data.computerCourses || [];
    const grid = document.getElementById('computerCoursesGrid');
    const filterBar = document.getElementById('computerFilterBar');
    if (!grid) return;

    function draw(filter) {
      const list = courses.filter((c) => {
        if (filter === 'all') return true;
        if (filter === 'ai') return c.id.startsWith('ai-');
        if (filter === 'office') return c.id.startsWith('ms-') || c.id === 'advanced-excel';
        return !c.id.startsWith('ai-');
      });

      grid.innerHTML = list
        .map(
          (c) => `
          <article class="card course-card" id="${DOSApi.escapeHtml(c.id)}">
            <div class="course-card-thumb">
              <img src="${DOSApi.escapeHtml(c.image)}" alt="${DOSApi.escapeHtml(c.title)}" loading="lazy">
              <span class="badge badge-navy course-card-badge">${DOSApi.escapeHtml(c.level)}</span>
            </div>
            <div class="course-card-body">
              <div class="course-card-meta">
                <span>Duration: <strong>${DOSApi.escapeHtml(c.duration)}</strong></span>
                <span class="text-green fw-bold">${DOSApi.escapeHtml(c.admissionStatus)}</span>
              </div>
              <h2 class="course-card-title">${DOSApi.escapeHtml(c.title)}</h2>
              <p class="course-card-desc">${DOSApi.escapeHtml(c.description)}</p>
              <div class="mb-2">
                <strong class="text-sm text-navy">Key Syllabus Highlights:</strong>
                <ul class="text-sm text-muted mt-1" style="padding-left:16px;list-style:disc;">
                  ${c.syllabus.slice(0, 3).map((s) => `<li>${DOSApi.escapeHtml(s)}</li>`).join('')}
                </ul>
              </div>
              <div class="course-card-footer">
                <a href="course-detail.html?id=${encodeURIComponent(c.id)}" class="btn btn-sm btn-outline">Full Syllabus</a>
                <button type="button" class="btn btn-sm btn-accent" data-open-apply data-course="${DOSApi.escapeHtml(c.title)}">Admission Inquiry</button>
              </div>
            </div>
          </article>
        `
        )
        .join('');
    }

    draw('all');

    if (filterBar) {
      filterBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-filter]');
        if (!btn) return;
        filterBar.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        draw(btn.getAttribute('data-filter'));
      });
    }
  }

  async function renderCourseDetailPage() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || 'advanced-excel';
    const data = await getCoursesData();
    const course = (data.computerCourses || []).find((c) => c.id === id) || data.computerCourses[0];
    if (!course) return;

    document.title = `${course.title} | DOS Multi Services Pvt. Ltd.`;
    const titleEl = document.getElementById('detailTitle');
    const breadcrumbEl = document.getElementById('detailBreadcrumb');
    const descEl = document.getElementById('detailDesc');
    const metaEl = document.getElementById('detailMeta');
    const imgEl = document.getElementById('detailImage');
    const outcomesEl = document.getElementById('detailOutcomes');
    const syllabusEl = document.getElementById('detailSyllabus');
    const applyBtn = document.getElementById('detailApplyBtn');

    if (titleEl) titleEl.textContent = course.title;
    if (breadcrumbEl) breadcrumbEl.textContent = course.title;
    if (descEl) descEl.textContent = course.description;
    if (imgEl) {
      imgEl.src = course.image;
      imgEl.alt = course.title;
    }
    if (metaEl) {
      metaEl.innerHTML = `
        <span class="badge badge-navy">Level: ${DOSApi.escapeHtml(course.level)}</span>
        <span class="badge badge-green">Duration: ${DOSApi.escapeHtml(course.duration)}</span>
        <span class="badge badge-orange">${DOSApi.escapeHtml(course.admissionStatus)}</span>
        <span class="badge badge-slate">Schedule: ${DOSApi.escapeHtml(course.schedule)}</span>
      `;
    }
    if (outcomesEl) {
      outcomesEl.innerHTML = course.outcomes.map((o) => `<li style="margin-bottom:8px;">&#10003; ${DOSApi.escapeHtml(o)}</li>`).join('');
    }
    if (syllabusEl) {
      syllabusEl.innerHTML = course.syllabus
        .map(
          (item, idx) => `
          <div class="accordion-item open">
            <button type="button" class="accordion-trigger" aria-expanded="true">
              <span>Unit ${idx + 1}: ${DOSApi.escapeHtml(item)}</span>
              <span class="acc-icon">−</span>
            </button>
            <div class="accordion-content">
              <p>Hands-on practical lab session and guided exercises for <strong>${DOSApi.escapeHtml(item)}</strong> at DOS Multi Services, Butwal.</p>
            </div>
          </div>
        `
        )
        .join('');
    }
    if (applyBtn) {
      applyBtn.setAttribute('data-course', course.title);
    }
  }

  async function renderKoreanPage() {
    const data = await getCoursesData();
    const kr = data.korean;
    if (!kr) return;

    const instEl = document.getElementById('koreanInstructorCard');
    if (instEl && kr.instructor) {
      instEl.innerHTML = `
        <span class="badge badge-green mb-1">Lead Faculty Profile</span>
        <h3 style="font-size:1.25rem;font-weight:800;color:var(--navy-900);">${DOSApi.escapeHtml(kr.instructor.name)}</h3>
        <p class="text-sm fw-bold text-orange mb-2">${DOSApi.escapeHtml(kr.instructor.role)}</p>
        <p class="text-sm fw-bold mb-1">${DOSApi.escapeHtml(kr.instructor.experience)}</p>
        <p class="text-sm text-muted">${DOSApi.escapeHtml(kr.instructor.bio)}</p>
      `;
    }

    const progEl = document.getElementById('koreanProgramsGrid');
    if (progEl) {
      progEl.innerHTML = kr.programs
        .map(
          (p) => `
          <article class="card">
            <span class="badge badge-navy mb-2">${DOSApi.escapeHtml(p.duration)}</span>
            <h3 style="font-size:1.1rem;font-weight:700;color:var(--navy-900);margin-bottom:8px;">${DOSApi.escapeHtml(p.title)}</h3>
            <p class="text-sm text-muted mb-3">${DOSApi.escapeHtml(p.desc)}</p>
            <button type="button" class="btn btn-sm btn-accent" data-open-apply data-course="${DOSApi.escapeHtml(p.title)}">Inquire Now</button>
          </article>
        `
        )
        .join('');
    }

    const modEl = document.getElementById('koreanSyllabusList');
    if (modEl) {
      modEl.innerHTML = kr.studyModules
        .map((m) => `<li style="padding:8px 0;border-bottom:1px solid var(--slate-200);">&#10003; ${DOSApi.escapeHtml(m)}</li>`)
        .join('');
    }

    const schedEl = document.getElementById('koreanScheduleInfo');
    if (schedEl) {
      schedEl.innerHTML = `<strong>Schedule:</strong> ${DOSApi.escapeHtml(kr.schedule)} | <strong>Status:</strong> ${DOSApi.escapeHtml(kr.admissionStatus)}`;
    }
  }

  async function renderGermanPage() {
    const data = await getCoursesData();
    const de = data.german;
    if (!de) return;

    const levelsEl = document.getElementById('germanLevelsGrid');
    if (levelsEl) {
      levelsEl.innerHTML = de.levels
        .map(
          (lvl) => `
          <article class="card">
            <div class="flex-between mb-2">
              <span class="badge badge-navy">${DOSApi.escapeHtml(lvl.duration)}</span>
              <span class="badge badge-green">${DOSApi.escapeHtml(lvl.admission)}</span>
            </div>
            <h3 style="font-size:1.2rem;font-weight:800;color:var(--navy-900);margin-bottom:8px;">${DOSApi.escapeHtml(lvl.level)}</h3>
            <p class="text-sm text-muted mb-2">${DOSApi.escapeHtml(lvl.desc)}</p>
            <p class="text-sm mb-2"><strong>Batch Schedule:</strong> ${DOSApi.escapeHtml(lvl.schedule)}</p>
            <strong class="text-sm text-navy">Core Syllabus:</strong>
            <ul class="text-sm text-muted mt-1 mb-3" style="padding-left:16px;list-style:disc;">
              ${lvl.syllabus.map((s) => `<li>${DOSApi.escapeHtml(s)}</li>`).join('')}
            </ul>
            <div class="flex-between">
              <a href="mock-test.html" class="btn btn-sm btn-outline">Practice Mock Test</a>
              <button type="button" class="btn btn-sm btn-accent" data-open-apply data-course="${DOSApi.escapeHtml(lvl.level)}">Enroll / Inquire</button>
            </div>
          </article>
        `
        )
        .join('');
    }

    const guideEl = document.getElementById('germanGuidanceGrid');
    if (guideEl) {
      guideEl.innerHTML = de.guidance
        .map(
          (g) => `
          <div class="card">
            <h3 style="font-size:1.08rem;font-weight:700;color:var(--navy-900);margin-bottom:8px;">${DOSApi.escapeHtml(g.title)}</h3>
            <p class="text-sm text-muted">${DOSApi.escapeHtml(g.desc)}</p>
          </div>
        `
        )
        .join('');
    }
  }

  async function renderDigitalServicesPage() {
    const content = await DOSApi.loadData('siteContent', 'site-content.json', 'dos_override_site_content');
    const grid = document.getElementById('digitalServicesGrid');
    if (!grid || !content.digitalServices) return;

    grid.innerHTML = content.digitalServices
      .map(
        (srv) => `
        <article class="card">
          <span class="badge badge-navy mb-2">${DOSApi.escapeHtml(srv.category)}</span>
          <h2 style="font-size:1.12rem;font-weight:700;color:var(--navy-900);margin-bottom:8px;">${DOSApi.escapeHtml(srv.title)}</h2>
          <p class="text-sm text-muted mb-3">${DOSApi.escapeHtml(srv.desc)}</p>
          <button type="button" class="btn btn-sm btn-primary" data-open-apply data-course="${DOSApi.escapeHtml(srv.title)}">Request Service Inquiry</button>
        </article>
      `
      )
      .join('');
  }

  async function renderContactPage() {
    const content = await DOSApi.loadData('siteContent', 'site-content.json', 'dos_override_site_content');
    const box = document.getElementById('businessHoursList');
    if (!box || !content.organization?.businessHours) return;
    box.innerHTML = content.organization.businessHours
      .map((item) => `<p><strong>${DOSApi.escapeHtml(item.days)}:</strong> ${DOSApi.escapeHtml(item.hours)}</p>`)
      .join('');
  }
})();
