// 共享可变状态 + 所需 DOM id 列表。
// 状态只由 main.js#init() 在校验通过后写入；其它模块通过 getters 读取。

export const STORAGE_KEY = 'liaofan_learn_progress';
export const THEME_KEY = 'liaofan_theme';

export const REQUIRED_ELEMENT_IDS = [
  'progress-fill', 'progress-text', 'progress-wrapper',
  'module-view', 'module-header', 'module-title', 'module-indicator', 'module-content',
  'btn-prev', 'btn-summary', 'btn-next',
  'summary-overlay', 'summary-title', 'summary-points', 'summary-key', 'btn-close-summary',
  'quiz-view', 'quiz-progress-text', 'quiz-question', 'quiz-options', 'quiz-feedback',
  'btn-submit-answer', 'btn-next-question',
  'complete-view', 'complete-score', 'btn-review-modules'
];

export const state = {
  lessonData: null,
  elements: null,
  progress: {},
  currentModuleIndex: 0,
  currentQuizIndex: 0,
  selectedAnswer: null,
  quizResults: [],
  quizOptionEls: [],
  previouslyFocused: null
};

export function resetProgress() {
  state.progress = {
    currentModule: 0,
    completedModules: [],
    quizStarted: false,
    quizResults: [],
    completed: false
  };
  state.currentModuleIndex = 0;
  state.currentQuizIndex = 0;
  state.quizResults = [];
}
