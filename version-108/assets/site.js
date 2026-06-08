/* Static interaction script for navigation, hero carousel, filters, and HLS playback. */

const SITE_M3U8_SOURCES = [
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/e398cb38b257828eeedbcaa0ae2856da/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/77ae15566dde5cfb920bae4712a38399/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/41cb67b47a3668efaea014219666e659/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/31227358d3c181b7168e28ad248cfb4e/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/d0af4221b8947fda8c23f4955947cb58/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/e70b98acb53eb889d108057988609efb/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/86ea18f9954dbaf22eff5e16c41b4a25/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/2df81e778442675885257ce3e84c7173/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/af3d3f3b4940cee04efcd8ff2c9eef0a/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/60b4ddb3d166e1239abfc7adf611a6a3/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/a27121d514ff0079e1e81a6678f14e0c/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/f0d38b8679a1231eff816a8e04cc1a0c/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/c66b5309b3b64d15ed856810d6cc0b72/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/c99d86ece73a935b77e57d322461ddb5/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/fe0c41d994d01211debb24e84e3384a9/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/929fdb8e536c1fc43a83b32d1a838547/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/fbc04ae173a0e633458658e80ee78c2a/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/0ba4f146b0e6ea192526706f495d460f/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/1e53f0e1aef7ec2fb5f30ef5d309d69c/manifest/video.m3u8",
    "https://customer-7t103rn8rocxo5v6.cloudflarestream.com/1116997bf50b78f22bbfaced8975a021/manifest/video.m3u8"
];

document.addEventListener("DOMContentLoaded", function () {
    initMobileNavigation();
    initHeroCarousel();
    initCardFilters();
    initPlayers();
});

function initMobileNavigation() {
    const button = document.querySelector("[data-menu-toggle]");
    const nav = document.querySelector("[data-main-nav]");

    if (!button || !nav) {
        return;
    }

    button.addEventListener("click", function () {
        nav.classList.toggle("is-open");
    });
}

function initHeroCarousel() {
    const hero = document.querySelector("[data-hero]");

    if (!hero) {
        return;
    }

    const slides = Array.from(hero.querySelectorAll("[data-hero-slide]"));
    const dots = Array.from(hero.querySelectorAll("[data-hero-dot]"));
    let current = 0;
    let timer = null;

    function showSlide(index) {
        current = (index + slides.length) % slides.length;

        slides.forEach(function (slide, slideIndex) {
            slide.classList.toggle("active", slideIndex === current);
        });

        dots.forEach(function (dot, dotIndex) {
            dot.classList.toggle("active", dotIndex === current);
        });
    }

    function startAutoPlay() {
        stopAutoPlay();
        timer = window.setInterval(function () {
            showSlide(current + 1);
        }, 5200);
    }

    function stopAutoPlay() {
        if (timer) {
            window.clearInterval(timer);
            timer = null;
        }
    }

    dots.forEach(function (dot) {
        dot.addEventListener("click", function () {
            const index = Number(dot.getAttribute("data-hero-dot"));
            showSlide(index);
            startAutoPlay();
        });
    });

    hero.addEventListener("mouseenter", stopAutoPlay);
    hero.addEventListener("mouseleave", startAutoPlay);
    showSlide(0);
    startAutoPlay();
}

function initCardFilters() {
    const panels = Array.from(document.querySelectorAll("[data-filter-panel]"));

    panels.forEach(function (panel) {
        const scope = panel.parentElement || document;
        const searchInput = panel.querySelector("[data-card-search]");
        const yearSelect = panel.querySelector("[data-filter-year]");
        const typeSelect = panel.querySelector("[data-filter-type]");
        const countLabel = panel.querySelector("[data-filter-count]");
        const cards = Array.from(scope.querySelectorAll("[data-card-grid] article"));

        function applyFilters() {
            const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
            const year = yearSelect ? yearSelect.value : "";
            const type = typeSelect ? typeSelect.value : "";
            let visible = 0;

            cards.forEach(function (card) {
                const haystack = [
                    card.getAttribute("data-title"),
                    card.getAttribute("data-year"),
                    card.getAttribute("data-type"),
                    card.getAttribute("data-region"),
                    card.getAttribute("data-genre")
                ].join(" ").toLowerCase();

                const matchesQuery = !query || haystack.includes(query);
                const matchesYear = !year || card.getAttribute("data-year") === year;
                const matchesType = !type || card.getAttribute("data-type") === type;
                const show = matchesQuery && matchesYear && matchesType;

                card.classList.toggle("is-filter-hidden", !show);

                if (show) {
                    visible += 1;
                }
            });

            if (countLabel) {
                countLabel.textContent = "显示 " + visible + " / " + cards.length + " 部影片";
            }
        }

        [searchInput, yearSelect, typeSelect].forEach(function (control) {
            if (control) {
                control.addEventListener("input", applyFilters);
                control.addEventListener("change", applyFilters);
            }
        });

        applyFilters();
    });
}

function initPlayers() {
    const players = Array.from(document.querySelectorAll("[data-player]"));

    players.forEach(function (player) {
        const video = player.querySelector("video");
        const playButton = player.querySelector("[data-player-play]");
        const message = player.querySelector("[data-player-message]");
        const source = player.getAttribute("data-hls-src");
        let hls = null;
        let initialized = false;

        if (!video || !playButton || !source) {
            return;
        }

        function setMessage(text) {
            if (message) {
                message.textContent = text || "";
            }
        }

        function attachSource() {
            if (initialized) {
                return Promise.resolve();
            }

            initialized = true;

            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });

                hls.loadSource(source);
                hls.attachMedia(video);

                hls.on(window.Hls.Events.ERROR, function (_, data) {
                    if (data && data.fatal) {
                        setMessage("视频加载失败，请稍后重试");
                    }
                });

                return Promise.resolve();
            }

            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = source;
                return Promise.resolve();
            }

            setMessage("当前浏览器需要加载 HLS.js 后才能播放 m3u8 视频");
            return Promise.reject(new Error("HLS is not supported"));
        }

        function playVideo() {
            setMessage("正在加载播放源...");
            attachSource()
                .then(function () {
                    video.setAttribute("controls", "controls");
                    return video.play();
                })
                .then(function () {
                    setMessage("");
                    playButton.classList.add("is-hidden");
                })
                .catch(function () {
                    setMessage("播放未能启动，请再次点击或更换浏览器尝试");
                });
        }

        playButton.addEventListener("click", playVideo);
        video.addEventListener("click", function () {
            if (video.paused) {
                playVideo();
            }
        });
        video.addEventListener("play", function () {
            playButton.classList.add("is-hidden");
        });
        video.addEventListener("pause", function () {
            playButton.classList.remove("is-hidden");
        });

        window.addEventListener("beforeunload", function () {
            if (hls) {
                hls.destroy();
            }
        });
    });
}
