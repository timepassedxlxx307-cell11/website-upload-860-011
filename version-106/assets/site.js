(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function normalize(value) {
    return String(value || "").toLowerCase().trim();
  }

  function initializeMenu() {
    var button = document.querySelector("[data-menu-toggle]");
    var menu = document.querySelector("[data-mobile-menu]");
    if (!button || !menu) {
      return;
    }
    button.addEventListener("click", function () {
      menu.classList.toggle("is-open");
    });
  }

  function initializeHero() {
    var root = document.querySelector("[data-hero-carousel]");
    if (!root) {
      return;
    }
    var slides = Array.prototype.slice.call(root.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(root.querySelectorAll(".hero-dot"));
    if (slides.length < 2) {
      return;
    }
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, position) {
        slide.classList.toggle("is-active", position === index);
      });
      dots.forEach(function (dot, position) {
        dot.classList.toggle("is-active", position === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        show(Number(dot.getAttribute("data-hero-dot")) || 0);
        start();
      });
    });
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    start();
  }

  function fillSelect(select, values) {
    if (!select || select.options.length > 1) {
      return;
    }
    values.forEach(function (value) {
      if (!value) {
        return;
      }
      var option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  }

  function initializeFilters() {
    var grid = document.querySelector("[data-filter-grid]");
    if (!grid) {
      return;
    }
    var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-movie-card]"));
    var searchInput = document.querySelector("[data-search-input]");
    var typeFilter = document.querySelector("[data-type-filter]");
    var regionFilter = document.querySelector("[data-region-filter]");
    var sortFilter = document.querySelector("[data-sort-filter]");
    var types = Array.from(new Set(cards.map(function (card) {
      return card.getAttribute("data-type") || "";
    }))).sort();
    var regions = Array.from(new Set(cards.map(function (card) {
      return card.getAttribute("data-region") || "";
    }))).sort();
    fillSelect(typeFilter, types);
    fillSelect(regionFilter, regions);

    function compareCards(a, b) {
      var mode = sortFilter ? sortFilter.value : "default";
      if (mode === "rating") {
        return Number(b.getAttribute("data-rating")) - Number(a.getAttribute("data-rating"));
      }
      if (mode === "year") {
        return Number(b.getAttribute("data-year")) - Number(a.getAttribute("data-year"));
      }
      if (mode === "title") {
        return (a.getAttribute("data-title") || "").localeCompare(b.getAttribute("data-title") || "", "zh-CN");
      }
      return 0;
    }

    function refresh() {
      var query = normalize(searchInput && searchInput.value);
      var type = typeFilter ? typeFilter.value : "all";
      var region = regionFilter ? regionFilter.value : "all";
      cards.sort(compareCards).forEach(function (card) {
        grid.appendChild(card);
        var words = normalize(card.getAttribute("data-words"));
        var matchesQuery = !query || words.indexOf(query) !== -1;
        var matchesType = type === "all" || card.getAttribute("data-type") === type;
        var matchesRegion = region === "all" || card.getAttribute("data-region") === region;
        card.classList.toggle("is-hidden", !(matchesQuery && matchesType && matchesRegion));
      });
    }

    [searchInput, typeFilter, regionFilter, sortFilter].forEach(function (control) {
      if (control) {
        control.addEventListener("input", refresh);
        control.addEventListener("change", refresh);
      }
    });
    refresh();
  }

  ready(function () {
    initializeMenu();
    initializeHero();
    initializeFilters();
  });
})();
