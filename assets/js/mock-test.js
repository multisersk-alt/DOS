/**
 * ============================================================================
 * DOS MULTI SERVICES PVT. LTD. - Dynamic Online Mock Examination Engine
 * ============================================================================
 * Features:
 * - Loads categories, test sets & question banks dynamically from JSON / API
 * - Supports randomization of questions and answer options
 * - Countdown timer with auto-submit on expiry
 * - Question palette with answered/unanswered/current state indicators
 * - Audio listening playback (HTML5 audio file + Web Speech Synthesis fallback)
 * - SVG/Image visual question support
 * - Subject-wise breakdown, answer review with explanations, history & leaderboard
 */

(function () {
  'use strict';

  const state = {
    bank: null,
    selectedCategoryId: 'all',
    activeTest: null,
    activeQuestions: [],
    currentIndex: 0,
    answers: {}, // { questionIndex: selectedOptionIndex }
    student: { name: '', mobile: '' },
    timerSeconds: 0,
    timerInterval: null,
    startedAt: null
  };

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      state.bank = await DOSApi.loadData('questions', 'questions.json', 'dos_override_questions');
      const params = new URLSearchParams(window.location.search);
      const preCat = params.get('category');
      if (preCat) state.selectedCategoryId = preCat;

      renderCategories();
      renderTestCards();
      renderHistoryAndLeaderboard();
      bindEvents();
    } catch (err) {
      console.error(err);
      const container = document.getElementById('testCatalogGrid');
      if (container) {
        container.innerHTML = `<div class="alert alert-danger">Unable to load question bank JSON. Ensure you are running on an HTTP server (not raw file://).</div>`;
      }
    }
  });

  function bindEvents() {
    document.getElementById('examCategoriesBar')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.selectedCategoryId = btn.getAttribute('data-cat');
      renderCategories();
      renderTestCards();
    });

    document.getElementById('testCatalogGrid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-select-test]');
      if (!btn) return;
      openInstructionsModal(btn.getAttribute('data-select-test'));
    });

    document.getElementById('startExamForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      beginExamination();
    });

    document.getElementById('prevQuestionBtn')?.addEventListener('click', () => navigateQuestion(-1));
    document.getElementById('nextQuestionBtn')?.addEventListener('click', () => navigateQuestion(1));
    document.getElementById('clearAnswerBtn')?.addEventListener('click', clearCurrentAnswer);
    document.getElementById('submitExamBtn')?.addEventListener('click', confirmSubmitExam);
    document.getElementById('confirmFinalSubmitBtn')?.addEventListener('click', () => {
      document.getElementById('submitConfirmModal')?.classList.remove('open');
      finishExamination(false);
    });
    document.getElementById('restartExamBtn')?.addEventListener('click', () => {
      if (state.activeTest) openInstructionsModal(state.activeTest.id);
    });
    document.getElementById('backToTestsBtn')?.addEventListener('click', () => {
      showScreen('catalogScreen');
      renderHistoryAndLeaderboard();
    });

    document.getElementById('closeIntroModalBtn')?.addEventListener('click', () => {
      document.getElementById('examIntroModal')?.classList.remove('open');
    });
    document.getElementById('cancelSubmitModalBtn')?.addEventListener('click', () => {
      document.getElementById('submitConfirmModal')?.classList.remove('open');
    });
  }

  function showScreen(screenId) {
    ['catalogScreen', 'examScreen', 'resultScreen'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = id === screenId ? 'block' : 'none';
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderCategories() {
    const bar = document.getElementById('examCategoriesBar');
    if (!bar || !state.bank) return;
    const cats = [{ id: 'all', shortName: 'All 11 Categories' }, ...(state.bank.categories || [])];
    bar.innerHTML = cats
      .map(
        (c) => `
        <button type="button" class="filter-pill ${state.selectedCategoryId === c.id ? 'active' : ''}" data-cat="${DOSApi.escapeHtml(c.id)}">
          ${DOSApi.escapeHtml(c.shortName || c.name)}
        </button>
      `
      )
      .join('');
  }

  function renderTestCards() {
    const grid = document.getElementById('testCatalogGrid');
    if (!grid || !state.bank) return;

    const tests = (state.bank.tests || []).filter((t) => {
      if (t.published === false) return false;
      return state.selectedCategoryId === 'all' || t.categoryId === state.selectedCategoryId;
    });

    if (!tests.length) {
      grid.innerHTML = `<div class="alert alert-info">No published mock tests found in this category yet.</div>`;
      return;
    }

    grid.innerHTML = tests
      .map((t) => {
        const cat = state.bank.categories.find((c) => c.id === t.categoryId);
        const totalMarks = (t.questions?.length || 0) * (t.marksPerQuestion || 1);
        return `
        <article class="card">
          <div class="flex-between mb-2">
            <span class="badge badge-navy">${DOSApi.escapeHtml(cat ? cat.shortName : t.categoryId)}</span>
            <span class="badge badge-green">${t.durationMinutes} Mins</span>
          </div>
          <h3 style="font-size:1.1rem;font-weight:700;color:var(--navy-900);margin-bottom:8px;">${DOSApi.escapeHtml(t.title)}</h3>
          <p class="text-sm text-muted mb-2">${DOSApi.escapeHtml(t.instructions || '')}</p>
          <div class="text-sm mb-3" style="display:flex;gap:14px;flex-wrap:wrap;color:var(--slate-700);">
            <span>Questions: <strong>${t.questions?.length || 0}</strong></span>
            <span>Total Marks: <strong>${totalMarks}</strong></span>
            <span>Pass: <strong>${t.passingPercentage}%</strong></span>
          </div>
          <button type="button" class="btn btn-sm btn-accent" data-select-test="${DOSApi.escapeHtml(t.id)}">Start Mock Test</button>
        </article>
      `;
      })
      .join('');
  }

  function openInstructionsModal(testId) {
    const test = state.bank.tests.find((t) => t.id === testId);
    if (!test) return;
    state.activeTest = test;

    document.getElementById('introTestTitle').textContent = test.title;
    document.getElementById('introTestInstructions').textContent = test.instructions;
    document.getElementById('introTestMeta').innerHTML = `
      <span class="badge badge-navy">Questions: ${test.questions.length}</span>
      <span class="badge badge-green">Duration: ${test.durationMinutes} Minutes</span>
      <span class="badge badge-orange">Pass Mark: ${test.passingPercentage}%</span>
      <span class="badge badge-slate">Marks/Q: ${test.marksPerQuestion || 1}</span>
    `;
    document.getElementById('examIntroModal').classList.add('open');
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function beginExamination() {
    const nameInput = document.getElementById('examStudentName');
    const mobileInput = document.getElementById('examStudentMobile');
    const errEl = document.getElementById('introNameError');
    const studentName = (nameInput?.value || '').trim();
    if (studentName.length < 2) {
      if (errEl) errEl.textContent = 'Please enter your full name before starting.';
      return;
    }
    if (errEl) errEl.textContent = '';

    const randomizeQs = document.getElementById('optRandomQuestions')?.checked;
    const randomizeOpts = document.getElementById('optRandomOptions')?.checked;

    state.student = { name: studentName, mobile: (mobileInput?.value || '').trim() };
    state.answers = {};
    state.currentIndex = 0;
    state.startedAt = new Date();

    let prepared = state.activeTest.questions.map((q) => ({ ...q, options: [...q.options] }));
    if (randomizeQs) prepared = shuffleArray(prepared);

    if (randomizeOpts) {
      prepared = prepared.map((q) => {
        const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
        const shuffled = shuffleArray(indexed);
        return {
          ...q,
          options: shuffled.map((o) => o.text),
          correctIndex: shuffled.findIndex((o) => o.isCorrect)
        };
      });
    }

    state.activeQuestions = prepared;
    state.timerSeconds = (state.activeTest.durationMinutes || 10) * 60;

    document.getElementById('examIntroModal').classList.remove('open');
    document.getElementById('activeExamTitle').textContent = state.activeTest.title;
    document.getElementById('activeStudentLabel').textContent = `Candidate: ${state.student.name}`;

    showScreen('examScreen');
    renderQuestion();
    renderPalette();
    startTimer();
  }

  function startTimer() {
    clearInterval(state.timerInterval);
    updateTimerDisplay();
    state.timerInterval = setInterval(() => {
      state.timerSeconds -= 1;
      updateTimerDisplay();
      if (state.timerSeconds <= 0) {
        clearInterval(state.timerInterval);
        finishExamination(true);
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    const timerEl = document.getElementById('examCountdown');
    if (!timerEl) return;
    const mins = Math.floor(Math.max(0, state.timerSeconds) / 60);
    const secs = Math.max(0, state.timerSeconds) % 60;
    timerEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    timerEl.classList.toggle('warning', state.timerSeconds <= 120);
  }

  function renderQuestion() {
    const q = state.activeQuestions[state.currentIndex];
    if (!q) return;

    document.getElementById('questionCounter').textContent = `Question ${state.currentIndex + 1} of ${state.activeQuestions.length}`;
    document.getElementById('questionSubjectBadge').textContent = q.subject || 'General';
    document.getElementById('questionPrompt').textContent = q.question;

    // Optional Visual / Chart / Image
    const mediaBox = document.getElementById('questionMediaBox');
    mediaBox.innerHTML = '';
    if (q.svgVisual) {
      mediaBox.innerHTML = `<div class="mb-2">${q.svgVisual}</div>`;
    }
    if (q.imageUrl) {
      mediaBox.innerHTML += `<img src="${DOSApi.escapeHtml(q.imageUrl)}" alt="Question visual" style="max-height:240px;border-radius:8px;border:1px solid var(--slate-200);margin-bottom:12px;">`;
    }

    // Optional Listening Audio Player (File OR Web Speech Synthesis)
    if (q.audioUrl || q.audioText) {
      const audioCard = document.createElement('div');
      audioCard.className = 'alert alert-info';
      audioCard.innerHTML = `
        <div class="flex-between">
          <strong>&#127911; ${DOSApi.escapeHtml(q.audioLabel || 'Listening Audio Question')}</strong>
          <div class="flex-center">
            ${q.audioUrl ? `<audio controls src="${DOSApi.escapeHtml(q.audioUrl)}" style="height:34px;"></audio>` : ''}
            ${q.audioText ? `<button type="button" class="btn btn-sm btn-primary" id="playSpeechBtn">&#9654; Play Listening Audio</button>` : ''}
          </div>
        </div>
      `;
      mediaBox.appendChild(audioCard);

      const playBtn = audioCard.querySelector('#playSpeechBtn');
      if (playBtn && q.audioText) {
        playBtn.addEventListener('click', () => playListeningAudio(q.audioText, q.audioLang || 'ko-KR', playBtn));
      }
    }

    // Options A, B, C, D
    const letters = ['A', 'B', 'C', 'D'];
    const selected = state.answers[state.currentIndex];
    const optContainer = document.getElementById('questionOptions');
    optContainer.innerHTML = q.options
      .map(
        (opt, idx) => `
        <button type="button" class="option-btn ${selected === idx ? 'selected' : ''}" data-opt-idx="${idx}">
          <span class="option-key">${letters[idx] || idx + 1}</span>
          <span>${DOSApi.escapeHtml(opt)}</span>
        </button>
      `
      )
      .join('');

    optContainer.querySelectorAll('.option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.answers[state.currentIndex] = Number(btn.getAttribute('data-opt-idx'));
        renderQuestion();
        renderPalette();
      });
    });

    const prevBtn = document.getElementById('prevQuestionBtn');
    const nextBtn = document.getElementById('nextQuestionBtn');
    if (prevBtn) prevBtn.disabled = state.currentIndex === 0;
    if (nextBtn) nextBtn.disabled = state.currentIndex === state.activeQuestions.length - 1;
  }

  function playListeningAudio(text, lang, btn) {
    if (!('speechSynthesis' in window)) {
      alert(`Audio Transcript: ${text}`);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    btn.textContent = 'Playing...';
    utterance.onend = () => {
      btn.innerHTML = '&#9654; Replay Listening Audio';
    };
    utterance.onerror = () => {
      btn.innerHTML = '&#9654; Play Listening Audio';
    };
    window.speechSynthesis.speak(utterance);
  }

  function clearCurrentAnswer() {
    delete state.answers[state.currentIndex];
    renderQuestion();
    renderPalette();
  }

  function navigateQuestion(delta) {
    const next = state.currentIndex + delta;
    if (next < 0 || next >= state.activeQuestions.length) return;
    state.currentIndex = next;
    renderQuestion();
    renderPalette();
  }

  function renderPalette() {
    const palette = document.getElementById('questionPalette');
    const stats = document.getElementById('paletteStats');
    if (!palette) return;

    const answeredCount = Object.keys(state.answers).length;
    const total = state.activeQuestions.length;
    if (stats) {
      stats.textContent = `Answered: ${answeredCount} / ${total} | Unanswered: ${total - answeredCount}`;
    }

    palette.innerHTML = state.activeQuestions
      .map((_, idx) => {
        const isAnswered = state.answers[idx] !== undefined;
        const isCurrent = idx === state.currentIndex;
        return `<button type="button" class="palette-btn ${isAnswered ? 'answered' : ''} ${isCurrent ? 'current' : ''}" data-jump="${idx}">${idx + 1}</button>`;
      })
      .join('');

    palette.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.currentIndex = Number(btn.getAttribute('data-jump'));
        renderQuestion();
        renderPalette();
      });
    });
  }

  function confirmSubmitExam() {
    const total = state.activeQuestions.length;
    const answered = Object.keys(state.answers).length;
    const unanswered = total - answered;
    document.getElementById('submitConfirmSummary').innerHTML = `
      You have answered <strong>${answered}</strong> out of <strong>${total}</strong> questions.
      ${unanswered > 0 ? `<span class="text-orange fw-bold">${unanswered} question(s) remain unanswered.</span>` : 'All questions answered!'}
      Are you sure you want to submit your examination now?
    `;
    document.getElementById('submitConfirmModal').classList.add('open');
  }

  async function finishExamination(isAutoSubmit) {
    clearInterval(state.timerInterval);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();

    const total = state.activeQuestions.length;
    const marksPerQ = state.activeTest.marksPerQuestion || 1;
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const subjectStats = {};

    state.activeQuestions.forEach((q, idx) => {
      const subj = q.subject || 'General';
      if (!subjectStats[subj]) subjectStats[subj] = { total: 0, correct: 0 };
      subjectStats[subj].total += 1;

      const userAns = state.answers[idx];
      if (userAns === undefined) {
        unanswered += 1;
      } else if (userAns === q.correctIndex) {
        correct += 1;
        subjectStats[subj].correct += 1;
      } else {
        incorrect += 1;
      }
    });

    const totalMarks = correct * marksPerQ;
    const maxMarks = total * marksPerQ;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    const passed = percentage >= (state.activeTest.passingPercentage || 50);

    // Save to History + Backend API hook
    const catObj = state.bank.categories.find((c) => c.id === state.activeTest.categoryId);
    const resultRecord = {
      testId: state.activeTest.id,
      testTitle: state.activeTest.title,
      category: catObj ? catObj.shortName : state.activeTest.categoryId,
      studentName: state.student.name,
      studentMobile: state.student.mobile,
      totalQuestions: total,
      correct,
      incorrect,
      unanswered,
      totalMarks,
      maxMarks,
      percentage,
      passed,
      autoSubmitted: isAutoSubmit,
      date: new Date().toISOString().slice(0, 10)
    };

    await DOSApi.submitRecord('submitExam', resultRecord, 'dos_mock_test_history');

    // Render Result Screen
    showScreen('resultScreen');

    document.getElementById('resultBanner').innerHTML = `
      <div class="alert ${passed ? 'alert-success' : 'alert-warning'}">
        <div class="flex-between">
          <div>
            <span class="badge ${passed ? 'badge-green' : 'badge-orange'} mb-1">${passed ? 'PASS' : 'NEEDS MORE PRACTICE'}</span>
            <h2 style="font-size:1.5rem;font-weight:800;color:var(--navy-900);">${DOSApi.escapeHtml(state.activeTest.title)}</h2>
            <p class="text-sm">Candidate: <strong>${DOSApi.escapeHtml(state.student.name)}</strong> ${isAutoSubmit ? '(Auto-submitted when timer expired)' : ''}</p>
          </div>
          <div style="text-align:right;">
            <div style="font-size:2.2rem;font-weight:800;color:${passed ? 'var(--green-700)' : 'var(--orange-600)'};">${percentage}%</div>
            <div class="text-sm fw-bold">Pass Threshold: ${state.activeTest.passingPercentage}%</div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('resultSummaryCards').innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Total Questions</div><div class="kpi-value">${total}</div></div>
      <div class="kpi-card"><div class="kpi-label">Correct Answers</div><div class="kpi-value" style="color:var(--green-700);">${correct}</div></div>
      <div class="kpi-card"><div class="kpi-label">Incorrect / Unanswered</div><div class="kpi-value" style="color:var(--orange-600);">${incorrect} / ${unanswered}</div></div>
      <div class="kpi-card"><div class="kpi-label">Total Score</div><div class="kpi-value">${totalMarks} / ${maxMarks}</div></div>
    `;

    // Subject-wise Performance Analysis
    document.getElementById('subjectPerformanceBox').innerHTML = Object.entries(subjectStats)
      .map(([subj, data]) => {
        const pct = Math.round((data.correct / data.total) * 100);
        return `
        <div style="margin-bottom:12px;">
          <div class="flex-between text-sm mb-1">
            <strong>${DOSApi.escapeHtml(subj)}</strong>
            <span>${data.correct}/${data.total} (${pct}%)</span>
          </div>
          <div style="height:10px;background:var(--slate-200);border-radius:999px;overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:${pct >= 60 ? 'var(--green-600)' : 'var(--orange-500)'};"></div>
          </div>
        </div>
      `;
      })
      .join('');

    // Detailed Answer Review
    document.getElementById('detailedReviewList').innerHTML = state.activeQuestions
      .map((q, idx) => {
        const userAns = state.answers[idx];
        const isCorrect = userAns === q.correctIndex;
        const statusBadge =
          userAns === undefined
            ? '<span class="badge badge-slate">Unanswered</span>'
            : isCorrect
              ? '<span class="badge badge-green">Correct</span>'
              : '<span class="badge badge-red">Incorrect</span>';

        return `
        <div class="card card-static mb-2" style="border-left:4px solid ${isCorrect ? 'var(--green-600)' : userAns === undefined ? 'var(--slate-400)' : 'var(--danger)'};">
          <div class="flex-between mb-1">
            <strong>Q${idx + 1}. ${DOSApi.escapeHtml(q.subject || '')}</strong>
            ${statusBadge}
          </div>
          <p class="fw-bold mb-2">${DOSApi.escapeHtml(q.question)}</p>
          <p class="text-sm mb-1">Your Answer: <strong>${userAns !== undefined ? DOSApi.escapeHtml(q.options[userAns]) : 'Not answered'}</strong></p>
          <p class="text-sm text-green mb-2">Correct Answer: <strong>${DOSApi.escapeHtml(q.options[q.correctIndex])}</strong></p>
          <div class="text-sm text-muted" style="background:var(--slate-50);padding:10px 12px;border-radius:6px;">
            <strong>Explanation:</strong> ${DOSApi.escapeHtml(q.explanation || 'Refer to standard class notes.')}
          </div>
        </div>
      `;
      })
      .join('');
  }

  function renderHistoryAndLeaderboard() {
    const history = DOSApi.getLocalCollection('dos_mock_test_history', []);
    const historyBody = document.getElementById('mockTestHistoryBody');
    if (historyBody) {
      if (!history.length) {
        historyBody.innerHTML = `<tr><td colspan="5" class="text-muted">No practice attempts recorded on this device yet. Take any mock test above!</td></tr>`;
      } else {
        historyBody.innerHTML = history
          .slice(0, 10)
          .map(
            (h) => `
            <tr>
              <td>${DOSApi.escapeHtml(h.studentName)}</td>
              <td>${DOSApi.escapeHtml(h.testTitle)}</td>
              <td>${h.totalMarks}/${h.maxMarks} (${h.percentage}%)</td>
              <td><span class="badge ${h.passed ? 'badge-green' : 'badge-orange'}">${h.passed ? 'PASS' : 'PRACTICE'}</span></td>
              <td>${DOSApi.escapeHtml(h.date)}</td>
            </tr>
          `
          )
          .join('');
      }
    }

    const lbBody = document.getElementById('mockLeaderboardBody');
    if (lbBody && state.bank) {
      const combined = [
        ...(state.bank.sampleLeaderboard || []),
        ...history.map((h) => ({ name: h.studentName, category: h.category, score: h.percentage, date: h.date }))
      ]
        .sort((a, b) => b.score - a.score)
        .slice(0, 8);

      lbBody.innerHTML = combined
        .map(
          (row, idx) => `
          <tr>
            <td><strong>#${idx + 1}</strong></td>
            <td>${DOSApi.escapeHtml(row.name)}</td>
            <td>${DOSApi.escapeHtml(row.category)}</td>
            <td><span class="badge badge-navy">${row.score}%</span></td>
            <td>${DOSApi.escapeHtml(row.date)}</td>
          </tr>
        `
        )
        .join('');
    }
  }
})();
