/* things that measure the page once it has loaded go through here: they all
   run right after the browser's first layout (measuring is free then), ALL
   the measuring first, then ALL the changes. measuring right after a change
   makes the browser lay the page out again on the spot (a "forced reflow"),
   so mixing them turned into long tasks on slow phones.
   use: afterFirstLayout(function () { var x = measure(); return function () { change(x); }; }); */
var afterFirstLayout = (function () {
  var reads = [];
  requestAnimationFrame(function () {
    setTimeout(function () {
      reads.map(function (read) { return read(); })
        .forEach(function (write) { if (write) write(); });
    }, 0);
  });
  return function (read) { reads.push(read); };
})();

(function () {
  var root = document.documentElement;
  var lastWidth = 0;
  function setVh() {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    root.style.setProperty("--vh100", window.innerHeight + "px");
  }
  // first measure after the first layout (see afterFirstLayout): reading
  // innerHeight while the page is still being built forced an early full
  // layout. until then the CSS fallback (100svh) is the same height anyway.
  afterFirstLayout(function () {
    var w = window.innerWidth, h = window.innerHeight;
    return function () {
      lastWidth = w;
      root.style.setProperty("--vh100", h + "px");
    };
  });
  window.addEventListener("resize", setVh, { passive: true });
})();

/* Hero video: always autoplays (no user play/pause), except on slow or
   data-saving connections, where the poster image stays instead. */
(function () {
  var video = document.querySelector(".hero-video");
  if (!video) return;
  var hero = video.closest ? video.closest(".hero") : null;
  var sources = video.querySelectorAll("source");

  // How long the clip gets to become playable before we treat the link as too
  // slow (covers Safari/Firefox, which don't expose navigator.connection).
  var LOAD_TIMEOUT_MS = 5000;

  var aborted = false;
  var ready = false;
  var onScreen = true;
  var loadTimer = 0;

  function fileName(src) {
    return src ? src.split("/").pop() : "nothing";
  }

  function slowConnection() {
    // low-end phones (2 GB of memory or less, Chrome/Android report this):
    // decoding a looping video the whole time eats their CPU and battery,
    // so they keep the poster, which is the same first frame
    if (navigator.deviceMemory && navigator.deviceMemory <= 2) return true;
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!c) return false;
    if (c.saveData) return true;
    if (/(^|-)(2g|3g)$/.test(c.effectiveType || "")) return true;
    return typeof c.downlink === "number" && c.downlink > 0 && c.downlink < 1.5;
  }

  function play() {
    if (aborted || !onScreen || document.hidden || !video.paused) return;
    var result = video.play();
    if (result && result.catch) result.catch(function () {});
  }

  function update() {
    if (document.hidden || !onScreen) video.pause();
    else play();
  }

  // Stop downloading and fall back to the poster (already showing).
  function abort(reason) {
    if (aborted) return;
    aborted = true;
    window.clearTimeout(loadTimer);
    console.log("[hero video] skipped: " + reason);
    video.pause();
    Array.prototype.forEach.call(sources, function (s) { s.removeAttribute("src"); });
    video.removeAttribute("src");
    video.load();
  }

  if (slowConnection()) {
    console.log("[hero video] skipped: slow connection or low-end device");
    return;
  }

  video.addEventListener("canplay", function () {
    if (ready) return;
    ready = true;
    window.clearTimeout(loadTimer);
    console.log("[hero video] using: " + fileName(video.currentSrc));
    update();
  });

  // Every source failing fires "error" on the last <source>, not on <video>.
  if (sources.length) {
    sources[sources.length - 1].addEventListener("error", function () {
      if (aborted) return;
      aborted = true;
      window.clearTimeout(loadTimer);
      console.log("[hero video] all sources failed");
      if (hero) hero.classList.add("video-dead");
    });
  }

  // Load and start right away, as the intro logo animation begins. The poster
  // is the clip's first frame, so the hand-off from still to video is seamless.
  video.preload = "auto";
  video.load();
  play();
  loadTimer = window.setTimeout(function () {
    if (!ready) abort("too slow to load");
  }, LOAD_TIMEOUT_MS);

  document.addEventListener("visibilitychange", update);

  if (window.IntersectionObserver) {
    new window.IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      update();
    }, { threshold: 0.1 }).observe(video);
  }
})();

/* hero fade-in: hide the description, buttons and "!" now, fade them in
   (CSS) 0.5s later, while the intro logo is still flying, so visitors can
   use the page almost straight away (or sooner if the intro is skipped).
   skipped for reduced motion. registered before the intro code below so it
   can't miss the "intro-finished" event. */
(function () {
  var hero = document.querySelector(".hero");
  if (!hero || (window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("lite"))) return;
  hero.classList.add("hero-anim");
  function show() { hero.classList.add("hero-in"); }
  document.addEventListener("intro-finished", show, { once: true });
  window.setTimeout(show, 500);
})();

(function () {
  var splash = document.querySelector(".intro-splash");
  var from = document.querySelector(".intro-logo");
  var to = document.getElementById("logo");
  var completed = false;
  var safetyTimer;

  function finish() {
    if (completed) return;
    completed = true;
    window.clearTimeout(safetyTimer);
    if (to) to.classList.remove("logo-hidden");
    if (splash) splash.remove();
    document.dispatchEvent(new Event("intro-finished"));
  }

  if (!splash || !from || !to || !from.animate ||
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("lite"))) {
    finish();
    return;
  }

  safetyTimer = window.setTimeout(finish, 1800);

  function start() {
    var startRect = from.getBoundingClientRect();
    var endRect = to.getBoundingClientRect();
    if (!startRect.width || !endRect.width) {
      finish();
      return;
    }

    var scale = endRect.width / startRect.width;
    var dx = (endRect.left + endRect.width / 2) - (startRect.left + startRect.width / 2);
    var dy = (endRect.top + endRect.height / 2) - (startRect.top + startRect.height / 2);

    to.classList.add("logo-hidden");
    from.animate(
      [
        { transform: "translate(-50%, -50%) scale(1)" },
        { transform: "translate(-50%, -50%) translate(" + dx + "px, " + dy + "px) scale(" + scale + ")" }
      ],
      { duration: 900, delay: 300, easing: "cubic-bezier(.65, 0, .35, 1)", fill: "both" }
    // the flying logo lands exactly on the real one, so swap straight to the
    // real logo. (it used to fade the flying one out first, which left a
    // see-through flash before the real logo appeared.)
    ).onfinish = finish;
  }

  requestAnimationFrame(start);
})();
/* Competition logo carousel: arrows scroll a full view (two logos) at a time. they only
   show when some tiles are out of view, and grey out at either end. */
(function () {
  document.querySelectorAll(".logo-carousel").forEach(function (carousel) {
    var track = carousel.querySelector(".carousel-track");
    var prev = carousel.querySelector(".carousel-prev");
    var next = carousel.querySelector(".carousel-next");
    if (!track || !prev || !next) return;

    // Tab reaches the right arrow first (it's moved ahead of the logos in
    // the page order; CSS order keeps it drawn on the right)
    carousel.insertBefore(next, track);

    // the logos are one Tab stop: only the current one is in the Tab order,
    // Left/Right arrows move between them. on the arrow buttons, Left/Right
    // scroll the strip like clicking Previous/Next.
    var tiles = Array.prototype.slice.call(track.querySelectorAll("a"));
    var current = 0;
    function rove(i) {
      tiles.forEach(function (t, j) { t.tabIndex = j === i ? 0 : -1; });
      current = i;
    }
    if (tiles.length) rove(0);
    carousel.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      var i = tiles.indexOf(document.activeElement);
      if (i !== -1) {
        e.preventDefault();
        var n = Math.max(0, Math.min(tiles.length - 1, i + d));
        rove(n);
        tiles[n].focus();
      } else if (document.activeElement === prev || document.activeElement === next) {
        e.preventDefault();
        (d > 0 ? next : prev).click();
      }
    });

    // one click moves a full view (two logos when two are showing)
    function step() {
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return track.clientWidth + gap;
    }

    // measure() only reads, apply() only writes, so the first check can do
    // every carousel's reads before any writes (see afterFirstLayout)
    function measure() {
      return {
        overflow: track.scrollWidth - track.clientWidth > 2,
        atStart: track.scrollLeft <= 2,
        atEnd: track.scrollLeft >= track.scrollWidth - track.clientWidth - 2
      };
    }

    function update() { apply(measure()); }

    function apply(m) {
      prev.hidden = !m.overflow;
      next.hidden = !m.overflow;
      prev.disabled = m.atStart;
      next.disabled = m.atEnd;
      // a disabled button drops keyboard focus; move it to the other arrow
      if (document.activeElement === document.body || document.activeElement === null) {
        if (lastArrow === prev && prev.disabled && !next.disabled) next.focus();
        if (lastArrow === next && next.disabled && !prev.disabled) prev.focus();
      }
    }

    var lastArrow = null;
    prev.addEventListener("click", function () { lastArrow = prev; track.scrollBy({ left: -step() }); });
    next.addEventListener("click", function () { lastArrow = next; track.scrollBy({ left: step() }); });
    track.addEventListener("scroll", update, { passive: true });
    // resizes (phones fire some while loading): one check, after layout
    var resizePending = false;
    window.addEventListener("resize", function () {
      if (resizePending) return;
      resizePending = true;
      requestAnimationFrame(function () {
        setTimeout(function () { resizePending = false; update(); }, 0);
      });
    }, { passive: true });
    // first check after the first layout, with the other measurements
    afterFirstLayout(function () { var m = measure(); return function () { apply(m); }; });
  });
})();

/* fade sections in as they scroll into view (once each). skipped entirely
   for reduced motion or old browsers, and never applied to the Competition
   logos, since FIRST's brand rules forbid animating its logo. */
(function () {
  var reduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("lite");
  if (reduced || !window.IntersectionObserver) return;

  var targets = document.querySelectorAll(
    ".home-page .topic-card, #awards, #spotlight, #events"
  );
  // the stats row fades its cards in one by one (left to right, 200ms apart)
  var stats = document.querySelector(".home-page .stats");
  if (!targets.length && !stats) return;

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
  if (stats) {
    stats.classList.add("stats-stagger");
    observer.observe(stats);
  }
})();
