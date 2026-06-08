(function () {
    function onReady(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function setupNavigation() {
        var toggle = document.querySelector("[data-nav-toggle]");
        var panel = document.querySelector("[data-mobile-panel]");
        if (!toggle || !panel) {
            return;
        }
        toggle.addEventListener("click", function () {
            panel.classList.toggle("is-open");
        });
    }

    function setupHero() {
        var hero = document.querySelector("[data-hero]");
        if (!hero) {
            return;
        }
        var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
        if (slides.length < 2) {
            return;
        }
        var active = 0;
        var timer = null;
        function show(index) {
            active = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === active);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === active);
            });
        }
        function start() {
            clearInterval(timer);
            timer = setInterval(function () {
                show(active + 1);
            }, 5200);
        }
        dots.forEach(function (dot, index) {
            dot.addEventListener("click", function () {
                show(index);
                start();
            });
        });
        hero.addEventListener("mouseenter", function () {
            clearInterval(timer);
        });
        hero.addEventListener("mouseleave", start);
        show(0);
        start();
    }

    function setupSearchBlocks() {
        var blocks = Array.prototype.slice.call(document.querySelectorAll("[data-search-scope]"));
        blocks.forEach(function (block) {
            var input = block.querySelector("[data-search-input]");
            var cards = Array.prototype.slice.call(block.querySelectorAll(".movie-card"));
            var chips = Array.prototype.slice.call(block.querySelectorAll("[data-filter]"));
            var empty = block.querySelector("[data-empty-state]");
            var activeFilter = "all";
            function apply() {
                var value = input ? input.value.trim().toLowerCase() : "";
                var visible = 0;
                cards.forEach(function (card) {
                    var haystack = (card.getAttribute("data-search") || "").toLowerCase();
                    var tags = (card.getAttribute("data-tags") || "").toLowerCase();
                    var matchedText = !value || haystack.indexOf(value) !== -1;
                    var matchedFilter = activeFilter === "all" || tags.indexOf(activeFilter.toLowerCase()) !== -1;
                    var showCard = matchedText && matchedFilter;
                    card.style.display = showCard ? "" : "none";
                    if (showCard) {
                        visible += 1;
                    }
                });
                if (empty) {
                    empty.classList.toggle("is-visible", visible === 0);
                }
            }
            if (input) {
                input.addEventListener("input", apply);
            }
            chips.forEach(function (chip) {
                chip.addEventListener("click", function () {
                    activeFilter = chip.getAttribute("data-filter") || "all";
                    chips.forEach(function (item) {
                        item.classList.toggle("is-active", item === chip);
                    });
                    apply();
                });
            });
            apply();
        });
    }

    onReady(function () {
        setupNavigation();
        setupHero();
        setupSearchBlocks();
    });
}());
