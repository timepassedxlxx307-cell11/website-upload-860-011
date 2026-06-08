const ready = (callback) => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback);
  } else {
    callback();
  }
};

ready(() => {
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      menu.classList.toggle("is-open");
    });
  }

  document.querySelectorAll("[data-hero]").forEach((hero) => {
    const slides = Array.from(hero.querySelectorAll("[data-hero-slide]"));
    const items = Array.from(hero.querySelectorAll("[data-hero-item]"));
    let index = 0;

    const activate = (nextIndex) => {
      index = (nextIndex + items.length) % items.length;
      slides.forEach((slide, slideIndex) => {
        slide.classList.toggle("is-active", slideIndex === index);
      });
      items.forEach((item, itemIndex) => {
        item.classList.toggle("is-active", itemIndex === index);
      });
    };

    if (items.length > 1) {
      items.forEach((item, itemIndex) => {
        item.addEventListener("mouseenter", () => activate(itemIndex));
        item.addEventListener("focus", () => activate(itemIndex));
      });
      window.setInterval(() => activate(index + 1), 5200);
    }
  });

  document.querySelectorAll("[data-filter-scope]").forEach((scope) => {
    const input = scope.querySelector("[data-search-input]");
    const region = scope.querySelector("[data-filter-region]");
    const type = scope.querySelector("[data-filter-type]");
    const year = scope.querySelector("[data-filter-year]");
    const empty = scope.querySelector("[data-empty-note]");
    const cards = Array.from(scope.querySelectorAll("[data-movie-card]"));

    if (scope.hasAttribute("data-query-from-url") && input) {
      const params = new URLSearchParams(window.location.search);
      const query = params.get("q");
      if (query) {
        input.value = query;
      }
    }

    const normalize = (value) => (value || "").trim().toLowerCase();

    const apply = () => {
      const query = normalize(input && input.value);
      const regionValue = normalize(region && region.value);
      const typeValue = normalize(type && type.value);
      const yearValue = normalize(year && year.value);
      let visible = 0;

      cards.forEach((card) => {
        const haystack = normalize([
          card.dataset.title,
          card.dataset.region,
          card.dataset.type,
          card.dataset.year,
          card.dataset.genre,
          card.dataset.tags
        ].join(" "));
        const matchesQuery = !query || haystack.includes(query);
        const matchesRegion = !regionValue || normalize(card.dataset.region).includes(regionValue);
        const matchesType = !typeValue || normalize(card.dataset.type).includes(typeValue);
        const matchesYear = !yearValue || normalize(card.dataset.year) === yearValue;
        const show = matchesQuery && matchesRegion && matchesType && matchesYear;
        card.hidden = !show;
        if (show) {
          visible += 1;
        }
      });

      if (empty) {
        empty.hidden = visible !== 0;
      }
    };

    [input, region, type, year].forEach((element) => {
      if (element) {
        element.addEventListener("input", apply);
        element.addEventListener("change", apply);
      }
    });

    apply();
  });
});
