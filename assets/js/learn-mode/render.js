// 模块视图渲染 + 大纲弹窗 + 完成视图 + 模块导航。

import { state } from './state.js';
import { saveProgress, updateProgress } from './progress.js';
import { scheduleScrollTop } from './scroll.js';
import { getFocusable } from './a11y.js';
import { showQuizView } from './quiz.js';

export function showModuleView() {
  state.elements.moduleView.classList.remove('hidden');
  state.elements.quizView.classList.add('hidden');
  state.elements.completeView.classList.add('hidden');
  renderModule();
  updateProgress();
}

export function renderModule() {
  const module = state.lessonData.modules[state.currentModuleIndex];
  if (!module) return;

  const els = state.elements;
  els.moduleHeader.style.borderLeftColor = module.color;
  els.moduleTitle.textContent = `M${state.currentModuleIndex + 1} · ${module.title}`;
  els.moduleIndicator.textContent = `${state.currentModuleIndex + 1}/${state.lessonData.modules.length}`;

  renderContent(els.moduleContent, module.content);
  els.moduleView.querySelectorAll('[data-reading-module]').forEach(group => {
    group.hidden = group.dataset.readingModule !== module.id;
    group.open = false;
  });

  const atFirst = state.currentModuleIndex === 0;
  els.btnPrev.disabled = atFirst;
  els.btnPrev.setAttribute('aria-disabled', String(atFirst));

  const isCompleted = state.progress.completedModules && state.progress.completedModules.includes(state.currentModuleIndex);
  if (isCompleted) {
    els.btnNext.textContent = state.currentModuleIndex === state.lessonData.modules.length - 1
      ? '进入测试'
      : '进入下一模块 →';
  } else {
    els.btnNext.textContent = '我已理解，进入下一模块 →';
  }
}

function renderContent(container, content) {
  container.textContent = '';
  if (!content) {
    const p = document.createElement('p');
    p.textContent = '内容加载中...';
    container.appendChild(p);
    return;
  }
  content.split('\n\n').forEach(function (para) {
    const p = document.createElement('p');
    p.textContent = para.trim();
    container.appendChild(p);
  });
}

// --- 大纲弹窗 ---

export function showSummary() {
  const module = state.lessonData.modules[state.currentModuleIndex];
  if (!module || !module.summary) return;

  const els = state.elements;
  els.summaryTitle.textContent = module.summary.title;
  els.summaryPoints.textContent = '';
  (module.summary.points || []).forEach(function (point) {
    const li = document.createElement('li');
    li.textContent = point;
    els.summaryPoints.appendChild(li);
  });

  els.summaryKey.textContent = module.summary.keyTakeaway || '';
  els.summaryOverlay.classList.add('show');
  els.summaryOverlay.setAttribute('aria-hidden', 'false');

  state.previouslyFocused = document.activeElement;
  const focusable = getFocusable(els.summaryOverlay);
  if (focusable.length) focusable[0].focus();
}

export function hideSummary() {
  state.elements.summaryOverlay.classList.remove('show');
  state.elements.summaryOverlay.setAttribute('aria-hidden', 'true');
  if (state.previouslyFocused && typeof state.previouslyFocused.focus === 'function') {
    state.previouslyFocused.focus();
    state.previouslyFocused = null;
  }
}

// --- 模块导航 ---

export function prevModule() {
  if (state.currentModuleIndex > 0) {
    state.currentModuleIndex--;
    state.progress.currentModule = state.currentModuleIndex;
    saveProgress();
    showModuleView();
    scheduleScrollTop();
  }
}

export function nextModule() {
  if (!state.progress.completedModules) state.progress.completedModules = [];
  if (!state.progress.completedModules.includes(state.currentModuleIndex)) {
    state.progress.completedModules.push(state.currentModuleIndex);
  }

  if (state.currentModuleIndex < state.lessonData.modules.length - 1) {
    state.currentModuleIndex++;
    state.progress.currentModule = state.currentModuleIndex;
    saveProgress();
    showModuleView();
  } else {
    state.progress.quizStarted = true;
    state.progress.currentQuiz = 0;
    saveProgress();
    showQuizView();
  }
  scheduleScrollTop();
}

// --- 完成视图 ---

export function showCompleteView() {
  state.elements.moduleView.classList.add('hidden');
  state.elements.quizView.classList.add('hidden');
  state.elements.completeView.classList.remove('hidden');

  const correctCount = state.quizResults.filter(function (r) { return r.correct; }).length;
  const total = state.lessonData.quiz.length;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  state.elements.completeScore.textContent = `${percentage}% (${correctCount}/${total})`;
}
