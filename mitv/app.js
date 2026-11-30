// Mi TV: reproductor de YouTube con controles personalizados (API de iframes).
const VIDEO_ID = "nLCablil1Cc";
const API_URL = "https://www.youtube.com/iframe_api";
const API_TIMEOUT_MS = 10000;

const buttons = {
  play: document.getElementById("btn-play"),
  pause: document.getElementById("btn-pause"),
  mute: document.getElementById("btn-mute"),
  stop: document.getElementById("btn-stop"),
};
const screenMsg = document.getElementById("screen-msg");
const testCard = document.getElementById("test-card");
const tv = document.querySelector(".tv");

let player = null;
let apiTimeout = null;

function setButtonsEnabled(enabled) {
  Object.values(buttons).forEach((btn) => {
    btn.disabled = !enabled;
  });
}

function showError(text) {
  setButtonsEnabled(false);
  screenMsg.textContent = text;
  screenMsg.hidden = false;
}

// Carta de ajuste: se ve al encender y se quita cuando hay algo que ver.
function hideTestCard() {
  testCard.hidden = true;
}

function updateMuteLabel() {
  buttons.mute.textContent = player.isMuted() ? "🔊 Unmute" : "🔇 Mute";
}

// La API llama a esta función global cuando termina de cargar.
window.onYouTubeIframeAPIReady = function () {
  clearTimeout(apiTimeout);
  player = new YT.Player("player", {
    videoId: VIDEO_ID,
    playerVars: {
      controls: 0, // sin controles nativos: usamos los nuestros
      start: 0,
      rel: 0,
      playsinline: 1,
      disablekb: 1,
    },
    events: {
      onReady: () => {
        setButtonsEnabled(true);
        updateMuteLabel();
      },
      // El piloto de la tele se enciende mientras el vídeo se reproduce.
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.PLAYING) hideTestCard();
        tv.classList.toggle("is-playing", event.data === YT.PlayerState.PLAYING);
      },
      onError: () => {
        showError("No se puede reproducir este vídeo ahora mismo.");
      },
    },
  });
};

buttons.play.addEventListener("click", () => {
  // Si ya está reproduciendo, playVideo() no hace nada: no reinicia.
  player.playVideo();
});

buttons.pause.addEventListener("click", () => {
  player.pauseVideo();
});

buttons.mute.addEventListener("click", () => {
  // isMuted() puede tardar un instante en reflejar el cambio,
  // así que la etiqueta se decide con la acción, no releyendo el estado.
  const mute = !player.isMuted();
  if (mute) {
    player.mute();
  } else {
    player.unMute();
  }
  buttons.mute.textContent = mute ? "🔊 Unmute" : "🔇 Mute";
});

buttons.stop.addEventListener("click", () => {
  // Pausar y volver al segundo 0: el siguiente Play empieza desde el principio.
  player.pauseVideo();
  player.seekTo(0, true);
});

// Carga de la API con detección de error (sin red, bloqueada...).
function loadApi() {
  const script = document.createElement("script");
  script.src = API_URL;
  script.onerror = () => {
    clearTimeout(apiTimeout);
    showError("No se ha podido cargar YouTube. Revisa tu conexión.");
  };
  document.head.appendChild(script);
  apiTimeout = setTimeout(() => {
    if (!player) showError("YouTube tarda demasiado en responder.");
  }, API_TIMEOUT_MS);
}

// Para el panel de canales: pone en la tele la lista de subidas de un canal,
// empezando por el vídeo más reciente. Devuelve false si la tele aún no está lista.
window.mitvPlayPlaylist = function (playlistId) {
  if (!player || buttons.play.disabled) return false;
  player.loadPlaylist({ list: playlistId, listType: "playlist", index: 0 });
  hideTestCard();
  return true;
};

setButtonsEnabled(false);
loadApi();
