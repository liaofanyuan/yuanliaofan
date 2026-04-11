// 进度持久化 + 进度条更新。

import { STORAGE_KEY, state } from './state.js';

export function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && state.lessonData && state.lessonData.id) {
      const data = JSON.parse(saved);
      return (data && data[state.lessonData.id]) || {};
    }
  } catch (e) {
    console.error('加载进度失败', e);
  }
  return {};
}

export function saveProgress() {
  if (!state.lessonData || !state.lessonData.id) return;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const allData = saved ? JSON.parse(saved) : {};
    allData[state.lessonData.id] = state.progress;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
  } catch (e) {
    console.error('保存进度失败', e);
  }
}

export function updateProgress() {
  const total = state.lessonData.modules.length;
  const completed = state.progress.completedModules ? state.progress.completedModules.length : 0;
  const percentage = (completed / total) * 100;

  state.elements.progressFill.style.width = percentage + '%';
  state.elements.progressText.textContent = `${completed}/${total} 模块`;

  const wrapper = state.elements.progressWrapper;
  wrapper.setAttribute('aria-valuemin', '0');
  wrapper.setAttribute('aria-valuemax', String(total));
  wrapper.setAttribute('aria-valuenow', String(completed));
  wrapper.setAttribute('aria-label', `学习进度 ${completed} / ${total} 模块`);
}
