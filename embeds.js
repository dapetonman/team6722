/* ==========================================================
   CLICK-TO-LOAD EMBEDS (home page video + calendar, sponsor page Facebook).
   nothing from YouTube / Google / Facebook loads until the button is
   pressed. markup: <div class="deferred-embed" data-src=... data-title=...>
   with a <button class="embed-load"> inside.

   embeds full of links (calendar, Facebook page) get data-lock="name":
   once loaded they're ONE Tab stop, Enter goes inside, and when focus comes
   back out (click or Tab past it) they lock again but stay loaded.
   note: the embedded site keeps every key pressed inside its frame to
   itself, so Esc there can't be heard by this page.
   ========================================================== */
(function () {
  function lockEmbed(container, frame) {
    function lock() {
      frame.tabIndex = -1;
      container.tabIndex = 0;
      container.classList.add("embed-locked");
    }
    lock();
    container.setAttribute("aria-label",
      (container.getAttribute("data-title") || "Embedded content") +
      ". Press Enter to use the " + container.getAttribute("data-lock") + ".");
    container.addEventListener("keydown", function (e) {
      if (e.target !== container || e.key !== "Enter") return;
      e.preventDefault();
      frame.tabIndex = 0;
      container.removeAttribute("tabindex");
      container.classList.remove("embed-locked");
      frame.focus();
    });
    document.addEventListener("focusin", function (e) {
      if (e.target !== frame && e.target !== container && !container.classList.contains("embed-locked")) lock();
    });
    container.focus();
  }

  document.querySelectorAll(".deferred-embed").forEach(function (container) {
    var button = container.querySelector(".embed-load");
    if (!button) return;

    button.addEventListener("click", function () {
      var frame = document.createElement("iframe");
      frame.src = container.getAttribute("data-src");
      frame.title = container.getAttribute("data-title") || "Embedded content";
      frame.loading = "eager";
      frame.referrerPolicy = container.getAttribute("data-referrerpolicy") || "strict-origin-when-cross-origin";
      var allow = container.getAttribute("data-allow");
      if (allow) frame.allow = allow;
      if (container.classList.contains("deferred-embed--video")) frame.allowFullscreen = true;
      if (container.classList.contains("deferred-embed--calendar")) {
        frame.width = "800";
        frame.height = "600";
        frame.scrolling = "yes";
      }
      if (container.classList.contains("deferred-embed--facebook")) {
        frame.width = "500";
        frame.height = "600";
      }
      container.replaceChild(frame, button);
      // the button that had focus is gone; hand focus to what replaced it so
      // the next Tab carries on from here instead of the top of the page
      if (container.hasAttribute("data-lock")) lockEmbed(container, frame);
      else frame.focus();
    });
  });
})();
