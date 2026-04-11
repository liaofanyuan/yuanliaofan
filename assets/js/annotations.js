(function () {
  var openAt = 0;

  function closeAll() {
    document.querySelectorAll(".anno-pop.is-open").forEach(function (el) {
      el.classList.remove("is-open");
      el.classList.remove("bottom-popup");
    });
    document.querySelectorAll(".anno-trigger[aria-expanded='true']").forEach(function (btn) {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  function closeOnScroll() {
    if (Date.now() - openAt < 600) return;
    closeAll();
  }

  function openPopover(btn) {
    var id = btn.getAttribute("data-anno");
    var pop = document.getElementById(id);
    if (!pop) return;
    var wasOpen = pop.classList.contains("is-open");
    closeAll();
    if (!wasOpen) {
      btn.setAttribute("aria-expanded", "true");
      pop.classList.add("is-open");
      pop.classList.add("bottom-popup");
      openAt = Date.now();
    }
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".anno-trigger");
    if (btn) {
      e.preventDefault();
      e.stopPropagation();
      openPopover(btn);
      return;
    }
    if (e.target.closest && e.target.closest(".anno-pop")) return;
    closeAll();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAll();
  });

  var boundScrollers = new WeakSet();
  function bindScrollListeners() {
    var bodyInner = document.querySelector(".body-inner");
    if (bodyInner && !boundScrollers.has(bodyInner)) {
      bodyInner.addEventListener("scroll", closeOnScroll, { passive: true });
      boundScrollers.add(bodyInner);
    }
  }
  window.addEventListener("scroll", closeOnScroll, { passive: true });
  window.addEventListener("resize", closeAll);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindScrollListeners);
  } else {
    bindScrollListeners();
  }

  if (window.gitbook && window.gitbook.events && typeof window.gitbook.events.on === "function") {
    window.gitbook.events.on("page.change", function () {
      closeAll();
      bindScrollListeners();
    });
  }
})();
