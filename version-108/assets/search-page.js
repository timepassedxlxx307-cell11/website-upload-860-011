/* Search page script. Uses statically generated MOVIE_SEARCH_DATA. */

document.addEventListener("DOMContentLoaded", function () {
    const app = document.querySelector("[data-search-app]");

    if (!app || !Array.isArray(window.MOVIE_SEARCH_DATA)) {
        return;
    }

    const input = app.querySelector("[data-global-search]");
    const yearSelect = app.querySelector("[data-global-year]");
    const typeSelect = app.querySelector("[data-global-type]");
    const regionSelect = app.querySelector("[data-global-region]");
    const resetButton = app.querySelector("[data-global-reset]");
    const results = document.querySelector("[data-search-results]");
    const status = document.querySelector("[data-search-status]");
    const data = window.MOVIE_SEARCH_DATA;

    fillSelect(yearSelect, uniqueValues(data.map(function (movie) { return movie.year; })).sort().reverse());
    fillSelect(typeSelect, uniqueValues(data.map(function (movie) { return movie.type; })).sort());
    fillSelect(regionSelect, uniqueValues(data.map(function (movie) { return movie.region; })).sort());

    const params = new URLSearchParams(window.location.search);
    input.value = params.get("q") || "";
    yearSelect.value = params.get("year") || "";
    typeSelect.value = params.get("type") || "";
    regionSelect.value = params.get("region") || "";

    function uniqueValues(values) {
        return Array.from(new Set(values.filter(Boolean)));
    }

    function fillSelect(select, values) {
        values.forEach(function (value) {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            select.appendChild(option);
        });
    }

    function escapeHtml(value) {
        return String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function renderCard(movie) {
        const tags = movie.tags.slice(0, 3).map(function (tag) {
            return "<span>" + escapeHtml(tag) + "</span>";
        }).join("");

        return "" +
            "<article class=\"movie-card\" data-title=\"" + escapeHtml(movie.title) + "\" data-year=\"" + escapeHtml(movie.year) + "\" data-type=\"" + escapeHtml(movie.type) + "\" data-region=\"" + escapeHtml(movie.region) + "\" data-genre=\"" + escapeHtml(movie.genreRaw) + "\">" +
                "<a class=\"poster-link\" href=\"" + escapeHtml(movie.detail) + "\">" +
                    "<img src=\"" + escapeHtml(movie.cover) + "\" alt=\"" + escapeHtml(movie.title) + " 封面\" loading=\"lazy\">" +
                    "<span class=\"poster-badge\">" + escapeHtml(movie.type) + "</span>" +
                    "<span class=\"poster-play\">▶</span>" +
                "</a>" +
                "<div class=\"movie-card-body\">" +
                    "<h3><a href=\"" + escapeHtml(movie.detail) + "\">" + escapeHtml(movie.title) + "</a></h3>" +
                    "<p class=\"movie-meta\">" + escapeHtml(movie.year) + " · " + escapeHtml(movie.region) + " · " + escapeHtml(movie.genreRaw) + "</p>" +
                    "<p class=\"movie-line\">" + escapeHtml(movie.oneLine) + "</p>" +
                    "<div class=\"tag-row\">" + tags + "</div>" +
                "</div>" +
            "</article>";
    }

    function applySearch() {
        const query = input.value.trim().toLowerCase();
        const year = yearSelect.value;
        const type = typeSelect.value;
        const region = regionSelect.value;

        const filtered = data.filter(function (movie) {
            const haystack = [
                movie.title,
                movie.year,
                movie.type,
                movie.region,
                movie.genreRaw,
                movie.oneLine,
                movie.summary,
                movie.tags.join(" ")
            ].join(" ").toLowerCase();

            return (!query || haystack.includes(query)) &&
                (!year || movie.year === year) &&
                (!type || movie.type === type) &&
                (!region || movie.region === region);
        });

        const visible = filtered.slice(0, 240);
        results.innerHTML = visible.map(renderCard).join("");
        status.textContent = "匹配 " + filtered.length + " 部影片" + (filtered.length > visible.length ? "，当前显示前 " + visible.length + " 部" : "");
    }

    [input, yearSelect, typeSelect, regionSelect].forEach(function (control) {
        control.addEventListener("input", applySearch);
        control.addEventListener("change", applySearch);
    });

    resetButton.addEventListener("click", function () {
        input.value = "";
        yearSelect.value = "";
        typeSelect.value = "";
        regionSelect.value = "";
        applySearch();
    });

    applySearch();
});
