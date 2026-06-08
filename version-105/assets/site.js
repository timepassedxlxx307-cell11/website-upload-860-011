(function () {
    function qs(selector, root) {
        return (root || document).querySelector(selector);
    }

    function qsa(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    var navButton = qs('[data-nav-toggle]');
    var mobileNav = qs('[data-mobile-nav]');

    if (navButton && mobileNav) {
        navButton.addEventListener('click', function () {
            mobileNav.classList.toggle('is-open');
        });
    }

    qsa('[data-slider]').forEach(function (slider) {
        var slides = qsa('[data-slide]', slider);
        var dots = qsa('[data-slide-dot]', slider);
        var current = 0;
        var timer = null;

        function show(index) {
            if (!slides.length) {
                return;
            }
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, idx) {
                slide.classList.toggle('is-active', idx === current);
            });
            dots.forEach(function (dot, idx) {
                dot.classList.toggle('is-active', idx === current);
            });
        }

        function play() {
            clearInterval(timer);
            timer = setInterval(function () {
                show(current + 1);
            }, 5200);
        }

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                show(parseInt(dot.getAttribute('data-slide-dot'), 10) || 0);
                play();
            });
        });

        slider.addEventListener('mouseenter', function () {
            clearInterval(timer);
        });

        slider.addEventListener('mouseleave', play);
        show(0);
        play();
    });

    function normalize(value) {
        return (value || '').toString().trim().toLowerCase();
    }

    qsa('[data-filter]').forEach(function (filter) {
        var target = filter.parentElement ? qs('.filter-target', filter.parentElement) : null;
        var cards = target ? qsa('.movie-card, .ranking-row', target) : [];
        var inputs = qsa('[data-filter-field]', filter);
        var params = new URLSearchParams(window.location.search);
        var queryFromUrl = params.get('q');

        inputs.forEach(function (input) {
            if (input.getAttribute('data-filter-field') === 'query' && queryFromUrl) {
                input.value = queryFromUrl;
            }
        });

        function valueOf(field) {
            var node = inputs.find(function (input) {
                return input.getAttribute('data-filter-field') === field;
            });
            return normalize(node ? node.value : '');
        }

        function applyFilter() {
            var query = valueOf('query');
            var type = valueOf('type');
            var region = valueOf('region');
            var year = valueOf('year');

            cards.forEach(function (card) {
                var keywords = normalize(card.getAttribute('data-keywords'));
                var cardType = normalize(card.getAttribute('data-type'));
                var cardRegion = normalize(card.getAttribute('data-region'));
                var cardYear = normalize(card.getAttribute('data-year'));
                var ok = true;

                if (query && keywords.indexOf(query) === -1) {
                    ok = false;
                }
                if (type && cardType !== type) {
                    ok = false;
                }
                if (region && cardRegion !== region) {
                    ok = false;
                }
                if (year && cardYear !== year) {
                    ok = false;
                }

                card.hidden = !ok;
            });
        }

        inputs.forEach(function (input) {
            input.addEventListener('input', applyFilter);
            input.addEventListener('change', applyFilter);
        });

        applyFilter();
    });
})();
