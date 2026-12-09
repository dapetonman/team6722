/* ==========================================================
   FADE-IN ON SCROLL, for any page.
   put data-reveal on an element and it fades in and rises a little the
   first time it scrolls into view. styles live in index.css (.reveal-on,
   .reveal, .is-in). skipped for people who turn off motion and in old
   browsers, and nothing is hidden if this script doesn't run.
   (the home page has its own copy of this in home.js.)
   ========================================================== */
(function () {
  var reduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("lite");
  if (reduced || !window.IntersectionObserver) return;

  var targets = document.querySelectorAll("[data-reveal]");
  if (!targets.length) return;

  document.documentElement.classList.add("reveal-on");
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  Array.prototype.forEach.call(targets, function (el) {
    el.classList.add("reveal");
    observer.observe(el);
  });
})();
