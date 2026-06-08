(function () {
    function attachStream(video, streamUrl) {
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = streamUrl;
            return;
        }
        if (window.Hls && window.Hls.isSupported()) {
            var hls = new window.Hls({
                enableWorker: true,
                lowLatencyMode: false,
                backBufferLength: 90
            });
            hls.loadSource(streamUrl);
            hls.attachMedia(video);
            video.__hls = hls;
            return;
        }
        video.src = streamUrl;
    }

    window.initDetailPlayer = function (videoId, curtainId, streamUrl) {
        var video = document.getElementById(videoId);
        var curtain = document.getElementById(curtainId);
        var attached = false;
        if (!video || !streamUrl) {
            return;
        }
        function begin() {
            if (!attached) {
                attachStream(video, streamUrl);
                attached = true;
            }
            if (curtain) {
                curtain.classList.add("is-hidden");
            }
            var attempt = video.play();
            if (attempt && typeof attempt.catch === "function") {
                attempt.catch(function () {});
            }
        }
        if (curtain) {
            curtain.addEventListener("click", begin);
        }
        video.addEventListener("click", function () {
            if (video.paused) {
                begin();
            }
        });
        video.addEventListener("play", function () {
            if (curtain) {
                curtain.classList.add("is-hidden");
            }
        });
    };
}());
