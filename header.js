/* ==========================================================
   header.js - shared top bar
   loaded by EVERY page regardless of any factor, very important.

   the full bar markup lives HERE, please remember this whoever is reading down the line
   it is injected into the #site-header placeholder: VERY IMPORTANT

     <div id="site-header" data-base="" data-page="home"></div>

   data-base: path back to the site root ("" | "../" | "../../")
   data-page: nav key to mark active (home|team|robots|branding)

   THE BAR IS ONLY: marquee on top, then LED [logo] ROBOTICS centered,
   then the hamburger on the far right. no links in the bar, ever.
   every nav link + the social icons live inside the slide in panel.
   ========================================================== */
(function () {
  "use strict";

  /* LITE MODE, for weak devices: phones with 2 GB of memory or less, or a CPU
     with 2 cores or fewer. adds html.lite, and the pages then skip the extra
     animations (home intro logo flight, hero text rising, fade-ins on scroll)
     so the content just shows up, and the marquee waits until the visitor
     touches/scrolls/moves the mouse before it starts. normal devices: no change. */
  var device = window.navigator || {};
  if ((device.deviceMemory && device.deviceMemory <= 2) ||
      (device.hardwareConcurrency && device.hardwareConcurrency <= 2)) {
    document.documentElement.classList.add("lite");
  }

  /* run fn right AFTER the browser's next layout. measuring then is nearly
     free; measuring earlier (even inside requestAnimationFrame, which runs
     BEFORE layout) makes the browser lay out the whole page early, on the
     spot, which is a "forced reflow" and showed up as a long task. */
  function afterLayout(fn) {
    requestAnimationFrame(function () { setTimeout(fn, 0); });
  }

  var slot = document.getElementById("site-header");
  if (!slot) return;

  var base = slot.getAttribute("data-base") || "";
  var page = slot.getAttribute("data-page") || "";

  /* normalize base so it ALWAYS ends with "/" instead of having the thingy not work, so ("../.." -> "../../").
     without this, detail pages become links like "../..index.html". very important, do NOT remove this, this WILL break everything.*/
  if (base && base.charAt(base.length - 1) !== "/") base += "/";

  /* social icons (source SVGs are black and CSS whitens)*/
  function socials() {
    var links = [
      ["https://www.instagram.com/led.robotics/", "instagram", "Instagram"],
      ["https://www.youtube.com/@LED_Team6722", "youtube", "YouTube"],
      ["https://www.tiktok.com/@led_robotics6722", "tiktok", "TikTok"],
      ["https://www.facebook.com/ledrobotics6722/", "facebook", "Facebook"],
      ["https://github.com/dapetonman/team6722", "github", "GitHub"]
    ];
    var html = links
      .map(function (l) {
        return (
          '<a href="' + l[0] + '" target="_blank" rel="noopener" title="' + l[2] + '">' +
          '<img src="' + base + 'images/social/' + l[1] + '.svg" alt="' + l[2] + '" />' +
          "</a>"
        );
      })
      .join("");
    html += '<button class="copy-email" title="Copy team email">Email</button>';
    return html;
  }

  /*robots dropdown that was permanantly borrowed from "le Cheesy" (every robot links to its info page) */
  var ROBOTS = [
    ["aftershock", "Aftershock", "font-aftershock"],
    ["sherman", "Sherman (2026)"],
    ["trident", "Trident (2025)"],
    ["maestro", "Maestro (2024)"],
    ["banshee", "Banshee (2023)"],
    ["vega", "Vega (2022)"],
    ["midnight", "Midnight (2019)"],
    ["shmvt1", "S.H.M.V.T.Y.1. (2018)"],
    ["roy", "Roy (2017)"]
  ];

  var robotItems = ROBOTS.map(function (r) {
    var cls = r[2] ? ' class="' + r[2] + '"' : "";
    return '<li><a' + cls + ' href="' + base + "pages/robots/" + r[0] + '.html">' + r[1] + "</a></li>";
  }).join("");

  /* slim almost like a marquee banner at top of page, "LIGHT IT UP" and is technically named a "jumbotron" by what ahlgrim said before*/
  var marqueeUnit = "LIGHT IT UP\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0";
  var marqueeHalf = new Array(10).join(marqueeUnit);

  /* for formatting reasons, the important stuff will have 10 hyphens on either side of the thingy, if i can remember to do that for all of these */
  
  /* ---------- BUILD THE ACTUAL BAR ---------- */
  slot.innerHTML =
    '<div class="top-wrap" id="top">' +
    /* the slim purple line with scrolling text */
    '<div class="marquee" aria-hidden="true"><div class="marquee-track">' +
    "<span>" + marqueeHalf + "</span><span>" + marqueeHalf + "</span>" +
    "</div></div>" +
    '<header class="topbar">' +
    /* the bar's background, its own layer so the shrink can squash it with a
       GPU transform instead of re-laying-out the bar every frame */
    '<span class="topbar-bg" aria-hidden="true"></span>' +
    /* the brand: LED + logo + ROBOTICS. .brand is absolutely centered so the logo
       aint never drifting off the middle of the screen, no matter how wide u make it. */
    '<a class="brand" href="' + base + 'index.html" aria-label="LED Robotics home">' +
    '<span class="brand-word">LED</span>' +
    '<img id="logo" src="' + base + 'images/led-logo.svg" alt="" />' +
    '<span class="brand-word">ROBOTICS</span>' +
    "</a>" +
    /* the ONLY thing in the bar besides the brand: the hamburger. nav buttons,
       if someones to change or modffy them, check back here. */
    '<button id="nav-button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="main-nav">' +
    "<span></span><span></span><span></span></button>" +
    '<nav id="main-nav" aria-label="Main navigation">' +
    '<p class="nav-tagline">LED Robotics - Team 6722 \u2014 Pasco County, FL</p>' +
    "<ul>" +
    '<li><a href="' + base + 'index.html" data-nav="home">Home</a></li>' +
    '<li><a href="' + base + 'pages/team.html" data-nav="team">The Team</a></li>' +
    /* "Our Robots" is a normal link to the robots page; the arrow next to it
       is its own button that opens the robot list without leaving the page */
    '<li class="has-dropdown">' +
    '<a href="' + base + 'pages/robots.html" data-nav="robots">Our Robots</a>' +
    '<button class="nav-dropdown-toggle" type="button" aria-label="Show robot list" aria-expanded="false" aria-controls="robots-dropdown">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    "</button>" +
    '<ul class="dropdown" id="robots-dropdown">' +
    robotItems +
    "</ul></li>" +
    '<li><a href="' + base + 'pages/media.html" data-nav="media">Media</a></li>' +
    '<li><a href="' + base + 'pages/branding.html" data-nav="branding">Branding</a></li>' +
    '<li><a class="nav-cta" href="' + base + 'pages/sponsorship.html" data-nav="sponsorship">Sponsor</a></li>' +
    "</ul>" +
    '<div class="social-row social-row--panel">' + socials() + "</div>" +
    "</nav></header>" +
    /* the dimmer sits INSIDE .top-wrap on purpose: that way it paints over the bar
       but still under the panel. if u move it outside here the bar goes un dimmed again. */
    '<div class="nav-overlay"></div>' +
    "</div>";

  (function configureMarquee() {
    var marquee = slot.querySelector(".marquee");
    var track = slot.querySelector(".marquee-track");
    var copies = track ? track.children : null;
    if (!marquee || !track || !copies || copies.length < 2) return;

    /* the marquee is the only thing that keeps redrawing an idle page, so it
       is kept as cheap as possible:
       - 30 fps instead of 60: at full speed it moves in steps (steps() easing),
         which halves the frames the GPU has to draw. it scrolls ~55px a second,
         so each step is under 2px and still reads as smooth.
       - after IDLE_MS with no scrolling / mouse / touch / keys it coasts to a
         stop over RAMP_MS, and an idle page draws nothing at all. any activity
         speeds it back up over RAMP_MS.
       - same coast-down when the window or tab isn't the active one, and the
         same speed-up when you come back. */
    var IDLE_MS = 15000;
    var RAMP_MS = 2000;
    var FPS = 30;

    var repeats = 9;
    var resizeFrame = 0;
    var animation = null;
    var stepEasing = "linear";
    var speed = 1;        // current playback rate, 0 (stopped) .. 1 (full)
    var target = 1;       // where the ramp is heading
    var ramp = null;      // { from, to, start }
    var rampFrame = 0;
    var idleTimer = 0;
    var lastActive = Date.now();
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // smooth S-curve: no jolt when it starts slowing down or speeding up,
    // and it settles gently at the end
    function curve(t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); }

    function applySpeed() {
      if (!animation) return;
      if (speed <= 0) {
        animation.pause();
        return;
      }
      // steps only at full speed: while ramping the steps would turn into
      // visible jumps, so the 2 s ramps run smooth (linear) instead
      animation.effect.updateTiming({ easing: speed >= 1 ? stepEasing : "linear" });
      animation.playbackRate = speed;
      if (animation.playState !== "running") animation.play();
    }

    function rampTo(to) {
      if (!animation || to === target) return;
      target = to;
      ramp = { from: speed, to: to, start: performance.now() };
      if (!rampFrame) rampFrame = requestAnimationFrame(stepRamp);
    }

    function stepRamp(now) {
      rampFrame = 0;
      if (!ramp) return;
      var t = Math.min(1, (now - ramp.start) / RAMP_MS);
      speed = ramp.from + (ramp.to - ramp.from) * curve(t);
      if (t >= 1) { speed = ramp.to; ramp = null; }
      applySpeed();
      if (ramp) rampFrame = requestAnimationFrame(stepRamp);
    }

    // window/tab in use? (focus inside an embedded calendar or video still
    // counts as this window being active)
    function windowActive() {
      return !document.hidden && document.hasFocus();
    }

    function checkIdle() {
      idleTimer = 0;
      var left = IDLE_MS - (Date.now() - lastActive);
      if (left > 0) { idleTimer = setTimeout(checkIdle, left); return; }
      rampTo(0);
    }

    function onActivity(e) {
      // just moving the mouse over a window you're not using doesn't count
      if (e && e.type === "pointermove" && !document.hasFocus()) return;
      lastActive = Date.now();
      if (!idleTimer) idleTimer = setTimeout(checkIdle, IDLE_MS);
      if (!document.hidden) rampTo(1);
    }

    function onWindowChange() {
      // wait a tick: when focus moves into an embed, blur fires first
      setTimeout(function () {
        if (windowActive()) onActivity();
        else rampTo(0);
      }, 0);
    }

    function animate(copyWidth) {
      if (animation) animation.cancel();
      animation = null;
      if (reducedMotion.matches || !track.animate) return;
      var duration = Math.max(8, copyWidth / 55) * 1000;
      stepEasing = "steps(" + Math.round(duration / 1000 * FPS) + ")";
      animation = track.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
        { duration: duration, easing: stepEasing, iterations: Infinity }
      );
      applySpeed(); // keep the current state (e.g. stopped) after a resize
    }

    function fit() {
      var unitWidth = copies[0].getBoundingClientRect().width / repeats;
      if (!marquee.clientWidth || !unitWidth) return;

      var nextRepeats = Math.max(9, Math.ceil(marquee.clientWidth / unitWidth) + 1);
      if (nextRepeats !== repeats) {
        repeats = nextRepeats;
        var text = new Array(repeats + 1).join(marqueeUnit);
        copies[0].textContent = text;
        copies[1].textContent = text;
      }

      var copyWidth = copies[0].getBoundingClientRect().width;
      track.classList.add("is-ready");
      animate(copyWidth);
    }

    function scheduleFit() {
      if (resizeFrame) return; // one measure per frame is plenty
      resizeFrame = 1;
      afterLayout(function () { resizeFrame = 0; fit(); });
    }

    // measure after the first layout, not right after building the bar, so the
    // browser isn't forced to lay out the page early (a forced reflow).
    // document.fonts.ready is only touched then too: just reading it while the
    // page is still being built makes Chrome lay out the whole page on the
    // spot (~50 ms on a slow phone).
    scheduleFit();
    afterLayout(function () {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleFit);
    });
    if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", scheduleFit);
    if (window.ResizeObserver) {
      new window.ResizeObserver(scheduleFit).observe(marquee);
    } else {
      window.addEventListener("resize", scheduleFit, { passive: true });
    }

    // activity: cheap listeners, they only store a time (and restart the
    // marquee if it had stopped)
    ["scroll", "wheel", "pointerdown", "pointermove", "touchstart", "keydown"].forEach(function (type) {
      window.addEventListener(type, onActivity, { passive: true });
    });
    window.addEventListener("focus", onWindowChange);
    window.addEventListener("blur", onWindowChange);
    document.addEventListener("visibilitychange", onWindowChange);
    idleTimer = setTimeout(checkIdle, IDLE_MS);
    // opened in a background tab, or lite mode: start stopped, and the first
    // scroll/touch/mouse move ramps it up
    if (document.hidden || document.documentElement.classList.contains("lite")) {
      speed = 0; target = 0;
    }
  })();

  /* move the sidebar out of the header into <body>. inside the header it was
     stuck in the header's layer, so it couldn't go above the home intro
     without dragging the whole bar over the intro logo too. out here it gets
     its own layer (z-index in header.css): above everything, while the bar
     stays under the intro logo. (the old check only moved it if it was a
     direct child of the header, which it never is, so it never ran.) */
  (function moveNavToBody() {
    var navEl = slot.querySelector("#main-nav");
    if (!navEl) return;
    // it goes inside a screen-sized frame that cuts off anything outside the
    // screen: the closed panel waits just past the right edge, and without
    // the frame phones let you drag the page sideways toward it.
    var frame = document.createElement("div");
    frame.className = "nav-frame";
    frame.appendChild(navEl);
    document.body.appendChild(frame);
  })();

  var topbar = slot.querySelector(".topbar");
  var btn = document.getElementById("nav-button");           // button stays in header; select globally
  var nav = document.getElementById("main-nav");             // nav may have been moved to body
  var overlay = document.querySelector(".nav-overlay");      // select globally too 
  var dropdown = nav.querySelector(".has-dropdown");         // dropdown lives inside the moved nav
  var dropdownLink = dropdown.querySelector(".nav-dropdown-toggle"); // the arrow button

  // basically just marks the current page in the nav.
  var current = nav.querySelector('[data-nav="' + page + '"]');
  if (current) {
    current.classList.add("active");
    current.setAttribute("aria-current", "page");
  }

  // shrink the bar on scroll.
  // home page: while the intro logo is flying up into the bar, the bar stays
  // full size (the flight is aimed at the full-size logo; shrinking mid-flight
  // made it land big and then snap small). once it lands ("intro-finished",
  // from home.js), the bar shrinks normally if the page is scrolled down.
  var introRunning = !!document.querySelector(".intro-splash");
  function onScroll() {
    if (introRunning) return;
    topbar.classList.toggle("shrink", window.scrollY > 120);
  }
  if (introRunning) {
    var endIntro = function () {
      if (!introRunning) return;
      introRunning = false;
      afterLayout(onScroll); // the intro was just removed: measure after layout
    };
    document.addEventListener("intro-finished", endIntro, { once: true });
    setTimeout(endIntro, 3000); // safety net if home.js never runs
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // kick ass slide in panel, little mini slide in nav thingy + overlay + scroll lock,
  // very proud of this if u couldnt tell lol. this is the ONLY nav now, every screen
  // size gets it, so it also shoves focus in there and hands it back when it closes.
  function setSidebar(open) {
    nav.classList.toggle("open", open);
    btn.classList.toggle("open", open);
    overlay.classList.toggle("show", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open);

    if (open) {
      window.setTimeout(function () {
        if (!nav.classList.contains("open")) return;
        var first = nav.querySelector("a");
        if (first) first.focus();
      }, 260);
    } else {
      dropdown.classList.remove("open");
      dropdownLink.setAttribute("aria-expanded", "false");
      if (document.activeElement && nav.contains(document.activeElement)) btn.focus();
    }
  }
  btn.addEventListener("click", function () {
    setSidebar(!nav.classList.contains("open"));
  });
  overlay.addEventListener("click", function () {
    setSidebar(false);
  });

  // when the arrow next to "Our Robots" is clicked, toggle the robot list inside the panel.
  // no hover opening anymore, the bar has no links in it so theres nothing to hover.
  dropdownLink.addEventListener("click", function (e) {
    e.preventDefault();
    var open = dropdown.classList.toggle("open");
    dropdownLink.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("click", function (e) {
    if (!dropdown.contains(e.target)) {
      dropdown.classList.remove("open");
      dropdownLink.setAttribute("aria-expanded", "false");
    }
  });

  // close the sidebar after choosing a link.
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) {
      setSidebar(false);
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      // first Escape folds the robot list (focus back on its arrow),
      // the next one closes the whole panel
      if (dropdown.classList.contains("open")) {
        dropdown.classList.remove("open");
        dropdownLink.setAttribute("aria-expanded", "false");
        dropdownLink.focus();
        return;
      }
      setSidebar(false);
      return;
    }
    var arrow = e.key === "ArrowDown" || e.key === "ArrowUp";
    if ((e.key !== "Tab" && !arrow) || !nav.classList.contains("open")) return;

    // Up/Down arrows walk the same list as Tab/Shift+Tab.
    // the hamburger is in the cycle too, so Tab can reach the button that
    // closes the panel (not just Escape)
    var focusable = [btn].concat(Array.prototype.filter.call(
      nav.querySelectorAll('a[href], button:not([disabled])'),
      function (element) { return element.getClientRects().length > 0; }
    ));

    // step through the list ourselves: the panel lives at the end of <body>,
    // so the browser's own order would wander off into the page
    e.preventDefault();
    var i = focusable.indexOf(document.activeElement);
    var back = e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey);
    if (i === -1) i = back ? 0 : -1;
    focusable[(i + (back ? -1 : 1) + focusable.length) % focusable.length].focus();
  });

  // keyboard: Enter on "Our Robots" first opens the robot list, a second
  // Enter goes to the All Robots page. mouse clicks still go straight there.
  var robotsLink = dropdown.querySelector('a[data-nav="robots"]');
  robotsLink.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || dropdown.classList.contains("open")) return;
    e.preventDefault();
    dropdown.classList.add("open");
    dropdownLink.setAttribute("aria-expanded", "true");
  });

  // the first Tab press shows every fade-in section at once (no waiting for
  // them to scroll into view), so keyboard users never land on something
  // invisible. removing .reveal-on turns the whole fade system off.
  document.addEventListener("keydown", function (e) {
    if (e.key === "Tab") document.documentElement.classList.remove("reveal-on");
  });

  // keyboard users: when Tab (or Shift+Tab) lands on something in the page,
  // scroll it to the middle of the screen right away, so it never ends up
  // under the bar or the hanging logo and the page doesn't jump to the edges.
  // mouse clicks don't count, only focus that shows the ring (:focus-visible).
  // the side panel is left alone, it has its own layout.
  document.addEventListener("focusin", function (e) {
    var el = e.target;
    if (!el.scrollIntoView || nav.contains(el) || el.closest("#site-header")) return;
    try { if (!el.matches(":focus-visible")) return; } catch (err) { return; }
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
  });

  // copies team email to clipboard 
  var address = "contact@team6722.com";
  // the nav (and this button) was moved to <body> above, so search the whole page
  function openMail() {
    window.location.href = "mailto:" + address;
  }
  document.querySelectorAll(".copy-email").forEach(function (emailBtn) {
    emailBtn.addEventListener("click", function () {
      function done() {
        document.querySelectorAll(".copy-email").forEach(function (b) {
          b.textContent = "Copied!";
          setTimeout(function () {
            b.textContent = "Email";
          }, 1500);
        });
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).then(done).catch(openMail);
      } else {
        openMail();
      }
    });
  });

  /* ---------- the nav flash ----------
     only "All Robots" (ALL ROBOTS), "Sponsor" (WE LOVE OUR SPONSORS!) and
     Aftershock (AFTERSHOCK, in Orbitron, from the menu or the robots page) get
     it: the screen fades to deep purple with the words, then the
     page changes (~0.5 s). every other link goes to its page instantly.
     only ever animates opacity, so its free. */
  (function () {
    var flashing = false;
    var reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // the menu lives in <body> (moved above), so listen on the document and
    // only react to links in the bar or the menu
    document.addEventListener("click", function (e) {
      if (!e.target.closest) return;
      var aftershockCard = e.target.closest("a.aftershock-card");
      if (
        !aftershockCard &&
        !(slot.contains(e.target) || (nav && nav.contains(e.target)))
      ) return;
      if (
        reduced || flashing || e.defaultPrevented ||
        e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
      ) return;

      var a = e.target.closest ? e.target.closest("a[href]") : null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;

      var url = a.getAttribute("href");
      // only our own pages: no anchors, no external stuff, no mailto
      if (!url || url.charAt(0) === "#" || /^(https?:)?\/\//i.test(url) || /^mailto:/i.test(url)) return;

      var words = "";
      var wait = 0;
      var textClass = "";
      if (a.classList.contains("font-aftershock") || a.classList.contains("aftershock-card")) {
        words = "AFTERSHOCK";
        textClass = "nav-flash-text--aftershock";
      } else if (a.getAttribute("data-nav") === "robots") {
        words = "ALL ROBOTS";
      } else if (a.classList.contains("nav-cta")) {
        words = "WE LOVE OUR SPONSORS!";
        wait = 0; // kept so a longer hold can be added back if wanted
      }

      // every other link changes page instantly, no flash
      if (!words) return;

      if (!document.body.animate) return; // no web animations api, just go
      e.preventDefault();
      flashing = true;
      flash(url, words, wait, textClass);
    });

    function flash(url, words, wait, textClass) {
      var box = document.createElement("div");
      box.className = "nav-flash";
      var text = null;
      if (words) {
        text = document.createElement("span");
        text.className = "nav-flash-text" + (textClass ? " " + textClass : "");
        text.textContent = words;
        box.appendChild(text);
      }
      document.body.appendChild(box);

      var go = function () { location.href = url; };

      // no white blink: the deep purple screen fades straight in with the words
      var fade = box.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 80, easing: "linear", fill: "forwards" }
      );

      fade.finished.then(function () {
        if (text) {
          text.animate(
            [{ opacity: 0, transform: "scale(0.88)" }, { opacity: 1, transform: "none" }],
            { duration: 150, easing: "ease-out", fill: "forwards" }
          );
        }
        // ~0.5 s total for the text screens
        setTimeout(go, 420 + wait);
      }).catch(go);
    }
  })();
})();
