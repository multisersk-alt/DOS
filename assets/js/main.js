/**
 * ============================================================================
 * DOS MULTI SERVICES PVT. LTD. - Global UI, Navigation, Logo & Shared Logic
 * ============================================================================
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    initCustomBrandLogo();
    initMobileMenu();
    initDropdownAccessibility();
    initAccordions();
    initRevealAnimations();
    initQuickInquiryModal();
    highlightActiveNav();
    checkFileProtocolWarning();
  });

  /**
   * Allows Admin to preview an uploaded custom DOS logo stored in LocalStorage
   * (In production, this reads from /api/v1/site-content media URL)
   */
  function initCustomBrandLogo() {
    const savedLogo = localStorage.getItem('dos_custom_logo_url');
    if (!savedLogo) return;
    document.querySelectorAll('.brand-logo-slot').forEach((slot) => {
      slot.innerHTML = `<img src="${DOSApi.escapeHtml(savedLogo)}" alt="DOS Multi Services Pvt. Ltd. Logo">`;
    });
  }

  function initMobileMenu() {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const mainNav = document.getElementById('mainNav');
    if (!menuBtn || !mainNav) return;

    menuBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.innerHTML = isOpen ? '&#10005;' : '&#9776;';
    });

    // Mobile dropdown toggles
    mainNav.querySelectorAll('.nav-item.has-dropdown > .nav-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        if (window.innerWidth <= 980) {
          e.preventDefault();
          const parent = link.parentElement;
          parent.classList.toggle('open');
        }
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 980 && mainNav.classList.contains('open')) {
        if (!mainNav.contains(e.target) && !menuBtn.contains(e.target)) {
          mainNav.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
          menuBtn.innerHTML = '&#9776;';
        }
      }
    });
  }

  function initDropdownAccessibility() {
    document.querySelectorAll('.nav-item.has-dropdown').forEach((item) => {
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          item.classList.remove('open');
          const link = item.querySelector('.nav-link');
          if (link) link.focus();
        }
      });
    });
  }

  function initAccordions() {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.accordion-trigger');
      if (!trigger) return;
      const item = trigger.closest('.accordion-item');
      if (!item) return;
      const expanded = item.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(expanded));
      const icon = trigger.querySelector('.acc-icon');
      if (icon) icon.textContent = expanded ? '−' : '+';
    });
  }

  function initRevealAnimations() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    items.forEach((el) => observer.observe(el));
  }

  function highlightActiveNav() {
    const currentFile = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.main-nav a.nav-link, .main-nav a.dropdown-link').forEach((link) => {
      const href = link.getAttribute('href');
      if (href === currentFile) {
        link.classList.add('active');
        const parentItem = link.closest('.nav-item.has-dropdown');
        if (parentItem) {
          parentItem.querySelector('.nav-link')?.classList.add('active');
        }
      }
    });
  }

  /**
   * Shared Inquiry Modal (triggered from "Apply Now" or course/service inquiry buttons)
   */
  function initQuickInquiryModal() {
    const modal = document.getElementById('applyModal');
    if (!modal) return;

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-apply]');
      if (trigger) {
        e.preventDefault();
        const presetCourse = trigger.getAttribute('data-course') || '';
        openApplyModal(presetCourse);
      }
      if (e.target.closest('[data-close-modal]') || e.target === modal) {
        modal.classList.remove('open');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        modal.classList.remove('open');
      }
    });
  }

  window.openApplyModal = function (courseName = '') {
    const modal = document.getElementById('applyModal');
    if (!modal) {
      window.location.href = `${DOSApi.getRootPrefix()}contact.html#inquiryForm`;
      return;
    }
    const select = modal.querySelector('select[name="course"]');
    if (select && courseName) {
      const match = Array.from(select.options).find(
        (opt) => opt.value.toLowerCase() === courseName.toLowerCase() || opt.text.toLowerCase().includes(courseName.toLowerCase())
      );
      if (match) {
        select.value = match.value;
      } else {
        const opt = document.createElement('option');
        opt.value = courseName;
        opt.textContent = courseName;
        select.appendChild(opt);
        select.value = courseName;
      }
    }
    modal.classList.add('open');
  };

  /**
   * Helpful notice if user opens HTML directly via file:// where browser blocks fetch()
   */
  function checkFileProtocolWarning() {
    if (window.location.protocol !== 'file:') return;
    const banner = document.createElement('div');
    banner.style.cssText =
      'background:#fff7ed;border-bottom:2px solid #ea580c;color:#9a3412;padding:10px 18px;font-size:0.88rem;text-align:center;font-weight:600;';
    banner.innerHTML =
      'Local File Mode Detected (file://): Dynamic JSON courses & mock tests require HTTP serving. Run <code>start-local.ps1</code> or VS Code Live Server for full dynamic functionality.';
    document.body.prepend(banner);
  }
})();
