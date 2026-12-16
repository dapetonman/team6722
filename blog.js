/* ==========================================================
   BLOG (pages/blog.html)
   posts come from a Google Form -> its linked Google Sheet. a mentor ticks
   the "Publish" box on a post, and the sheet's "Website" tab (a QUERY that
   keeps only ticked rows, without names) is published to the web as CSV.
   that CSV is all this page reads, so nothing unapproved is ever public.

   columns (found by header name, any order):
     Timestamp | Title | Post
   every post is credited to "LED Robotics".

   writing a post: a blank line starts a new paragraph, lines starting with
   "- " become a bullet list, and links / emails become clickable. all text
   goes in with textContent (never innerHTML), so nothing typed into the
   form can run as code on the site.

   open pages re-check the sheet every 2 minutes. Google can take ~5 minutes
   to publish a change to the CSV.
   ========================================================== */
(function () {
  "use strict";

  var box = document.querySelector(".blog[data-csv]");
  if (!box || !window.fetch || !window.ledSheet) return;

  var CSV_URL = box.getAttribute("data-csv");
  var REFRESH_MS = 2 * 60 * 1000;
  var STORE_KEY = "led-blog-csv";
  var PAGE_SIZE = 10;
  var AUTHOR = "LED Robotics";

  var list = box.querySelector(".blog-posts");
  var status = box.querySelector(".blog-status");
  var moreBtn = box.querySelector(".blog-more");
  var lastCsv = null;
  var posts = [];
  var shown = PAGE_SIZE;
  var refreshTimer = 0;
  var loading = false;
  var jumped = false; // already scrolled to a #post-... link

  /* ---------- reading the sheet ---------- */

  // "12/16/2026 14:03:22" (how Sheets writes form timestamps), or ISO
  function parseDate(text) {
    var m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (m) return new Date(+m[3], +m[1] - 1, +m[2], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    m = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    return null;
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function toPosts(rows) {
    if (!rows.length) return [];
    var cols = window.ledSheet.columns(rows[0], {
      date: /timestamp|date/, title: /title/, body: /post|text|body|message/
    });
    if (cols.body < 0) return [];
    var out = [];
    rows.slice(1).forEach(function (r, i) {
      function get(k) { return cols[k] < 0 ? "" : (r[cols[k]] || "").trim(); }
      var body = get("body");
      if (!body) return; // blank row
      var date = parseDate(get("date"));
      out.push({
        title: get("title"),
        body: body,
        date: date,
        // a stable link for each post: its timestamp, e.g. #post-20261216140322
        id: date
          ? "post-" + date.getFullYear() + pad(date.getMonth() + 1) + pad(date.getDate()) +
            pad(date.getHours()) + pad(date.getMinutes()) + pad(date.getSeconds())
          : "post-row-" + (i + 2),
        order: i
      });
    });
    // newest first (the sheet already sorts, but don't rely on it)
    out.sort(function (a, b) {
      var at = a.date ? a.date.getTime() : 0, bt = b.date ? b.date.getTime() : 0;
      return bt - at || b.order - a.order;
    });
    return out;
  }

  /* ---------- drawing ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // plain text with clickable links and emails
  var LINK_RE = /(https?:\/\/[^\s<>"]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
  function addInline(parent, text) {
    var last = 0, m;
    LINK_RE.lastIndex = 0;
    while ((m = LINK_RE.exec(text))) {
      var raw = m[0];
      // a sentence's closing punctuation isn't part of the link
      var trail = raw.match(/[.,!?;:)\]'"]+$/);
      if (trail) raw = raw.slice(0, -trail[0].length);
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var a = el("a", null, raw);
      if (raw.indexOf("@") !== -1 && raw.indexOf("://") === -1) {
        a.href = "mailto:" + raw;
      } else {
        a.href = raw;
        a.target = "_blank";
        a.rel = "noopener";
      }
      parent.appendChild(a);
      last = m.index + raw.length;
      LINK_RE.lastIndex = last;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }

  // blank line = new paragraph, "- " / "• " / "* " lines = bullet list,
  // single line breaks inside a paragraph are kept
  function addBody(parent, text) {
    text.replace(/\r\n?/g, "\n").split(/\n\s*\n/).forEach(function (block) {
      var para = null, ul = null;
      block.split("\n").forEach(function (line) {
        var bullet = line.match(/^\s*[-•*]\s+(.*)$/);
        if (bullet) {
          para = null;
          if (!ul) ul = parent.appendChild(el("ul"));
          addInline(ul.appendChild(el("li")), bullet[1]);
        } else if (line.trim()) {
          ul = null;
          if (para) para.appendChild(el("br"));
          else para = parent.appendChild(el("p"));
          addInline(para, line.trim());
        }
      });
    });
  }

  function formatDate(d) {
    try {
      return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    } catch (e) {
      return (d.getMonth() + 1) + "/" + d.getDate() + "/" + d.getFullYear();
    }
  }

  function renderPost(p) {
    var art = el("article", "card blog-post");
    art.id = p.id;
    if (p.date) {
      var t = el("time", "blog-date", formatDate(p.date));
      t.setAttribute("datetime", p.date.getFullYear() + "-" + pad(p.date.getMonth() + 1) + "-" + pad(p.date.getDate()));
      art.appendChild(t);
    }
    if (p.title) art.appendChild(el("h2", "blog-title", p.title));
    var body = el("div", "blog-body");
    addBody(body, p.body);
    art.appendChild(body);
    art.appendChild(el("p", "blog-by", AUTHOR));
    return art;
  }

  function render() {
    // a link to an older post (#post-...) opens enough pages to show it
    var hash = decodeURIComponent((location.hash || "").slice(1));
    if (hash && !jumped) {
      posts.forEach(function (p, i) { if (p.id === hash && i >= shown) shown = i + 1; });
    }

    list.textContent = "";
    posts.slice(0, shown).forEach(function (p) { list.appendChild(renderPost(p)); });
    list.removeAttribute("aria-busy");
    moreBtn.hidden = posts.length <= shown;

    status.textContent = posts.length ? "" : "No posts yet. Check back soon!";
    box.classList.remove("is-error");

    if (hash && !jumped) {
      var target = document.getElementById(hash);
      if (target) { jumped = true; target.scrollIntoView(); }
    }
  }

  function showError() {
    if (lastCsv) return; // a failed refresh keeps the last good posts
    box.classList.add("is-error");
    list.removeAttribute("aria-busy");
    status.textContent = "Posts couldn’t load right now. Please try again later.";
  }

  function apply(csv, fromNetwork) {
    if (csv === lastCsv) return;
    lastCsv = csv;
    posts = toPosts(window.ledSheet.parse(csv));
    render();
    if (fromNetwork) {
      try { localStorage.setItem(STORE_KEY, csv); } catch (e) { /* storage blocked */ }
    }
  }

  function load() {
    if (loading || document.hidden) return;
    loading = true;
    fetch(CSV_URL, { cache: "no-cache", credentials: "omit" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then(function (csv) {
        if (/^\s*</.test(csv)) throw new Error("not CSV"); // an error/sign-in page
        apply(csv, true);
      })
      .catch(function () { showError(); })
      .then(function () { loading = false; schedule(); });
  }

  function schedule() {
    clearTimeout(refreshTimer);
    if (!document.hidden) refreshTimer = setTimeout(load, REFRESH_MS);
  }

  moreBtn.addEventListener("click", function () {
    var firstNew = shown;
    shown += PAGE_SIZE;
    render();
    // move keyboard focus to the first newly shown post
    var next = list.children[firstNew];
    if (next) { next.tabIndex = -1; next.focus(); }
  });

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) load();
    else clearTimeout(refreshTimer);
  });

  status.textContent = "Loading posts…";
  try {
    var saved = localStorage.getItem(STORE_KEY);
    if (saved) apply(saved, false);
  } catch (e) { /* storage blocked */ }
  load();
})();
