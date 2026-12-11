/**
 * ============================================================================
 * DOS MULTI SERVICES PVT. LTD. - Admin Dashboard & CMS Controller
 * ============================================================================
 * Security Architecture:
 * - Production admin routes MUST be enforced server-side with RBAC middleware,
 *   HttpOnly secure cookies / JWT verification, and database persistence.
 * - Frontend code NEVER verifies hardcoded admin passwords or treats
 *   LocalStorage as an authentication boundary.
 * - In static local preview mode, changes are saved to LocalStorage override keys
 *   (dos_override_*) so admins can test CRUD flows live across public pages.
 */

(function () {
  'use strict';

  const adminState = {
    courses: null,
    questions: null,
    notices: [],
    blog: [],
    gallery: [],
    siteContent: null,
    registrations: [],
    contacts: [],
    results: []
  };

  document.addEventListener('DOMContentLoaded', async () => {
    bindNavigation();
    bindAuthGate();
  });

  function bindNavigation() {
    const toggle = document.getElementById('adminSidebarToggle');
    const sidebar = document.getElementById('adminSidebar');
    toggle?.addEventListener('click', () => sidebar?.classList.toggle('open'));

    document.querySelectorAll('.portal-nav-btn[data-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const panelId = btn.getAttribute('data-panel');
        document.querySelectorAll('.portal-nav-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.portal-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(panelId)?.classList.add('active');
        sidebar?.classList.remove('open');
      });
    });
  }

  function bindAuthGate() {
    const form = document.getElementById('adminApiLoginForm');
    const previewBtn = document.getElementById('enterAdminPreviewBtn');
    const logoutBtn = document.getElementById('adminLogoutBtn');

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = document.getElementById('adminAuthFeedback');
      if (!DOSApi.config.useRemoteApi) {
        msg.innerHTML = `<div class="alert alert-warning">Remote Backend REST API is currently offline (static mode). Never rely on client-side password checks. Use <strong>"Open Local CMS Preview (Static Demo)"</strong> to evaluate CMS tools, or connect your REST backend in <code>assets/js/api.js</code>.</div>`;
        return;
      }
      const fd = new FormData(form);
      try {
        const res = await fetch(`${DOSApi.config.baseUrl}${DOSApi.config.endpoints.authLogin}`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: fd.get('email'), password: fd.get('password'), role: 'admin' })
        });
        if (!res.ok) throw new Error('Server rejected admin credentials (401/403).');
        await openDashboard();
      } catch (err) {
        msg.innerHTML = `<div class="alert alert-danger">${DOSApi.escapeHtml(err.message)}</div>`;
      }
    });

    previewBtn?.addEventListener('click', openDashboard);
    logoutBtn?.addEventListener('click', () => {
      document.getElementById('adminAuthGate').style.display = 'block';
      document.getElementById('adminShell').style.display = 'none';
    });
  }

  async function openDashboard() {
    document.getElementById('adminAuthGate').style.display = 'none';
    document.getElementById('adminShell').style.display = 'grid';
    await loadAllData();
    bindCrudHandlers();
    renderAllPanels();
  }

  async function loadAllData() {
    const [courses, questions, notices, blog, gallery, siteContent] = await Promise.all([
      DOSApi.loadData('courses', 'courses.json', 'dos_override_courses'),
      DOSApi.loadData('questions', 'questions.json', 'dos_override_questions'),
      DOSApi.loadData('notices', 'notices.json', 'dos_override_notices'),
      DOSApi.loadData('blog', 'blog.json', 'dos_override_blog'),
      DOSApi.loadData('gallery', 'gallery.json', 'dos_override_gallery'),
      DOSApi.loadData('siteContent', 'site-content.json', 'dos_override_site_content')
    ]);

    adminState.courses = courses;
    adminState.questions = questions;
    adminState.notices = notices;
    adminState.blog = blog;
    adminState.gallery = gallery;
    adminState.siteContent = siteContent;
    adminState.registrations = DOSApi.getLocalCollection('dos_student_registrations', []);
    adminState.contacts = DOSApi.getLocalCollection('dos_contact_inquiries', []);
    adminState.results = DOSApi.getLocalCollection('dos_mock_test_history', []);
  }

  function renderAllPanels() {
    renderOverview();
    renderCoursesAdmin();
    renderStudentsAndInquiries();
    renderMockTestsAdmin();
    renderQuestionsAdmin();
    renderResultsAdmin();
    renderBlogAdmin();
    renderGalleryAdmin();
    renderNoticesAdmin();
    renderContentSettingsAdmin();
  }

  function renderOverview() {
    const totalCourses = (adminState.courses?.computerCourses?.length || 0) + 3;
    const totalTests = adminState.questions?.tests?.length || 0;
    const totalQuestions = (adminState.questions?.tests || []).reduce((acc, t) => acc + (t.questions?.length || 0), 0);
    const totalStudents = 184 + adminState.registrations.length;

    const kpiBox = document.getElementById('adminKpiGrid');
    if (kpiBox) {
      kpiBox.innerHTML = `
        <div class="kpi-card"><div class="kpi-label">Active &amp; Registered Students</div><div class="kpi-value">${totalStudents}</div></div>
        <div class="kpi-card"><div class="kpi-label">Published Courses</div><div class="kpi-value">${totalCourses}</div></div>
        <div class="kpi-card"><div class="kpi-label">Mock Tests / Questions</div><div class="kpi-value">${totalTests} / ${totalQuestions}</div></div>
        <div class="kpi-card"><div class="kpi-label">New Inquiries &amp; Results</div><div class="kpi-value">${adminState.registrations.length + adminState.contacts.length} / ${adminState.results.length}</div></div>
      `;
    }
  }

  function renderCoursesAdmin() {
    const acc = adminState.courses.accounting;
    document.getElementById('editAccDuration').value = acc.duration;
    document.getElementById('editAccSchedule').value = acc.schedule;
    document.getElementById('editAccStatus').value = acc.admissionStatus;

    const tbody = document.getElementById('adminCoursesBody');
    tbody.innerHTML = (adminState.courses.computerCourses || [])
      .map(
        (c, idx) => `
        <tr>
          <td><strong>${DOSApi.escapeHtml(c.title)}</strong></td>
          <td>${DOSApi.escapeHtml(c.duration)}</td>
          <td>${DOSApi.escapeHtml(c.level)}</td>
          <td><span class="badge badge-green">${DOSApi.escapeHtml(c.admissionStatus)}</span></td>
          <td>
            <button type="button" class="btn btn-sm btn-outline" data-edit-course="${idx}">Edit</button>
            <button type="button" class="btn btn-sm btn-ghost" data-del-course="${idx}">Delete</button>
          </td>
        </tr>
      `
      )
      .join('');
  }

  function renderStudentsAndInquiries() {
    const regBody = document.getElementById('adminRegistrationsBody');
    const sampleRoster = [
      { fullName: 'Suman Thapa', mobile: '9857011223', course: 'NFRS Professional Accounting', preferredTime: 'Morning', status: 'Enrolled' },
      { fullName: 'Prakash Gurung', mobile: '9847055443', course: 'Korean EPS-TOPIK / UBT', preferredTime: 'Morning', status: 'Enrolled' },
      { fullName: 'Anjali Sharma', mobile: '9867099887', course: 'German B1', preferredTime: 'Evening', status: 'Enrolled' }
    ];
    const combined = [...adminState.registrations, ...sampleRoster];
    regBody.innerHTML = combined
      .map(
        (r) => `
        <tr>
          <td><strong>${DOSApi.escapeHtml(r.fullName)}</strong></td>
          <td>${DOSApi.escapeHtml(r.mobile)}</td>
          <td>${DOSApi.escapeHtml(r.course)}</td>
          <td>${DOSApi.escapeHtml(r.preferredTime || 'Flexible')}</td>
          <td><span class="badge badge-navy">${DOSApi.escapeHtml(r.status || 'New')}</span></td>
        </tr>
      `
      )
      .join('');

    const contactBody = document.getElementById('adminContactsBody');
    if (!adminState.contacts.length) {
      contactBody.innerHTML = `<tr><td colspan="4" class="text-muted">No contact inquiries submitted in this browser session yet.</td></tr>`;
    } else {
      contactBody.innerHTML = adminState.contacts
        .map(
          (c) => `
          <tr>
            <td>${DOSApi.escapeHtml(c.fullName)}</td>
            <td>${DOSApi.escapeHtml(c.mobile)}</td>
            <td>${DOSApi.escapeHtml(c.course)}</td>
            <td>${DOSApi.escapeHtml(c.message)}</td>
          </tr>
        `
        )
        .join('');
    }
  }

  function renderMockTestsAdmin() {
    const tests = adminState.questions.tests || [];
    const catSelect = document.getElementById('newTestCategory');
    if (catSelect && catSelect.options.length === 0) {
      adminState.questions.categories.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        catSelect.appendChild(opt);
      });
    }

    const qTestSelect = document.getElementById('qTargetTest');
    if (qTestSelect) {
      qTestSelect.innerHTML = tests
        .map((t) => `<option value="${DOSApi.escapeHtml(t.id)}">${DOSApi.escapeHtml(t.title)}</option>`)
        .join('');
    }

    const tbody = document.getElementById('adminMockTestsBody');
    tbody.innerHTML = tests
      .map(
        (t, idx) => `
        <tr>
          <td><strong>${DOSApi.escapeHtml(t.title)}</strong></td>
          <td>${t.durationMinutes} min</td>
          <td>${t.questions?.length || 0} Qs (${(t.questions?.length || 0) * (t.marksPerQuestion || 1)} Marks)</td>
          <td>${t.passingPercentage}%</td>
          <td><span class="badge ${t.published !== false ? 'badge-green' : 'badge-slate'}">${t.published !== false ? 'Published' : 'Unpublished'}</span></td>
          <td>
            <button type="button" class="btn btn-sm btn-outline" data-toggle-publish="${idx}">${t.published !== false ? 'Unpublish' : 'Publish'}</button>
          </td>
        </tr>
      `
      )
      .join('');
  }

  function renderQuestionsAdmin() {
    const tbody = document.getElementById('adminQuestionsBody');
    const rows = [];
    (adminState.questions.tests || []).forEach((t) => {
      (t.questions || []).forEach((q, qIdx) => {
        rows.push({ testId: t.id, testTitle: t.title, qIdx, q });
      });
    });

    tbody.innerHTML = rows
      .slice(0, 35)
      .map(
        (item) => `
        <tr>
          <td>${DOSApi.escapeHtml(item.testTitle)}</td>
          <td>${DOSApi.escapeHtml(item.q.subject || '')}</td>
          <td>${DOSApi.escapeHtml(item.q.question.slice(0, 80))}${item.q.question.length > 80 ? '...' : ''}</td>
          <td>${item.q.audioUrl || item.q.audioText ? '<span class="badge badge-orange">Audio</span>' : ''} ${item.q.imageUrl || item.q.svgVisual ? '<span class="badge badge-navy">Visual</span>' : ''}</td>
          <td>
            <button type="button" class="btn btn-sm btn-ghost" data-del-question="${DOSApi.escapeHtml(item.testId)}::${item.qIdx}">Delete</button>
          </td>
        </tr>
      `
      )
      .join('');
  }

  function renderResultsAdmin() {
    const tbody = document.getElementById('adminResultsBody');
    const combined = [...adminState.results, ...(adminState.questions.sampleLeaderboard || []).map((l) => ({
      studentName: l.name,
      testTitle: l.category,
      totalMarks: l.score,
      maxMarks: 100,
      percentage: l.score,
      passed: l.score >= 60,
      date: l.date
    }))];

    tbody.innerHTML = combined
      .map(
        (r) => `
        <tr>
          <td><strong>${DOSApi.escapeHtml(r.studentName)}</strong></td>
          <td>${DOSApi.escapeHtml(r.testTitle)}</td>
          <td>${r.totalMarks}/${r.maxMarks} (${r.percentage}%)</td>
          <td><span class="badge ${r.passed ? 'badge-green' : 'badge-orange'}">${r.passed ? 'PASS' : 'FAIL'}</span></td>
          <td>${DOSApi.escapeHtml(r.date)}</td>
        </tr>
      `
      )
      .join('');
  }

  function renderBlogAdmin() {
    document.getElementById('adminBlogBody').innerHTML = adminState.blog
      .map(
        (b, idx) => `
        <tr>
          <td><strong>${DOSApi.escapeHtml(b.title)}</strong></td>
          <td>${DOSApi.escapeHtml(b.category)}</td>
          <td>${DOSApi.escapeHtml(b.date)}</td>
          <td><button type="button" class="btn btn-sm btn-ghost" data-del-blog="${idx}">Delete</button></td>
        </tr>
      `
      )
      .join('');
  }

  function renderGalleryAdmin() {
    document.getElementById('adminGalleryBody').innerHTML = adminState.gallery
      .map(
        (g, idx) => `
        <tr>
          <td><strong>${DOSApi.escapeHtml(g.title)}</strong></td>
          <td>${DOSApi.escapeHtml(g.category)}</td>
          <td>${DOSApi.escapeHtml(g.date)}</td>
          <td><button type="button" class="btn btn-sm btn-ghost" data-del-gallery="${idx}">Delete</button></td>
        </tr>
      `
      )
      .join('');
  }

  function renderNoticesAdmin() {
    document.getElementById('adminNoticesBody').innerHTML = adminState.notices
      .map(
        (n, idx) => `
        <tr>
          <td><strong>${DOSApi.escapeHtml(n.title)}</strong></td>
          <td>${DOSApi.escapeHtml(n.category)}</td>
          <td>${DOSApi.escapeHtml(n.date)}</td>
          <td><span class="badge badge-green">${DOSApi.escapeHtml(n.status)}</span></td>
          <td><button type="button" class="btn btn-sm btn-ghost" data-del-notice="${idx}">Delete</button></td>
        </tr>
      `
      )
      .join('');
  }

  function renderContentSettingsAdmin() {
    const kr = adminState.courses.korean.instructor;
    document.getElementById('editKrName').value = kr.name;
    document.getElementById('editKrRole').value = kr.role;
    document.getElementById('editKrExp').value = kr.experience;
    document.getElementById('editKrBio').value = kr.bio;
    const hours = adminState.siteContent?.organization?.businessHours || [];
    if (document.getElementById('editHoursWeek') && hours[0]) document.getElementById('editHoursWeek').value = hours[0].hours;
    if (document.getElementById('editHoursSat') && hours[1]) document.getElementById('editHoursSat').value = hours[1].hours;
  }

  let handlersBound = false;
  function bindCrudHandlers() {
    if (handlersBound) return;
    handlersBound = true;

    // Update NFRS Accounting editable fields
    document.getElementById('editAccountingForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      adminState.courses.accounting.duration = document.getElementById('editAccDuration').value;
      adminState.courses.accounting.schedule = document.getElementById('editAccSchedule').value;
      adminState.courses.accounting.admissionStatus = document.getElementById('editAccStatus').value;
      DOSApi.saveLocalCollection('dos_override_courses', adminState.courses);
      alert('Accounting course metadata updated in CMS preview!');
    });

    // Add new Computer/Training Course
    document.getElementById('addCourseForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = fd.get('title').trim();
      if (!title) return;
      adminState.courses.computerCourses.unshift({
        id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title,
        category: 'Computer Training',
        featured: false,
        duration: fd.get('duration') || '4 Weeks',
        schedule: 'Morning & Evening',
        admissionStatus: 'Admissions Open',
        level: fd.get('level') || 'All Levels',
        image: 'assets/images/computer-ai-class.svg',
        description: fd.get('description') || 'Practical skill course at DOS Multi Services.',
        outcomes: ['Hands-on practical skill proficiency'],
        syllabus: ['Core Module 1', 'Practical Project Lab']
      });
      DOSApi.saveLocalCollection('dos_override_courses', adminState.courses);
      e.target.reset();
      renderAllPanels();
    });

    // Course Table Edit/Delete
    document.getElementById('adminCoursesBody')?.addEventListener('click', (e) => {
      const delIdx = e.target.getAttribute('data-del-course');
      if (delIdx !== null) {
        adminState.courses.computerCourses.splice(Number(delIdx), 1);
        DOSApi.saveLocalCollection('dos_override_courses', adminState.courses);
        renderAllPanels();
      }
      const editIdx = e.target.getAttribute('data-edit-course');
      if (editIdx !== null) {
        const c = adminState.courses.computerCourses[Number(editIdx)];
        const newDur = prompt(`Update duration for ${c.title}:`, c.duration);
        if (newDur) {
          c.duration = newDur;
          DOSApi.saveLocalCollection('dos_override_courses', adminState.courses);
          renderAllPanels();
        }
      }
    });

    // Create New Mock Test
    document.getElementById('addMockTestForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      adminState.questions.tests.unshift({
        id: `test-${Date.now()}`,
        categoryId: fd.get('categoryId'),
        title: fd.get('title'),
        durationMinutes: Number(fd.get('durationMinutes')) || 15,
        passingPercentage: Number(fd.get('passingPercentage')) || 60,
        marksPerQuestion: Number(fd.get('marksPerQuestion')) || 2,
        published: true,
        instructions: fd.get('instructions') || 'Timed practice examination.',
        questions: []
      });
      DOSApi.saveLocalCollection('dos_override_questions', adminState.questions);
      e.target.reset();
      renderAllPanels();
    });

    // Publish / Unpublish Mock Test
    document.getElementById('adminMockTestsBody')?.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-toggle-publish');
      if (idx === null) return;
      const t = adminState.questions.tests[Number(idx)];
      t.published = t.published === false;
      DOSApi.saveLocalCollection('dos_override_questions', adminState.questions);
      renderAllPanels();
    });

    // Add Question to Question Bank (with optional image & audio URL / script)
    document.getElementById('addQuestionForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const targetId = fd.get('targetTestId');
      const test = adminState.questions.tests.find((t) => t.id === targetId);
      if (!test) return;

      test.questions.push({
        id: `q-${Date.now()}`,
        subject: fd.get('subject') || 'General',
        question: fd.get('question'),
        options: [fd.get('optA'), fd.get('optB'), fd.get('optC'), fd.get('optD')],
        correctIndex: Number(fd.get('correctIndex')),
        explanation: fd.get('explanation') || '',
        imageUrl: fd.get('imageUrl') || '',
        audioUrl: fd.get('audioUrl') || '',
        audioText: fd.get('audioText') || ''
      });
      DOSApi.saveLocalCollection('dos_override_questions', adminState.questions);
      e.target.reset();
      renderAllPanels();
      alert('Question added to bank!');
    });

    document.getElementById('adminQuestionsBody')?.addEventListener('click', (e) => {
      const token = e.target.getAttribute('data-del-question');
      if (!token) return;
      const [testId, qIdx] = token.split('::');
      const test = adminState.questions.tests.find((t) => t.id === testId);
      if (test) {
        test.questions.splice(Number(qIdx), 1);
        DOSApi.saveLocalCollection('dos_override_questions', adminState.questions);
        renderAllPanels();
      }
    });

    // Add Notice
    document.getElementById('addNoticeForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      adminState.notices.unshift({
        id: `notice-${Date.now()}`,
        title: fd.get('title'),
        category: fd.get('category'),
        date: new Date().toISOString().slice(0, 10),
        status: fd.get('status') || 'Admissions Open',
        timing: fd.get('timing') || 'Morning & Evening',
        description: fd.get('description')
      });
      DOSApi.saveLocalCollection('dos_override_notices', adminState.notices);
      e.target.reset();
      renderAllPanels();
    });

    document.getElementById('adminNoticesBody')?.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-del-notice');
      if (idx === null) return;
      adminState.notices.splice(Number(idx), 1);
      DOSApi.saveLocalCollection('dos_override_notices', adminState.notices);
      renderAllPanels();
    });

    // Add Blog Post
    document.getElementById('addBlogForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = fd.get('title');
      adminState.blog.unshift({
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
        title,
        category: fd.get('category'),
        featured: true,
        date: new Date().toISOString().slice(0, 10),
        author: 'DOS Editorial Team',
        readTime: '4 min read',
        image: 'assets/images/accounting-lab.jpg',
        excerpt: fd.get('excerpt'),
        content: [fd.get('excerpt'), fd.get('body') || 'Published via DOS Admin CMS.']
      });
      DOSApi.saveLocalCollection('dos_override_blog', adminState.blog);
      e.target.reset();
      renderAllPanels();
    });

    document.getElementById('adminBlogBody')?.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-del-blog');
      if (idx === null) return;
      adminState.blog.splice(Number(idx), 1);
      DOSApi.saveLocalCollection('dos_override_blog', adminState.blog);
      renderAllPanels();
    });

    // Add Gallery Item
    document.getElementById('addGalleryForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      adminState.gallery.unshift({
        id: `gal-${Date.now()}`,
        title: fd.get('title'),
        category: fd.get('category'),
        image: fd.get('image') || 'assets/images/certificate-ceremony.jpg',
        date: new Date().toISOString().slice(0, 10),
        caption: fd.get('caption')
      });
      DOSApi.saveLocalCollection('dos_override_gallery', adminState.gallery);
      e.target.reset();
      renderAllPanels();
    });

    document.getElementById('adminGalleryBody')?.addEventListener('click', (e) => {
      const idx = e.target.getAttribute('data-del-gallery');
      if (idx === null) return;
      adminState.gallery.splice(Number(idx), 1);
      DOSApi.saveLocalCollection('dos_override_gallery', adminState.gallery);
      renderAllPanels();
    });

    // Korean Instructor & Logo Upload Preview
    document.getElementById('editKoreanInstructorForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      adminState.courses.korean.instructor = {
        name: document.getElementById('editKrName').value,
        role: document.getElementById('editKrRole').value,
        experience: document.getElementById('editKrExp').value,
        bio: document.getElementById('editKrBio').value
      };
      DOSApi.saveLocalCollection('dos_override_courses', adminState.courses);
      alert('Korean instructor profile updated!');
    });

    document.getElementById('editBusinessHoursForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (adminState.siteContent?.organization?.businessHours) {
        adminState.siteContent.organization.businessHours[0].hours = document.getElementById('editHoursWeek').value;
        adminState.siteContent.organization.businessHours[1].hours = document.getElementById('editHoursSat').value;
        DOSApi.saveLocalCollection('dos_override_site_content', adminState.siteContent);
        alert('Office business hours updated!');
      }
    });

    document.getElementById('logoUploadInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        localStorage.setItem('dos_custom_logo_url', reader.result);
        alert('Custom DOS logo saved for browser preview across all pages!');
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('resetDemoCmsBtn')?.addEventListener('click', () => {
      ['dos_override_courses', 'dos_override_questions', 'dos_override_notices', 'dos_override_blog', 'dos_override_gallery', 'dos_override_site_content', 'dos_custom_logo_url'].forEach((k) =>
        localStorage.removeItem(k)
      );
      location.reload();
    });
  }
})();
