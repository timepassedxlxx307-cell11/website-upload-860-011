(function () {
  function initPlayer(player) {
    var video = player.querySelector("video");
    var overlay = player.querySelector(".player-overlay");
    var url = player.getAttribute("data-url");
    var loaded = false;
    var instance = null;

    function playVideo() {
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {});
      }
    }

    function start() {
      if (!video || !url) return;
      if (overlay) overlay.classList.add("is-hidden");
      if (loaded) {
        playVideo();
        return;
      }
      loaded = true;

      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = url;
        video.addEventListener("loadedmetadata", playVideo, { once: true });
        video.load();
        return;
      }

      if (window.Hls && window.Hls.isSupported()) {
        instance = new window.Hls({ enableWorker: true, lowLatencyMode: true });
        instance.loadSource(url);
        instance.attachMedia(video);
        instance.on(window.Hls.Events.MANIFEST_PARSED, playVideo);
        return;
      }

      video.src = url;
      video.load();
      playVideo();
    }

    if (overlay) {
      overlay.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        start();
      });
    }

    player.addEventListener("click", function (event) {
      if (event.target === video) return;
      if (event.target.closest && event.target.closest(".player-overlay")) return;
      start();
    });

    window.addEventListener("beforeunload", function () {
      if (instance) instance.destroy();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    Array.prototype.slice.call(document.querySelectorAll(".watch-player")).forEach(initPlayer);
  });
})();
