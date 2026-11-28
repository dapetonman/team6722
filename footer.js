/* ==========================================================
   FOOTER — one copy for the whole site.
   every page has <div id="site-footer"></div> where the footer goes,
   and loads this file at the bottom of <body>. to change the footer
   (links, credit line, anything), edit it HERE, not in the pages.

   links are built from the page's data-base (the path back to the site
   root, "" | "../" | "../../"), read from #site-footer or, if it isn't
   set there, from #site-header like header.js uses.
   ========================================================== */
(function () {
  var slot = document.getElementById("site-footer");
  if (!slot) return;

  var header = document.getElementById("site-header");
  var base = slot.getAttribute("data-base");
  if (base === null && header) base = header.getAttribute("data-base");
  base = base || "";
  if (base && base.charAt(base.length - 1) !== "/") base += "/";

  // [text, link, opens in a new tab?]
  var links = [
    ["Home", base + "index.html"],
    ["Our team", base + "pages/team.html"],
    ["Sponsor us", base + "pages/sponsorship.html"],
    ["All robots", base + "pages/robots.html"],
    ["View site source on GitHub", "https://github.com/dapetonman/team6722", true],
    ["Website feedback", "https://forms.gle/s6RCjAgyzZ24tDhS7", true],
    ["Back to top", "#top"]
  ];

  var linkHtml = links
    .map(function (l) {
      var external = l[2] ? ' target="_blank" rel="noopener"' : "";
      return '<a href="' + l[1] + '"' + external + ">" + l[0] + "</a>";
    })
    .join(" &middot;\n      ");

  slot.className = "site-footer";
  slot.innerHTML =
    "<p>&copy; LED Robotics Team 6722 &mdash; New Port Richey, FL.</p>" +
    "<p>" + linkHtml + "</p>" +
    '<p class="site-credit">Website Made With Love By Preston Espinosa</p>';
})();
