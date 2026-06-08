(function () {
  function getHls() {
    return window.Hls || null;
  }

  function playVideo(video) {
    var result = video.play();
    if (result && typeof result.catch === "function") {
      result.catch(function () {});
    }
  }

  function attachStream(video, sourceUrl, onReady) {
    if (video.getAttribute("data-loaded") === "1") {
      onReady();
      return;
    }
    video.setAttribute("data-loaded", "1");
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = sourceUrl;
      onReady();
      return;
    }
    var Hls = getHls();
    if (Hls && Hls.isSupported()) {
      var hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90
      });
      hls.loadSource(sourceUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, function () {
        onReady();
      });
      video._hlsPlayer = hls;
      return;
    }
    video.src = sourceUrl;
    onReady();
  }

  window.createMoviePlayer = function (videoId, overlayId, sourceUrl) {
    var video = document.getElementById(videoId);
    var overlay = document.getElementById(overlayId);
    if (!video || !overlay || !sourceUrl) {
      return;
    }

    function start() {
      attachStream(video, sourceUrl, function () {
        playVideo(video);
      });
    }

    overlay.addEventListener("click", start);
    video.addEventListener("play", function () {
      overlay.classList.add("is-hidden");
    });
    video.addEventListener("pause", function () {
      if (!video.ended) {
        overlay.classList.remove("is-hidden");
      }
    });
    video.addEventListener("ended", function () {
      overlay.classList.remove("is-hidden");
    });
  };
})();
