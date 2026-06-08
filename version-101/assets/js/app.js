(function () {
  function selectAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function normalize(value) {
    return String(value || "").toLowerCase().trim();
  }

  function initImages() {
    selectAll("img").forEach(function (image) {
      image.addEventListener(
        "error",
        function () {
          image.classList.add("image-missing");
        },
        { once: true }
      );
    });
  }

  function initMenu() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var menu = document.querySelector("[data-mobile-nav]");
    if (!toggle || !menu) return;
    toggle.addEventListener("click", function () {
      menu.classList.toggle("is-open");
    });
  }

  function initHero() {
    var hero = document.querySelector("[data-hero]");
    if (!hero) return;
    var slides = selectAll("[data-hero-slide]", hero);
    var dots = selectAll("[data-hero-dot]", hero);
    var prev = hero.querySelector("[data-hero-prev]");
    var next = hero.querySelector("[data-hero-next]");
    var current = 0;
    var timer = null;

    function show(index) {
      if (!slides.length) return;
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, position) {
        slide.classList.toggle("is-active", position === current);
      });
      dots.forEach(function (dot, position) {
        dot.classList.toggle("is-active", position === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    function stop() {
      if (timer) window.clearInterval(timer);
    }

    if (prev) {
      prev.addEventListener("click", function () {
        show(current - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        show(current + 1);
        start();
      });
    }

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        show(Number(dot.getAttribute("data-hero-dot") || 0));
        start();
      });
    });

    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  function initGlobalSearch() {
    selectAll("[data-global-search]").forEach(function (form) {
      var input = form.querySelector("input");
      var panel = form.querySelector("[data-search-results]");
      if (!input || !panel) return;

      form.addEventListener("submit", function (event) {
        event.preventDefault();
      });

      input.addEventListener("input", function () {
        var query = normalize(input.value);
        if (!query) {
          panel.classList.remove("is-open");
          panel.innerHTML = "";
          return;
        }

        var index = window.SEARCH_INDEX || [];
        var results = index
          .filter(function (item) {
            return normalize(item.text).indexOf(query) !== -1;
          })
          .slice(0, 18);

        if (!results.length) {
          panel.innerHTML = '<div class="search-item"><div></div><div><strong>没有找到匹配影片</strong><span>换个关键词试试</span></div></div>';
          panel.classList.add("is-open");
          return;
        }

        panel.innerHTML = results
          .map(function (item) {
            return (
              '<a class="search-item" href="' +
              escapeHtml(item.url) +
              '"><img onerror="this.classList.add(\'image-missing\')" src="' +
              escapeHtml(item.image) +
              '" alt="' +
              escapeHtml(item.title) +
              '"><span><strong>' +
              escapeHtml(item.title) +
              "</strong><span>" +
              escapeHtml(item.region) +
              " · " +
              escapeHtml(item.year) +
              " · " +
              escapeHtml(item.genre) +
              "</span></span></a>"
            );
          })
          .join("");
        panel.classList.add("is-open");
        initImages();
      });

      document.addEventListener("click", function (event) {
        if (!form.contains(event.target)) panel.classList.remove("is-open");
      });
    });
  }

  function initLocalFilters() {
    selectAll("[data-filter-input]").forEach(function (input) {
      var scope = input.closest("main") || document;
      var items = selectAll("[data-filter-item]", scope);
      var empty = scope.querySelector("[data-filter-empty]");
      input.addEventListener("input", function () {
        var query = normalize(input.value);
        var visible = 0;
        items.forEach(function (item) {
          var text = normalize(item.getAttribute("data-filter-text"));
          var matched = !query || text.indexOf(query) !== -1;
          item.style.display = matched ? "" : "none";
          if (matched) visible += 1;
        });
        if (empty) empty.classList.toggle("is-visible", visible === 0);
      });
    });
  }

  function initBackTop() {
    selectAll("[data-back-top]").forEach(function (button) {
      button.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initImages();
    initMenu();
    initHero();
    initGlobalSearch();
    initLocalFilters();
    initBackTop();
  });
})();
