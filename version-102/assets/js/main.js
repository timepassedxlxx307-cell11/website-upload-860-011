(function () {
  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function one(selector, root) {
    return (root || document).querySelector(selector);
  }

  function normalized(value) {
    return (value || "").toString().trim().toLowerCase();
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupNavigation();
    setupHero();
    setupFilters();
    setupPlayers();
  });

  function setupNavigation() {
    var button = one("[data-nav-toggle]");
    var menu = one("[data-nav-menu]");
    if (!button || !menu) {
      return;
    }
    button.addEventListener("click", function () {
      menu.classList.toggle("is-open");
      button.textContent = menu.classList.contains("is-open") ? "×" : "☰";
    });
  }

  function setupHero() {
    var hero = one("[data-hero]");
    if (!hero) {
      return;
    }
    var slides = all(".hero-slide", hero);
    var dots = all("[data-hero-dot]", hero);
    var picks = all("[data-hero-pick]", hero);
    var prev = one("[data-hero-prev]", hero);
    var next = one("[data-hero-next]", hero);
    var current = 0;
    var timer = null;

    function activate(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === current);
        slide.setAttribute("aria-hidden", i === current ? "false" : "true");
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === current);
      });
      picks.forEach(function (pick, i) {
        pick.classList.toggle("is-active", i === current);
      });
    }

    function restart() {
      if (timer) {
        window.clearInterval(timer);
      }
      if (slides.length > 1) {
        timer = window.setInterval(function () {
          activate(current + 1);
        }, 5200);
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        activate(Number(dot.getAttribute("data-hero-dot")) || 0);
        restart();
      });
    });

    picks.forEach(function (pick) {
      pick.addEventListener("mouseenter", function () {
        activate(Number(pick.getAttribute("data-hero-pick")) || 0);
        restart();
      });
    });

    if (prev) {
      prev.addEventListener("click", function () {
        activate(current - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        activate(current + 1);
        restart();
      });
    }

    activate(0);
    restart();
  }

  function setupFilters() {
    var panel = one("[data-filter-panel]");
    var list = one("[data-card-list]");
    if (!panel || !list) {
      return;
    }
    var cards = all(".movie-card", list);
    var queryInput = one("[data-filter-query]", panel);
    var categorySelect = one("[data-filter-category]", panel);
    var yearSelect = one("[data-filter-year]", panel);
    var regionSelect = one("[data-filter-region]", panel);
    var typeSelect = one("[data-filter-type]", panel);
    var empty = one("[data-empty-state]");
    var params = new URLSearchParams(window.location.search);

    if (queryInput && params.get("q")) {
      queryInput.value = params.get("q");
    }

    function valueOf(el) {
      return el ? normalized(el.value) : "";
    }

    function apply() {
      var query = valueOf(queryInput);
      var category = valueOf(categorySelect);
      var year = valueOf(yearSelect);
      var region = valueOf(regionSelect);
      var type = valueOf(typeSelect);
      var visible = 0;
      cards.forEach(function (card) {
        var text = normalized(card.getAttribute("data-search"));
        var ok = true;
        if (query && text.indexOf(query) === -1) {
          ok = false;
        }
        if (category && normalized(card.getAttribute("data-category")) !== category) {
          ok = false;
        }
        if (year && normalized(card.getAttribute("data-year")) !== year) {
          ok = false;
        }
        if (region && normalized(card.getAttribute("data-region")) !== region) {
          ok = false;
        }
        if (type && normalized(card.getAttribute("data-type")) !== type) {
          ok = false;
        }
        card.hidden = !ok;
        if (ok) {
          visible += 1;
        }
      });
      if (empty) {
        empty.hidden = visible !== 0;
      }
    }

    [queryInput, categorySelect, yearSelect, regionSelect, typeSelect].forEach(function (control) {
      if (!control) {
        return;
      }
      control.addEventListener("input", apply);
      control.addEventListener("change", apply);
    });

    panel.addEventListener("submit", function (event) {
      event.preventDefault();
      apply();
    });

    apply();
  }

  function setupPlayers() {
    all("[data-hls]").forEach(function (shell) {
      var video = one("video", shell);
      var start = one(".player-start", shell);
      var url = shell.getAttribute("data-hls");
      var hls = null;
      var loaded = false;

      if (!video || !url) {
        return;
      }

      function attach() {
        if (loaded) {
          return;
        }
        loaded = true;
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = url;
        } else if (window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
          hls.loadSource(url);
          hls.attachMedia(video);
        } else {
          video.src = url;
        }
        shell.classList.add("is-ready");
      }

      function play() {
        attach();
        var promise = video.play();
        if (promise && typeof promise.catch === "function") {
          promise.catch(function () {});
        }
      }

      if (start) {
        start.addEventListener("click", play);
      }

      video.addEventListener("click", function () {
        if (!loaded) {
          play();
        }
      });

      video.addEventListener("play", function () {
        shell.classList.add("is-playing");
      });

      video.addEventListener("pause", function () {
        shell.classList.remove("is-playing");
      });

      window.addEventListener("pagehide", function () {
        if (hls && typeof hls.destroy === "function") {
          hls.destroy();
        }
      });
    });
  }
})();
