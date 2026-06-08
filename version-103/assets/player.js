import { H as Hls } from "./hls.js";

const setupPlayers = () => {
  document.querySelectorAll("[data-player]").forEach((player) => {
    const video = player.querySelector("video");
    const trigger = player.querySelector("[data-play-trigger]");

    if (!video) {
      return;
    }

    const source = video.getAttribute("data-source");
    let loaded = false;
    let hls = null;

    const loadSource = () => {
      if (loaded || !source) {
        return;
      }

      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = source;
      } else if (Hls && Hls.isSupported()) {
        hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(source);
        hls.attachMedia(video);
      } else {
        video.src = source;
      }

      loaded = true;
    };

    const play = () => {
      loadSource();

      if (trigger) {
        trigger.classList.add("is-hidden");
      }

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    };

    if (trigger) {
      trigger.addEventListener("click", play);
    }

    video.addEventListener("click", () => {
      if (!loaded) {
        play();
      }
    });

    video.addEventListener("play", () => {
      if (trigger) {
        trigger.classList.add("is-hidden");
      }
    });

    window.addEventListener("pagehide", () => {
      if (hls) {
        hls.destroy();
        hls = null;
      }
    });
  });
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupPlayers);
} else {
  setupPlayers();
}
