/* ==========================================================
   csv.js - shared helpers for pages that read a published Google Sheet
   (the home page's winners board, the blog). load it BEFORE them.

     ledSheet.parse(text)            -> rows (arrays of strings)
     ledSheet.columns(header, tests) -> { key: column index or -1 }

   tests = { key: /regex/ }: the first header that matches a key's regex
   (any capitalization) is that key's column, so columns can be moved
   around in the sheet without breaking the site.
   ========================================================== */
(function () {
  "use strict";

  // RFC 4180 CSV: quoted fields, commas and line breaks inside quotes, "" for
  // a quote, CRLF or LF line ends, and a leading byte-order mark
  function parse(text) {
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

  function columns(header, tests) {
    var cols = {}, used = {};
    Object.keys(tests).forEach(function (key) {
      cols[key] = -1;
      for (var i = 0; i < header.length; i++) {
        if (!used[i] && tests[key].test(header[i].trim().toLowerCase())) {
          cols[key] = i;
          used[i] = true;
          break;
        }
      }
    });
    return cols;
  }

  window.ledSheet = { parse: parse, columns: columns };
})();
