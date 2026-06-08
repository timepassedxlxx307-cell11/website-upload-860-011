const ready = (callback) => {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', callback);
    } else {
        callback();
    }
};

ready(() => {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const mobileNav = document.querySelector('.mobile-nav');

    if (toggle && mobileNav) {
        toggle.addEventListener('click', () => {
            const expanded = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', String(!expanded));
            mobileNav.classList.toggle('is-open');
        });
    }

    initHeroSlider();
    initFilterBlocks();
});

function initHeroSlider() {
    const hero = document.querySelector('[data-hero]');

    if (!hero) {
        return;
    }

    const slides = Array.from(hero.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(hero.querySelectorAll('[data-hero-dot]'));
    let active = 0;

    const show = (index) => {
        active = (index + slides.length) % slides.length;
        slides.forEach((slide, slideIndex) => {
            slide.classList.toggle('is-active', slideIndex === active);
        });
        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle('is-active', dotIndex === active);
        });
    };

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => show(index));
    });

    if (slides.length > 1) {
        window.setInterval(() => show(active + 1), 5200);
    }
}

function initFilterBlocks() {
    const controlsList = Array.from(document.querySelectorAll('[data-filter-controls]'));

    controlsList.forEach((controls) => {
        const scope = controls.parentElement.querySelector('[data-filter-scope]');
        const input = controls.querySelector('[data-filter-input]');
        const select = controls.querySelector('[data-sort-select]');

        if (!scope) {
            return;
        }

        const items = Array.from(scope.children);
        const apply = () => {
            const keyword = input ? input.value.trim().toLowerCase() : '';
            const sorted = [...items];

            sorted.forEach((item) => {
                const content = (item.dataset.search || item.textContent || '').toLowerCase();
                item.classList.toggle('is-filter-hidden', keyword && !content.includes(keyword));
            });

            if (select) {
                const mode = select.value;
                sorted.sort((a, b) => {
                    if (mode === 'rating') {
                        return Number(b.dataset.rating || 0) - Number(a.dataset.rating || 0);
                    }

                    if (mode === 'year') {
                        return Number(String(b.dataset.year || '').replace(/\D/g, '') || 0) - Number(String(a.dataset.year || '').replace(/\D/g, '') || 0);
                    }

                    if (mode === 'title') {
                        return String(a.dataset.title || '').localeCompare(String(b.dataset.title || ''), 'zh-Hans-CN');
                    }

                    return 0;
                });
                sorted.forEach((item) => scope.appendChild(item));
            }
        };

        if (input) {
            input.addEventListener('input', apply);
        }

        if (select) {
            select.addEventListener('change', apply);
        }
    });
}

export async function initMoviePlayer(source) {
    const video = document.querySelector('.movie-player-video');
    const overlay = document.querySelector('.player-overlay');

    if (!video || !overlay || !source) {
        return;
    }

    let loaded = false;

    const load = async () => {
        if (loaded) {
            return;
        }

        loaded = true;

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = source;
            return;
        }

        try {
            const module = await import('./video-dru42stk.js');
            const Hls = module.H || module.default;

            if (Hls && Hls.isSupported()) {
                const hls = new Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                    backBufferLength: 90
                });
                hls.loadSource(source);
                hls.attachMedia(video);
            } else {
                video.src = source;
            }
        } catch (error) {
            video.src = source;
        }
    };

    const start = async () => {
        overlay.classList.add('is-hidden');
        video.controls = true;
        await load();
        const promise = video.play();

        if (promise && typeof promise.catch === 'function') {
            promise.catch(() => {});
        }
    };

    overlay.addEventListener('click', start);
    video.addEventListener('click', () => {
        if (!loaded) {
            start();
        }
    });
}

export function initSearchPage(movies) {
    const input = document.getElementById('site-search-input');
    const type = document.getElementById('site-search-type');
    const results = document.getElementById('search-results');

    if (!input || !type || !results || !Array.isArray(movies)) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get('q') || '';
    input.value = initialQuery;

    const card = (movie) => {
        const tags = String(movie.genre || '').split(/[，,、/\s]+/).filter(Boolean).slice(0, 3).map((tag) => `<span>${escapeHtml(tag)}</span>`).join('');
        return `<article class="movie-card">
                    <a href="${movie.href}" class="movie-card-link">
                        <div class="movie-thumb">
                            <img src="${movie.image}" alt="${escapeHtml(movie.title)}" loading="lazy">
                            <span class="movie-rating">★ ${escapeHtml(movie.rating)}</span>
                            <span class="movie-year">${escapeHtml(movie.year)}</span>
                            <span class="play-hover">▶</span>
                        </div>
                        <div class="movie-card-body">
                            <h3>${escapeHtml(movie.title)}</h3>
                            <p>${escapeHtml(movie.oneLine)}</p>
                            <div class="movie-tags">${tags}</div>
                        </div>
                    </a>
                </article>`;
    };

    const render = () => {
        const query = input.value.trim().toLowerCase();
        const selectedType = type.value;
        const matched = movies.filter((movie) => {
            const haystack = `${movie.title} ${movie.genre} ${movie.region} ${movie.type} ${movie.year} ${movie.category} ${(movie.tags || []).join(' ')}`.toLowerCase();
            const byQuery = !query || haystack.includes(query);
            const byType = !selectedType || String(movie.type || '').includes(selectedType);
            return byQuery && byType;
        }).slice(0, 120);
        results.innerHTML = matched.map(card).join('');
    };

    input.addEventListener('input', render);
    type.addEventListener('change', render);
    render();
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
