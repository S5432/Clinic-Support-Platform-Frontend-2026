// Runs before first paint so the page never flashes the wrong theme.
(function () {
  var theme = "light";
  try {
    var pref = localStorage.getItem("carelingua.theme") || "system";
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    theme =
      pref === "light"
        ? "light"
        : pref === "dark"
          ? "dark"
          : prefersDark
            ? "dark"
            : "light";
  } catch (e) {
    /* storage blocked: fall back to light */
  }
  document.documentElement.setAttribute("data-theme", theme);
})();
