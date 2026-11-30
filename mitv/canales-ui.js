// Panel "Mis canales": conecta canales.js con la página y con la tele (specs/canales.md).
// Sin API de datos (ADR 0003): pulsar un canal pone su lista de subidas en la tele.
(function () {
  "use strict";

  const C = window.Canales;
  const NO_STORAGE = { getItem() { throw 0; }, setItem() { throw 0; }, removeItem() { throw 0; } };

  let storage;
  try {
    storage = window.localStorage || NO_STORAGE;
  } catch {
    storage = NO_STORAGE;
  }
  const store = C.createStore(storage);

  const $ = (id) => document.getElementById(id);
  const el = {
    guide: $("guide"),
    addForm: $("add-form"),
    addId: $("add-id"),
    addName: $("add-name"),
    importInput: $("import-input"),
    status: $("guide-status"),
    empty: $("guide-empty"),
    channelList: $("channel-list"),
  };

  let channels = store.loadChannels(C.DEFAULT_CHANNELS);
  let currentId = null;

  function setStatus(text, isError) {
    el.status.textContent = text || "";
    el.status.hidden = !text;
    el.status.classList.toggle("is-error", Boolean(isError));
  }

  const plural = (n, one, many) => (n === 1 ? one : many);

  // --- Lista de canales ---

  function renderChannels() {
    el.channelList.replaceChildren();
    el.empty.hidden = channels.length > 0;
    for (const channel of channels) {
      const li = document.createElement("li");
      li.className = "channel";

      const open = document.createElement("button");
      open.type = "button";
      open.className = "channel-open";
      if (channel.id === currentId) open.setAttribute("aria-current", "true");

      const letter = document.createElement("span");
      letter.className = "channel-letter";
      letter.setAttribute("aria-hidden", "true");
      letter.textContent = (channel.title || "?").trim().charAt(0).toUpperCase();

      const name = document.createElement("span");
      name.className = "channel-name";
      name.textContent = channel.title;

      open.append(letter, name);
      open.addEventListener("click", () => tuneIn(channel));

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "channel-remove";
      remove.textContent = "Quitar";
      remove.setAttribute("aria-label", "Quitar " + channel.title);
      remove.addEventListener("click", () => {
        save(C.removeChannel(channels, channel.id));
        setStatus("");
      });

      li.append(open, remove);
      el.channelList.append(li);
    }
  }

  function save(list) {
    channels = list;
    store.saveChannels(channels);
    renderChannels();
  }

  // --- Cambiar de canal ---

  function tuneIn(channel) {
    if (!window.mitvPlayPlaylist(C.uploadsPlaylistId(channel.id))) {
      setStatus("La tele aún no está lista", true);
      return;
    }
    currentId = channel.id;
    setStatus("");
    renderChannels();
  }

  // --- Añadir canal a mano ---

  el.addForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const parsed = C.parseChannelInput(el.addId.value);
    if (!parsed) {
      setStatus("Eso no es un ID ni un enlace de canal", true);
      return;
    }
    if (parsed.handle) {
      setStatus("Con el @nombre no puedo encontrar el canal. Pega su ID (empieza por UC).", true);
      return;
    }
    const title = el.addName.value.trim() || "Canal " + parsed.id.slice(-4);
    const result = C.mergeChannels(channels, [{ id: parsed.id, title }]);
    if (!result.added) {
      setStatus("Ese canal ya estaba en la lista");
      return;
    }
    save(result.channels);
    el.addForm.reset();
    setStatus(title + " añadido");
  });

  // --- Importar desde Takeout ---

  el.importInput.addEventListener("change", async () => {
    const file = el.importInput.files[0];
    el.importInput.value = "";
    if (!file) return;
    const incoming = C.parseTakeoutCsv(await file.text());
    if (!incoming.length) {
      setStatus("Este fichero no tiene canales de YouTube", true);
      return;
    }
    const result = C.mergeChannels(channels, incoming);
    save(result.channels);
    let text = result.added + " " + plural(result.added, "canal importado", "canales importados");
    if (result.duplicates) {
      text += ". " + result.duplicates + " " + plural(result.duplicates, "ya estaba", "ya estaban");
    }
    setStatus(text + ".");
  });

  // --- Colocación del panel (D5): junto a la tele o dentro del móvil ---

  const narrow = window.matchMedia("(max-width: 640px)");
  const cabinet = document.querySelector(".cabinet");
  const room = document.querySelector(".room");

  function place() {
    if (narrow.matches) cabinet.append(el.guide);
    else room.append(el.guide);
  }

  narrow.addEventListener("change", place);
  place();

  if (!store.persistent) {
    setStatus("Tu navegador no deja guardar datos: la lista se perderá al cerrar la página.");
  }
  renderChannels();
})();
