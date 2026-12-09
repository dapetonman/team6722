/* ==========================================================
   CALENDAR PRIZE FUNDRAISER WINNERS (home page)
   reads the published Google Sheet as CSV and draws the 12 days as cards.

   the sheet is the only thing anyone has to edit: fill in Ticket #, Winner
   and Member Sold for a day and the site picks it up on its own (open pages
   re-check every 2 minutes). Google itself can take up to ~5 minutes to
   publish a change to the CSV.

   columns are found by their HEADER NAME, not position, so they can be
   moved around in the sheet:
     Day Of Cheer | Prize | Ticket # | Winner | Member Sold
   a header just has to contain "day", "prize", "ticket", "winner",
   "member"/"sold" (any capitalization).

   where it lives in the page: <div class="winners" data-csv="...">.
   everything is built with textContent, never innerHTML, so nothing typed
   into the sheet can run as code on the site.
   ========================================================== */
(function () {
  "use strict";

  var box = document.querySelector(".winners[data-csv]");
  if (!box || !window.fetch) return; // old browser: the sheet link stays

  var CSV_URL = box.getAttribute("data-csv");
  var REFRESH_MS = 2 * 60 * 1000;
  var STORE_KEY = "led-winners-csv";

  var board = box.querySelector(".winners-board");
  var status = box.querySelector(".winners-status");
  var lastCsv = null;
  var refreshTimer = 0;
  var loading = false;
  var started = false; // true once the section has come near the screen

  /* ---------- CSV parsing (handles quotes, commas in quotes, CRLF) ---------- */
  function parseCsv(text) {
    var rows = [], row = [], field = "", i = 0, q = false, c;
    text = text.replace(/^﻿/, "");
    for (; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else q = false;
        } else field += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += c;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  // which column is which, from the header row
  function findColumns(header) {
    var cols = { day: -1, prize: -1, ticket: -1, winner: -1, seller: -1 };
    header.forEach(function (h, i) {
      h = h.trim().toLowerCase();
      if (cols.day < 0 && /day/.test(h)) cols.day = i;
      else if (cols.prize < 0 && /prize/.test(h)) cols.prize = i;
      else if (cols.ticket < 0 && /ticket/.test(h)) cols.ticket = i;
      else if (cols.winner < 0 && /winner/.test(h)) cols.winner = i;
      else if (cols.seller < 0 && /member|sold|seller/.test(h)) cols.seller = i;
    });
    // fall back to the sheet's normal order for anything not found
    ["day", "prize", "ticket", "winner", "seller"].forEach(function (k, i) {
      if (cols[k] < 0) cols[k] = i;
    });
    return cols;
  }

  function toDays(rows) {
    if (!rows.length) return [];
    var cols = findColumns(rows[0]);
    var days = [];
    rows.slice(1).forEach(function (r) {
      function get(k) { return (r[cols[k]] || "").trim(); }
      var day = get("day"), prize = get("prize");
      if (!day && !prize) return; // blank row
      var ticket = get("ticket").replace(/^#+\s*/, "");
      days.push({
        day: day,
        prize: prize,
        ticket: ticket,
        winner: get("winner"),
        seller: get("seller")
      });
    });
    return days;
  }

  // "Home Depot $100" -> { store: "Home Depot", amount: "$100" }
  function splitPrize(prize) {
    var m = prize.match(/\$\s?[\d,]+(?:\.\d\d)?/);
    if (!m) return { store: prize, amount: "" };
    var store = (prize.slice(0, m.index) + prize.slice(m.index + m[0].length))
      .replace(/\s+/g, " ").replace(/^[\s\-:]+|[\s\-:]+$/g, "");
    return { store: store, amount: m[0].replace(/\s/g, ""), value: parseFloat(m[0].replace(/[$,\s]/g, "")) };
  }

  /* ---------- drawing ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function render(days, changed) {
    if (!days.length) { showError(); return; }
    var drawn = days.filter(function (d) { return d.winner || d.ticket; });
    var next = days.filter(function (d) { return !d.winner && !d.ticket; })[0];
    var top = Math.max.apply(null, days.map(function (d) { return splitPrize(d.prize).value || 0; }));

    var list = el("ol", "winners-grid");
    days.forEach(function (d) {
      var p = splitPrize(d.prize);
      var isDrawn = !!(d.winner || d.ticket);
      var li = el("li", "winner-card " + (isDrawn ? "is-drawn" : d === next ? "is-next" : "is-upcoming"));
      if (p.value && p.value === top) li.classList.add("is-top");
      if (changed && changed.indexOf(d.day) !== -1) li.classList.add("is-new");

      var head = el("div", "winner-head");
      head.appendChild(el("span", "winner-day", d.day));
      head.appendChild(el("span", "winner-chip",
        isDrawn ? "Drawn" : d === next ? "Up next" : "Coming up"));
      li.appendChild(head);

      var prize = el("p", "winner-prize");
      if (p.amount) prize.appendChild(el("span", "winner-amount", p.amount));
      if (p.store) prize.appendChild(el("span", "winner-store", p.store));
      li.appendChild(prize);

      var who = el("div", "winner-who");
      if (isDrawn) {
        who.appendChild(el("p", "winner-name", d.winner || "Winner being contacted"));
        var meta = el("p", "winner-meta");
        if (d.ticket) meta.appendChild(el("span", "winner-ticket", "Ticket #" + d.ticket));
        if (d.seller) meta.appendChild(el("span", "winner-seller", "Sold by " + d.seller));
        if (meta.childNodes.length) who.appendChild(meta);
      } else {
        who.appendChild(el("p", "winner-wait", "Not drawn yet"));
      }
      li.appendChild(who);
      list.appendChild(li);
    });

    board.textContent = "";
    board.appendChild(list);
    board.removeAttribute("aria-busy");

    var summary = drawn.length + " of " + days.length + " prizes drawn";
    if (!next) summary = "All " + days.length + " prizes drawn. Congratulations to every winner!";
    else if (next.prize) summary += " · Next: " + next.day + ", " + next.prize;
    status.textContent = summary;
    box.classList.remove("is-error");
  }

  function showError() {
    // only if nothing is showing yet: a failed refresh keeps the last good data
    if (lastCsv) return;
    box.classList.add("is-error");
    board.removeAttribute("aria-busy");
    status.textContent = "The winners list couldn’t load right now.";
  }

  function apply(csv, fromNetwork) {
    if (csv === lastCsv) return;
    var oldDays = lastCsv ? toDays(parseCsv(lastCsv)) : null;
    var days = toDays(parseCsv(csv));
    var changed = null;
    // a refresh that brings a new winner: make that card glow once
    if (oldDays && fromNetwork) {
      changed = days.filter(function (d, i) {
        var o = oldDays[i];
        return (d.winner || d.ticket) && (!o || o.winner !== d.winner || o.ticket !== d.ticket);
      }).map(function (d) { return d.day; });
    }
    lastCsv = csv;
    render(days, changed);
    if (fromNetwork) {
      try { localStorage.setItem(STORE_KEY, csv); } catch (e) { /* private mode */ }
    }
  }

  function load() {
    if (loading || document.hidden) return;
    loading = true;
    // no-cache: always ask Google if the sheet changed (it answers fast when
    // it didn't). credentials omitted: no Google cookies are sent.
    fetch(CSV_URL, { cache: "no-cache", credentials: "omit" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then(function (csv) {
        // a sign-in page or error page instead of CSV: ignore it
        if (/^\s*</.test(csv)) throw new Error("not CSV");
        apply(csv, true);
      })
      .catch(function () { showError(); })
      .then(function () { loading = false; schedule(); });
  }

  function schedule() {
    clearTimeout(refreshTimer);
    if (!document.hidden) refreshTimer = setTimeout(load, REFRESH_MS);
  }

  // coming back to the tab: check right away (if the last check is stale,
  // the timer was stopped while hidden)
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) { if (started) load(); }
    else clearTimeout(refreshTimer);
  });

  status.textContent = "Loading winners\u2026";

  // show the last copy this browser saw instantly, then check for news
  try {
    var saved = localStorage.getItem(STORE_KEY);
    if (saved) apply(saved, false);
  } catch (e) { /* storage blocked */ }

  // first download only once the section is getting close, so visitors who
  // never scroll that far don't download it
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      started = true;
      load();
    }, { rootMargin: "800px 0px" });
    io.observe(box);
  } else {
    started = true;
    load();
  }
})();
