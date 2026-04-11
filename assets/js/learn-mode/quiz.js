// 测验视图：渲染、选择、提交、反馈、下一题。

import { state, resetProgress } from './state.js';
import { saveProgress } from './progress.js';
import { scheduleScrollTop } from './scroll.js';
import { showCompleteView, showModuleView } from './render.js';

export function showQuizView() {
  state.elements.moduleView.classList.add('hidden');
  state.elements.quizView.classList.remove('hidden');
  state.elements.completeView.classList.add('hidden');
  renderQuiz();
}

export function renderQuiz() {
  const quiz = state.lessonData.quiz[state.currentQuizIndex];
  if (!quiz || !Array.isArray(quiz.options)) return;

  const els = state.elements;
  els.quizProgressText.textContent = `第 ${state.currentQuizIndex + 1}/${state.lessonData.quiz.length} 题`;
  els.quizQuestion.textContent = quiz.question;

  els.quizOptions.textContent = '';
  els.quizOptions.setAttribute('role', 'radiogroup');
  els.quizOptions.setAttribute('aria-labelledby', 'quiz-question');

  state.quizOptionEls = [];
  quiz.options.forEach(function (option, index) {
    const optionDiv = document.createElement('div');
    optionDiv.className = 'quiz-option';
    optionDiv.dataset.index = String(index);

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'quiz-option';
    input.id = 'option-' + index;
    input.value = String(index);

    const label = document.createElement('label');
    label.htmlFor = 'option-' + index;
    label.textContent = option;

    optionDiv.appendChild(input);
    optionDiv.appendChild(label);
    els.quizOptions.appendChild(optionDiv);
    state.quizOptionEls.push({ wrap: optionDiv, input: input });
  });

  els.quizFeedback.classList.add('hidden');
  els.quizFeedback.textContent = '';
  els.btnSubmitAnswer.classList.remove('hidden');
  els.btnNextQuestion.classList.add('hidden');
  state.selectedAnswer = null;
}

export function selectOption(index) {
  if (index < 0 || index >= state.quizOptionEls.length) return;
  state.selectedAnswer = index;
  for (let i = 0; i < state.quizOptionEls.length; i++) {
    const entry = state.quizOptionEls[i];
    const selected = i === index;
    entry.wrap.classList.toggle('selected', selected);
    entry.input.checked = selected;
  }
}

export function submitAnswer() {
  if (state.selectedAnswer === null) {
    showQuizFeedback('info', '请先选择一个答案', '');
    return;
  }

  const quiz = state.lessonData.quiz[state.currentQuizIndex];
  if (!quiz || typeof quiz.correct !== 'number') return;

  const isCorrect = state.selectedAnswer === quiz.correct;
  state.quizResults.push({ questionId: quiz.id, correct: isCorrect });

  for (let i = 0; i < state.quizOptionEls.length; i++) {
    const wrap = state.quizOptionEls[i].wrap;
    wrap.classList.add('disabled');
    if (i === quiz.correct) wrap.classList.add('correct');
    else if (i === state.selectedAnswer && !isCorrect) wrap.classList.add('wrong');
  }

  showQuizFeedback(
    isCorrect ? 'correct' : 'wrong',
    isCorrect ? '回答正确！' : '回答错误',
    quiz.explanation || ''
  );

  state.elements.btnSubmitAnswer.classList.add('hidden');
  state.elements.btnNextQuestion.classList.remove('hidden');
  state.elements.btnNextQuestion.focus();

  state.progress.quizResults = state.quizResults;
  state.progress.currentQuiz = state.currentQuizIndex;
  saveProgress();
}

function showQuizFeedback(kind, title, description) {
  const fb = state.elements.quizFeedback;
  fb.className = 'quiz-feedback ' + kind;
  fb.textContent = '';

  const icon = document.createElement('div');
  icon.className = 'feedback-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = kind === 'correct' ? '✓' : (kind === 'wrong' ? '✗' : 'ⓘ');

  const text = document.createElement('div');
  text.className = 'feedback-text';
  const strong = document.createElement('strong');
  strong.textContent = title;
  text.appendChild(strong);
  if (description) {
    const p = document.createElement('p');
    p.textContent = description;
    text.appendChild(p);
  }

  fb.appendChild(icon);
  fb.appendChild(text);
  fb.classList.remove('hidden');
}

export function nextQuestion() {
  if (state.currentQuizIndex < state.lessonData.quiz.length - 1) {
    state.currentQuizIndex++;
    renderQuiz();
  } else {
    state.progress.completed = true;
    saveProgress();
    showCompleteView();
  }
  scheduleScrollTop();
}

export function reviewModules() {
  resetProgress();
  saveProgress();
  showModuleView();
  scheduleScrollTop();
}
