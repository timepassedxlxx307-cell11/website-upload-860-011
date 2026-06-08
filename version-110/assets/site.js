
(function () {
    function all(selector, scope) {
        return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
    }

    function setupImages() {
        all('img.cover-image').forEach(function (image) {
            image.addEventListener('error', function () {
                image.classList.add('is-missing');
            });
        });
    }

    function setupMobileMenu() {
        var button = document.querySelector('.mobile-menu-button');
        var panel = document.querySelector('.mobile-panel');
        if (!button || !panel) {
            return;
        }
        button.addEventListener('click', function () {
            var next = panel.hasAttribute('hidden');
            if (next) {
                panel.removeAttribute('hidden');
            } else {
                panel.setAttribute('hidden', '');
            }
            button.setAttribute('aria-expanded', String(next));
        });
    }

    function setupHero() {
        var root = document.querySelector('.hero-carousel');
        if (!root) {
            return;
        }
        var slides = all('.hero-slide', root);
        var dots = all('.hero-dot', root);
        var prev = root.querySelector('.hero-prev');
        var next = root.querySelector('.hero-next');
        var current = 0;
        var timer = null;

        function show(index) {
            if (!slides.length) {
                return;
            }
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle('active', i === current);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === current);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(current + 1);
            }, 5000);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                show(index);
                start();
            });
        });
        if (prev) {
            prev.addEventListener('click', function () {
                show(current - 1);
                start();
            });
        }
        if (next) {
            next.addEventListener('click', function () {
                show(current + 1);
                start();
            });
        }
        root.addEventListener('mouseenter', stop);
        root.addEventListener('mouseleave', start);
        show(0);
        start();
    }

    function normalize(value) {
        return String(value || '').trim().toLowerCase();
    }

    function setupPageFilter() {
        var grids = all('.searchable-grid');
        if (!grids.length) {
            return;
        }
        var pageInput = document.querySelector('.page-filter-input');
        var pageYear = document.querySelector('.page-filter-year');
        var globalInput = document.querySelector('.global-search-input');
        var globalRegion = document.querySelector('.global-region-filter');
        var globalType = document.querySelector('.global-type-filter');
        var globalYear = document.querySelector('.global-year-filter');
        var params = new URLSearchParams(window.location.search);
        var initialQuery = params.get('q') || '';
        if (globalInput && initialQuery) {
            globalInput.value = initialQuery;
        }
        if (pageInput && initialQuery) {
            pageInput.value = initialQuery;
        }

        function apply() {
            var query = normalize((globalInput && globalInput.value) || (pageInput && pageInput.value) || '');
            var region = normalize(globalRegion && globalRegion.value);
            var type = normalize(globalType && globalType.value);
            var year = normalize((globalYear && globalYear.value) || (pageYear && pageYear.value));
            all('.movie-card').forEach(function (card) {
                var text = normalize(card.getAttribute('data-search'));
                var cardRegion = normalize(card.getAttribute('data-region'));
                var cardType = normalize(card.getAttribute('data-type'));
                var cardYear = normalize(card.getAttribute('data-year'));
                var ok = true;
                if (query && text.indexOf(query) === -1) {
                    ok = false;
                }
                if (region && cardRegion !== region) {
                    ok = false;
                }
                if (type && cardType !== type) {
                    ok = false;
                }
                if (year && cardYear !== year) {
                    ok = false;
                }
                card.classList.toggle('is-filtered-out', !ok);
            });
        }

        [pageInput, pageYear, globalInput, globalRegion, globalType, globalYear].forEach(function (control) {
            if (control) {
                control.addEventListener('input', apply);
                control.addEventListener('change', apply);
            }
        });
        apply();
    }

    document.addEventListener('DOMContentLoaded', function () {
        setupImages();
        setupMobileMenu();
        setupHero();
        setupPageFilter();
    });
})();

function initMoviePlayer(stream) {
    var video = document.querySelector('.movie-video');
    var trigger = document.querySelector('.play-trigger');
    var hlsInstance = null;
    if (!video || !stream) {
        return;
    }

    function attach() {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            if (video.getAttribute('src') !== stream) {
                video.setAttribute('src', stream);
            }
            return Promise.resolve();
        }
        if (window.Hls && window.Hls.isSupported()) {
            if (!hlsInstance) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: false,
                    backBufferLength: 90
                });
                hlsInstance.loadSource(stream);
                hlsInstance.attachMedia(video);
            }
            return Promise.resolve();
        }
        if (video.getAttribute('src') !== stream) {
            video.setAttribute('src', stream);
        }
        return Promise.resolve();
    }

    function play() {
        if (trigger) {
            trigger.classList.add('is-hidden');
        }
        attach().then(function () {
            var attempt = video.play();
            if (attempt && typeof attempt.catch === 'function') {
                attempt.catch(function () {});
            }
        });
    }

    if (trigger) {
        trigger.addEventListener('click', play);
    }
    video.addEventListener('click', function () {
        if (video.paused) {
            play();
        }
    });
}
