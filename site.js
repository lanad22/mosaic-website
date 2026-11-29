// Shared behaviour for every page.
(function () {

  // Back button: if the visitor came from this site, go back in history so they
  // land exactly where they were. Otherwise follow the link (the homepage section).
  document.querySelectorAll("[data-back]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      try {
        var ref = document.referrer ? new URL(document.referrer) : null;
        if (ref && ref.origin === location.origin && ref.href !== location.href && history.length > 1) {
          e.preventDefault();
          history.back();
        }
      } catch (err) { /* fall back to the link */ }
    });
  });

  // Comic tiles (homepage), in two diagonal pairs: "a" (panels 1 and 4) and "b" (panels 2 and 3).
  // Pair a starts open. Once, when the tiles come into view, a closes and b opens.
  // After that, clicking any tile opens or closes its pair; both pairs can be open together.
  var tileGroup = document.querySelector(".tiles");
  if (tileGroup) {
    var tiles = Array.prototype.slice.call(tileGroup.querySelectorAll(".tile"));
    var touched = false;
    var setPair = function (pair, open) {
      tiles.forEach(function (t) {
        if (t.getAttribute("data-pair") !== pair) return;
        t.classList.toggle("open", open);
        t.setAttribute("aria-pressed", open);
      });
    };
    var isOpen = function (pair) {
      return tiles.some(function (t) { return t.getAttribute("data-pair") === pair && t.classList.contains("open"); });
    };
    tiles.forEach(function (t) {
      t.addEventListener("click", function () {
        touched = true;
        var pair = t.getAttribute("data-pair");
        setPair(pair, !isOpen(pair));
      });
    });
    if ("IntersectionObserver" in window) {
      var seen = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        seen.disconnect();
        setTimeout(function () {
          if (touched) return;
          setPair("a", false);
          setPair("b", true);
        }, 900);
      }, { threshold: 0.6 });
      seen.observe(tileGroup);
    }
  }

  // Homepage: underline the menu item for the section currently on screen.
  var links = Array.prototype.slice.call(document.querySelectorAll('.site-header nav a[href^="#"]'));
  if (!links.length || !("IntersectionObserver" in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove("is-active"); });
      byId[entry.target.id].classList.add("is-active");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(byId).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) observer.observe(el);
  });
})();
