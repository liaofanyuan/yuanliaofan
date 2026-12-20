// Keep this independent from the modern bookmark scripts on older browsers.
(function () {
  var key = 'liaofan.ink';
  var root = document.documentElement;
  var ink = false;
  try { ink = localStorage.getItem(key) === '1'; } catch (e) {}
  if (ink) root.className = 'ink';

  document.addEventListener('DOMContentLoaded', function () {
    var switches = document.querySelectorAll('.ink-switch');
    var bar = document.getElementById('ink-pages');
    var menu = document.getElementById('book-nav');
    var back = document.getElementById('ink-back');
    var next = document.getElementById('ink-next');

    function updateEdges() {
      if (!bar || !ink) return;
      back.disabled = window.pageYOffset <= 1;
      next.disabled = window.pageYOffset + window.innerHeight >= root.scrollHeight - 1;
    }

    function render() {
      root.className = ink ? 'ink' : '';
      if (bar) bar.hidden = !ink;
      for (var i = 0; i < switches.length; i++) {
        switches[i].hidden = false;
        switches[i].setAttribute('aria-pressed', String(ink));
        switches[i].textContent = ink ? '退出墨水屏' : '墨水屏模式';
      }
      updateEdges();
    }

    function toggle() {
      ink = !ink;
      try { localStorage.setItem(key, ink ? '1' : '0'); } catch (e) {}
      if (menu) {
        menu.open = false;
        menu.classList.remove('tucked');
      }
      render();
    }

    function turn(direction) {
      if (menu) menu.open = false;
      // Leave a line or two in view, even if the reader zooms the text.
      var line = parseFloat(window.getComputedStyle(document.body).lineHeight) || 40;
      var distance = window.innerHeight - bar.offsetHeight - Math.ceil(line * 1.6);
      window.scrollBy(0, direction * Math.max(60, distance));
    }

    for (var i = 0; i < switches.length; i++) switches[i].onclick = toggle;
    render();
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      try { ink = localStorage.getItem(key) === '1'; } catch (err) {}
      render();
    });
    if (!bar) return;
    back.onclick = function () { turn(-1); };
    next.onclick = function () { turn(1); };
    window.addEventListener('scroll', updateEdges);
    window.addEventListener('resize', updateEdges);
    window.addEventListener('load', updateEdges);
    document.addEventListener('toggle', updateEdges, true);
    document.addEventListener('keydown', function (e) {
      if (!ink || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (menu && menu.open)) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        turn(e.key === 'ArrowLeft' ? -1 : 1);
      }
    });
  });
})();
