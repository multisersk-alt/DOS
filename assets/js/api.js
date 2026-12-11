/**
 * ============================================================================
 * DOS MULTI SERVICES PVT. LTD. - Data & Backend REST API Integration Layer
 * ============================================================================
 * Architecture Note:
 * - Static JSON files under /data/*.json provide fast, CMS-ready initial data.
 * - LocalStorage is used ONLY for non-sensitive client-side preview state
 *   (mock test history, practice drafts, UI preview edits in demo mode).
 * - Production authentication, role-based access control (RBAC), student records,
 *   official exam results, and CMS mutations MUST connect to a secure server-side
 *   REST API over HTTPS using HttpOnly cookies or short-lived JWTs.
 * - NEVER store passwords or secret API keys in LocalStorage or frontend JS.
 */

(function (global) {
  'use strict';

  const API_CONFIG = {
    // Configure your production backend URL here (e.g. 'https://api.dosnpl.com/v1')
    baseUrl: null,
    useRemoteApi: false,
    endpoints: {
      authLogin: '/auth/login',
      authLogout: '/auth/logout',
      authMe: '/auth/me',
      courses: '/courses',
      questions: '/mock-tests/questions',
      mockTests: '/mock-tests',
      submitExam: '/mock-tests/submissions',
      results: '/mock-tests/results',
      registrations: '/admissions/registrations',
      contacts: '/contact/inquiries',
      notices: '/notices',
      blog: '/blog/posts',
      gallery: '/gallery/items',
      jobs: '/jobs/vacancies',
      siteContent: '/site-content',
      uploadMedia: '/admin/media/upload'
    }
  };

  /**
   * Resolve base path cleanly for root pages vs /student/ or /admin/ subfolders
   */
  function getRootPrefix() {
    const path = window.location.pathname.replace(/\\/g, '/');
    if (path.includes('/student/') || path.includes('/admin/')) {
      return '../';
    }
    return '';
  }

  /**
   * Safe HTML escaping to prevent XSS when rendering dynamic JSON/user data
   */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Fetch JSON from backend REST API if enabled, otherwise from local /data/*.json
   * Also merges non-sensitive Admin Demo overrides stored in LocalStorage when in static mode.
   */
  async function loadData(resourceKey, jsonFileName, localOverrideKey = null) {
    const prefix = getRootPrefix();

    // Check local demo override first if explicitly stored by Admin Demo Panel
    if (localOverrideKey) {
      try {
        const cached = localStorage.getItem(localOverrideKey);
        if (cached) {
          return JSON.parse(cached);
        }
      } catch (err) {
        console.warn('Local override parse skipped:', err);
      }
    }

    if (API_CONFIG.useRemoteApi && API_CONFIG.baseUrl && API_CONFIG.endpoints[resourceKey]) {
      const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints[resourceKey]}`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Accept': 'application/json' }
      });
      if (!response.ok) {
        throw new Error(`API Error (${response.status}) loading ${resourceKey}`);
      }
      return response.json();
    }

    const url = `${prefix}data/${jsonFileName}`;
    const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url} (${response.status})`);
    }
    return response.json();
  }

  /**
   * Submit a mutation payload (e.g. registration, contact inquiry, exam result)
   * Uses REST POST when backend is connected; stores non-sensitive client preview record otherwise.
   */
  async function submitRecord(endpointKey, payload, localCollectionKey) {
    if (API_CONFIG.useRemoteApi && API_CONFIG.baseUrl && API_CONFIG.endpoints[endpointKey]) {
      const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints[endpointKey]}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `API Error (${response.status})`);
      }
      return { mode: 'api', data: await response.json() };
    }

    // Client-side LocalStorage preview queue (NOT a secure production database)
    const record = {
      ...payload,
      id: payload.id || `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      submittedAt: new Date().toISOString(),
      syncStatus: 'pending-backend-api'
    };

    try {
      const existing = JSON.parse(localStorage.getItem(localCollectionKey) || '[]');
      existing.unshift(record);
      localStorage.setItem(localCollectionKey, JSON.stringify(existing.slice(0, 200)));
    } catch (err) {
      console.error('LocalStorage write failed:', err);
    }

    return { mode: 'local-preview', data: record };
  }

  function getLocalCollection(key, fallback = []) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveLocalCollection(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  global.DOSApi = {
    config: API_CONFIG,
    getRootPrefix,
    escapeHtml,
    loadData,
    submitRecord,
    getLocalCollection,
    saveLocalCollection
  };
})(window);
