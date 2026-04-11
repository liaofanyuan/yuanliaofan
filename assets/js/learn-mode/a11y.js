// 无障碍工具：焦点陷阱、致命错误提示。

export function getFocusable(root) {
  const sel = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])';
  return Array.prototype.slice.call(root.querySelectorAll(sel)).filter(function (el) {
    return el.offsetParent !== null || el === document.activeElement;
  });
}

export function trapFocus(e, root) {
  const focusable = getFocusable(root);
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

export function showFatalError(message) {
  const host = document.getElementById('module-content') || document.body;
  if (!host) return;
  const box = document.createElement('div');
  box.className = 'learn-fatal-error';
  box.setAttribute('role', 'alert');
  box.style.cssText = 'margin:2rem auto;max-width:560px;padding:1.25rem 1.5rem;border:2px solid #ef4444;background:#fef2f2;color:#991b1b;border-radius:8px;font-size:1rem;line-height:1.6;';

  const strong = document.createElement('strong');
  strong.textContent = '学习模式加载失败';
  box.appendChild(strong);

  const p = document.createElement('p');
  p.style.margin = '0.5em 0 0';
  p.textContent = message;
  box.appendChild(p);

  host.textContent = '';
  host.appendChild(box);
}
