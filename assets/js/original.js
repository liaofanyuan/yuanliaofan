(() => {
  const menu = document.getElementById('book-nav');
  const toggle = menu.querySelector('summary');
  const chapters = Array.from(document.querySelectorAll('main section'));
  const links = menu.querySelectorAll('.part');
  const bookmark = menu.querySelector('.bookmark');
  const key = 'liaofan.original.bookmark';
  const isInk = () => document.documentElement.classList.contains('ink');
  const narrow = matchMedia('(max-width: 54rem)');

  function currentChapter() {
    if (!chapters.length) return;
    const line = Math.min(innerHeight * .3, 180);
    let active = 0;
    chapters.forEach((chapter, i) => {
      if (chapter.getBoundingClientRect().top <= line) active = i;
    });
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function showSaved() {
    if (!bookmark) return;
    try {
      const saved = document.getElementById(localStorage.getItem(key));
      const link = bookmark.querySelector('a');
      link.hidden = !saved?.matches('main p');
      if (link.hidden) return;
      link.href = '#' + saved.id;
      link.querySelector('span').textContent = '回到书签 · ' + saved.closest('section').querySelector('h2').textContent;
      link.querySelector('small').textContent = saved.textContent;
    } catch {
      bookmark.hidden = true;
    }
  }

  if (bookmark) {
    bookmark.hidden = false;
    const paragraphs = Array.from(document.querySelectorAll('main p'));
    bookmark.querySelector('button').addEventListener('click', () => {
      const top = narrow.matches && !isInk() ? 56 : 0;
      const here = paragraphs.find(p => p.getBoundingClientRect().bottom > top + 20);
      if (!here) return;
      const status = bookmark.querySelector('[role=status]');
      try {
        localStorage.setItem(key, here.id);
        showSaved();
        status.textContent = '已记住这一段';
      } catch {
        status.textContent = '浏览器未允许保存书签';
      }
    });
  }

  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    menu.classList.remove('tucked');
    currentChapter();
    showSaved();
    if (bookmark) bookmark.querySelector('[role=status]').textContent = '';
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      toggle.focus({preventScroll:true});
    }
  });
  document.addEventListener('click', e => {
    if (menu.contains(e.target)) {
      if (e.target.closest('a')) menu.open = false;
      return;
    }
    if (menu.open) menu.open = false;
    else if (!isInk() && narrow.matches && scrollY > 32 && window.getSelection().isCollapsed) {
      menu.classList.toggle('tucked');
    }
  });

  let last = scrollY;
  window.addEventListener('scroll', () => {
    if (menu.open) currentChapter();
    if (isInk()) return;
    const delta = scrollY - last;
    if (Math.abs(delta) < 10 && scrollY > 0) return;
    last = scrollY;
    if (!menu.open && narrow.matches) {
      if (document.activeElement === toggle && !toggle.matches(':focus-visible')) toggle.blur();
      menu.classList.toggle('tucked', delta > 0 && scrollY > 32);
    }
  }, {passive:true});
})();
