// A bookmark for the guided course only. Never change the old quiz progress.
(() => {
  const key = 'liaofan.guided.lesson';
  function bookmark() {
    try {
      const current = document.querySelector('[data-lesson]');
      if (current) {
        localStorage.setItem(key, current.dataset.lesson);
        return;
      }
      const last = localStorage.getItem(key);
      if (!last || !/^[1-9]\d*$/.test(last)) return;
      const follow = document.getElementById('follow');
      if (follow && Number(last) <= 42) {
        follow.href = new URL('../' + last.padStart(2, '0') + '/', follow.href);
        follow.querySelector('small').textContent = '接着读第 ' + last + ' 课';
        return;
      }
      const lesson = document.querySelector('[data-number="' + last + '"]');
      if (!lesson) return;
      const link = document.getElementById('start');
      link.href = lesson.href;
      link.textContent = '接着读第 ' + last + ' 课　→';
    } catch {
      // Private browsing may disable storage. All links work without it.
    }
  }
  window.addEventListener('pageshow', bookmark);
})();
