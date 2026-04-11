// 亮/暗主题切换 + 持久化。

import { THEME_KEY } from './state.js';

export function loadTheme() {
  let savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) {}
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    updateThemeButton(true);
  }
}

export function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-theme');
  updateThemeButton(isDark);
  try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (e) {}
}

export function updateThemeButton(isDark) {
  const btn = document.getElementById('theme-toggle');
  const icon = document.getElementById('theme-icon');
  const text = document.getElementById('theme-text');
  if (btn) {
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', isDark ? '切换到亮色模式' : '切换到暗色模式');
  }
  if (icon) icon.textContent = isDark ? '☀️' : '🌙';
  if (text) text.textContent = isDark ? '亮色模式' : '暗色模式';
}
