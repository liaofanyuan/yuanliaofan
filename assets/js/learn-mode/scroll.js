// rAF 合并滚动：多次调用只会在同一帧内触发一次真实滚动。

let scrollRafId = 0;

export function scheduleScrollTop() {
  if (scrollRafId) return;
  scrollRafId = requestAnimationFrame(function () {
    scrollRafId = 0;
    window.scrollTo(0, 0);
    const bodyInner = document.querySelector('.body-inner');
    if (bodyInner && bodyInner.scrollTop) bodyInner.scrollTop = 0;
  });
}
