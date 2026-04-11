// 入口模块：校验数据与 DOM，初始化视图，绑定事件。

import { state, REQUIRED_ELEMENT_IDS } from './state.js';
import { showFatalError, trapFocus } from './a11y.js';
import { loadTheme, toggleTheme } from './theme.js';
import { loadProgress } from './progress.js';
import {
  showModuleView, showSummary, hideSummary, prevModule, nextModule, showCompleteView
} from './render.js';
import {
  showQuizView, selectOption, submitAnswer, nextQuestion, reviewModules
} from './quiz.js';

function toCamel(id) {
  return id.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); });
}

function collectElements() {
  const out = {};
  const missing = [];
  REQUIRED_ELEMENT_IDS.forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) missing.push(id);
    out[toCamel(id)] = el;
  });
  return { elements: out, missing: missing };
}

function init() {
  const data = window.LESSON_DATA;
  if (!data || typeof data !== 'object' || !Array.isArray(data.modules) || data.modules.length === 0) {
    console.error('[learn-mode] LESSON_DATA missing or invalid', data);
    showFatalError('课程数据未正确加载，请刷新页面重试。');
    return;
  }
  if (!Array.isArray(data.quiz) || data.quiz.length === 0) {
    console.error('[learn-mode] LESSON_DATA.quiz missing', data);
    showFatalError('测验数据缺失，请检查课程配置。');
    return;
  }

  const collected = collectElements();
  if (collected.missing.length) {
    console.error('[learn-mode] missing DOM elements:', collected.missing);
    showFatalError('页面结构不完整，缺少：' + collected.missing.join(', '));
    return;
  }

  state.lessonData = data;
  state.elements = collected.elements;
  state.progress = loadProgress();
  state.currentModuleIndex = state.progress.currentModule || 0;

  if (state.progress.completed) {
    showCompleteView();
  } else if (state.progress.quizStarted) {
    state.currentQuizIndex = state.progress.currentQuiz || 0;
    state.quizResults = Array.isArray(state.progress.quizResults)
      ? state.progress.quizResults.slice()
      : [];
    showQuizView();
  } else {
    showModuleView();
  }

  bindEvents();
}

function bindEvents() {
  const els = state.elements;
  els.btnPrev.addEventListener('click', prevModule);
  els.btnSummary.addEventListener('click', showSummary);
  els.btnNext.addEventListener('click', nextModule);
  els.btnCloseSummary.addEventListener('click', hideSummary);

  els.summaryOverlay.addEventListener('click', function (e) {
    if (e.target === els.summaryOverlay) hideSummary();
  });
  els.summaryOverlay.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      hideSummary();
    } else if (e.key === 'Tab') {
      trapFocus(e, els.summaryOverlay);
    }
  });

  els.btnSubmitAnswer.addEventListener('click', submitAnswer);
  els.btnNextQuestion.addEventListener('click', nextQuestion);
  els.btnReviewModules.addEventListener('click', reviewModules);

  // 事件委托：整个 quiz-options 容器只挂一个 listener。
  els.quizOptions.addEventListener('click', function (e) {
    const opt = e.target.closest('.quiz-option');
    if (!opt || !els.quizOptions.contains(opt) || opt.classList.contains('disabled')) return;
    const idx = Number(opt.dataset.index);
    if (!Number.isNaN(idx)) selectOption(idx);
  });

  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
    loadTheme();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
