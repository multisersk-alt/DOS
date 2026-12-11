/**
 * ============================================================================
 * DOS MULTI SERVICES PVT. LTD. - Student Portal Controller
 * ============================================================================
 * Note: Production authentication must validate credentials server-side via
 * POST /api/v1/auth/login with HttpOnly session cookies or short-lived JWTs.
 * Demo preview session is clearly isolated for static evaluation only.
 */

(function () {
  'use strict';

  const DEMO_STUDENT = {
    studentId: 'DOS-2026-0418',
    fullName: 'Suman Thapa',
    email: 'suman.student@dosnpl.com',
    mobile: '9857011223',
    batch: 'Morning Shift (7:00 AM)',
    enrolledCourses: [
      { title: 'NFRS Based Professional Accounting Training', progress: 78, status: 'Active', schedule: 'Sun-Fri 7:00 AM' },
      { title: 'Korean Language (EPS-TOPIK / UBT)', progress: 45, status: 'Active', schedule: 'Sun-Fri 8:30 AM' }
    ]
  };

  document.addEventListener('DOMContentLoaded', async () => {
    bindSidebarNavigation();
    bindAuthUI();
    await loadStudentModules();
  });

  function bindSidebarNavigation() {
    const toggleBtn = document.getElementById('studentSidebarToggle');
    const sidebar = document.getElementById('studentSidebar');
    toggleBtn?.addEventListener('click', () => sidebar?.classList.toggle('open'));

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

  function bindAuthUI() {
    const loginForm = document.getElementById('studentLoginForm');
    const demoBtn = document.getElementById('enterStudentDemoBtn');
    const logoutBtn = document.getElementById('studentLogoutBtn');

    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const statusBox = document.getElementById('studentAuthMessage');
      if (!DOSApi.config.useRemoteApi) {
        statusBox.innerHTML = `<div class="alert alert-warning">Backend REST API is not connected in static mode. Click <strong>"Launch Demo Student Preview"</strong> below to explore the portal, or configure <code>DOSApi.config.baseUrl</code> in <code>assets/js/api.js</code> for live server authentication.</div>`;
        return;
      }
      // Production REST API login flow
      const formData = new FormData(loginForm);
      try {
        const res = await fetch(`${DOSApi.config.baseUrl}${DOSApi.config.endpoints.authLogin}`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.get('email'),
            password: formData.get('password'),
            role: 'student'
          })
        });
        if (!res.ok) throw new Error('Invalid credentials');
        unlockPortal(await res.json());
      } catch (err) {
        statusBox.innerHTML = `<div class="alert alert-danger">${DOSApi.escapeHtml(err.message)}</div>`;
      }
    });

    demoBtn?.addEventListener('click', () => {
      unlockPortal(DEMO_STUDENT);
    });

    logoutBtn?.addEventListener('click', () => {
      document.getElementById('studentAuthGate').style.display = 'block';
      document.getElementById('studentPortalShell').style.display = 'none';
    });
  }

  function unlockPortal(profile) {
    document.getElementById('studentAuthGate').style.display = 'none';
    document.getElementById('studentPortalShell').style.display = 'grid';
    document.getElementById('studentHeaderName').textContent = profile.fullName;
    renderProfile(profile);
  }

  function renderProfile(profile) {
    const box = document.getElementById('studentProfileCard');
    if (box) {
      box.innerHTML = `
        <div class="grid grid-2">
          <div><strong>Student ID:</strong> ${DOSApi.escapeHtml(profile.studentId)}</div>
          <div><strong>Full Name:</strong> ${DOSApi.escapeHtml(profile.fullName)}</div>
          <div><strong>Email:</strong> ${DOSApi.escapeHtml(profile.email)}</div>
          <div><strong>Mobile:</strong> ${DOSApi.escapeHtml(profile.mobile)}</div>
          <div><strong>Assigned Shift:</strong> ${DOSApi.escapeHtml(profile.batch)}</div>
          <div><strong>Role:</strong> <span class="badge badge-green">Student (RBAC Verified)</span></div>
        </div>
      `;
    }

    const coursesBox = document.getElementById('studentEnrolledCourses');
    if (coursesBox && profile.enrolledCourses) {
      coursesBox.innerHTML = profile.enrolledCourses
        .map(
          (c) => `
          <div class="card card-static">
            <div class="flex-between mb-1">
              <h3 style="font-size:1.05rem;font-weight:700;color:var(--navy-900);">${DOSApi.escapeHtml(c.title)}</h3>
              <span class="badge badge-green">${DOSApi.escapeHtml(c.status)}</span>
            </div>
            <p class="text-sm text-muted mb-2">Schedule: ${DOSApi.escapeHtml(c.schedule)}</p>
            <div class="flex-between text-sm mb-1"><span>Completion Progress</span><strong>${c.progress}%</strong></div>
            <div style="height:10px;background:var(--slate-200);border-radius:999px;overflow:hidden;">
              <div style="height:100%;width:${c.progress}%;background:var(--green-600);"></div>
            </div>
          </div>
        `
        )
        .join('');
    }
  }

  async function loadStudentModules() {
    const [siteContent, notices] = await Promise.all([
      DOSApi.loadData('siteContent', 'site-content.json', 'dos_override_site_content'),
      DOSApi.loadData('notices', 'notices.json', 'dos_override_notices')
    ]);

    // Mock Test History & Results
    const history = DOSApi.getLocalCollection('dos_mock_test_history', [
      {
        testTitle: 'NFRS Accounting, VAT & Tally Prime Set A',
        category: 'Accounting',
        totalMarks: 10,
        maxMarks: 12,
        percentage: 83,
        passed: true,
        date: '2026-12-04'
      }
    ]);

    const historyBody = document.getElementById('studentTestHistoryBody');
    if (historyBody) {
      historyBody.innerHTML = history
        .map(
          (h) => `
          <tr>
            <td>${DOSApi.escapeHtml(h.testTitle)}</td>
            <td>${DOSApi.escapeHtml(h.category)}</td>
            <td>${h.totalMarks}/${h.maxMarks} (${h.percentage}%)</td>
            <td><span class="badge ${h.passed ? 'badge-green' : 'badge-orange'}">${h.passed ? 'PASS' : 'PRACTICE'}</span></td>
            <td>${DOSApi.escapeHtml(h.date)}</td>
          </tr>
        `
        )
        .join('');
    }

    // Downloadable Study Materials
    const resGrid = document.getElementById('studentResourcesGrid');
    if (resGrid && siteContent.studentResources) {
      resGrid.innerHTML = siteContent.studentResources
        .map(
          (r, idx) => `
          <div class="card card-static">
            <span class="badge badge-navy mb-2">${DOSApi.escapeHtml(r.category)}</span>
            <h3 style="font-size:1.05rem;font-weight:700;color:var(--navy-900);margin-bottom:6px;">${DOSApi.escapeHtml(r.title)}</h3>
            <p class="text-sm text-muted mb-2">${DOSApi.escapeHtml(r.summary)}</p>
            <div class="flex-between">
              <span class="text-sm text-muted">${DOSApi.escapeHtml(r.format)} &bull; ${DOSApi.escapeHtml(r.size)}</span>
              <button type="button" class="btn btn-sm btn-primary" data-download-resource="${idx}">Download Study Note</button>
            </div>
          </div>
        `
        )
        .join('');

      resGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-download-resource]');
        if (!btn) return;
        const item = siteContent.studentResources[Number(btn.getAttribute('data-download-resource'))];
        if (!item) return;
        const textContent = `DOS MULTI SERVICES PVT. LTD. - STUDY RESOURCE\nTitle: ${item.title}\nCategory: ${item.category}\nSummary: ${item.summary}\nCampus: Butwal-8, Milanchowk | www.dosnpl.com\n`;
        const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
        a.click();
        URL.revokeObjectURL(url);
      });
    }

    // Notices
    const noticesBox = document.getElementById('studentNoticesList');
    if (noticesBox) {
      noticesBox.innerHTML = notices
        .map(
          (n) => `
          <div class="notice-item mb-2">
            <div>
              <span class="badge badge-green mb-1">${DOSApi.escapeHtml(n.category)}</span>
              <h4 style="font-weight:700;color:var(--navy-900);">${DOSApi.escapeHtml(n.title)}</h4>
              <p class="text-sm text-muted">${DOSApi.escapeHtml(n.description)} (${DOSApi.escapeHtml(n.timing)})</p>
            </div>
            <span class="notice-date">${DOSApi.escapeHtml(n.date)}</span>
          </div>
        `
        )
        .join('');
    }
  }
})();
