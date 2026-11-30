// Lógica de "Mis canales" (specs/canales.md): sin DOM, para poder probarla con node --test.
// En el navegador queda en window.Canales; en Node se exporta con module.exports.
(function (root) {
  "use strict";

  const CHANNEL_ID = /^UC[\w-]{22}$/;
  const HANDLE = /^@[\w.-]{3,30}$/;
  const CHANNELS_KEY = "mitv.channels";

  // Canales de la primera visita (ADR 0004). IDs comprobados en YouTube el 2026-11-30.
  const DEFAULT_CHANNELS = [
    { id: "UCsBjURrPoezykLs9EqgamOA", title: "Fireship" },
    { id: "UC8LeXCWOalN8SxlrPcG-PaQ", title: "midudev" },
    { id: "UC36xmz34q02JYaZYKrMwXng", title: "Nate Gentile" },
  ];

  // --- CSV de Google Takeout ---

  // Parser CSV mínimo (RFC 4180): comillas, comas y saltos de línea dentro de comillas.
  function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = "";
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
        else if (ch === '"') quoted = false;
        else field += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { row.push(field); field = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += ch;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  // Columnas por posición (la cabecera cambia con el idioma): 0 = ID, 2 = título.
  function parseTakeoutCsv(text) {
    return parseCsv(text.replace(/^﻿/, ""))
      .map((cols) => ({ id: (cols[0] || "").trim(), title: (cols[2] || "").trim() }))
      .filter((c) => CHANNEL_ID.test(c.id));
  }

  // --- Campo "Añadir canal" ---

  // Devuelve { id }, { handle } (no resoluble sin la API, ADR 0003) o null.
  function parseChannelInput(input) {
    const text = String(input || "").trim();
    if (CHANNEL_ID.test(text)) return { id: text };
    if (HANDLE.test(text)) return { handle: text };
    let url;
    try {
      url = new URL(text);
    } catch {
      return null;
    }
    if (!/(^|\.)youtube\.com$/.test(url.hostname)) return null;
    const [first, second] = url.pathname.split("/").filter(Boolean);
    if (first && HANDLE.test(first)) return { handle: first };
    if (first === "channel" && CHANNEL_ID.test(second || "")) return { id: second };
    return null;
  }

  // La lista de subidas de un canal es su ID con "UU" en lugar de "UC".
  function uploadsPlaylistId(channelId) {
    return "UU" + channelId.slice(2);
  }

  // --- Lista de canales ---

  const byTitle = (a, b) => a.title.localeCompare(b.title, "es", { sensitivity: "base" });

  function mergeChannels(existing, incoming) {
    const seen = new Set(existing.map((c) => c.id));
    const channels = existing.slice();
    let added = 0;
    let duplicates = 0;
    for (const c of incoming) {
      if (seen.has(c.id)) { duplicates++; continue; }
      seen.add(c.id);
      channels.push(c);
      added++;
    }
    channels.sort(byTitle);
    return { channels, added, duplicates };
  }

  function removeChannel(channels, id) {
    return channels.filter((c) => c.id !== id);
  }

  // --- Almacenamiento: localStorage si se puede, memoria si no (ADR 0001) ---

  function createStore(storage) {
    let memory = null;
    let persistent = true;
    try {
      storage.setItem("mitv.probe", "1");
      storage.removeItem("mitv.probe");
    } catch {
      persistent = false;
    }

    return {
      get persistent() { return persistent; },
      // `defaults` solo se usa si nunca se ha guardado una lista: una lista vaciada sigue vacía.
      loadChannels(defaults = []) {
        if (!persistent) return memory || defaults;
        try {
          const saved = storage.getItem(CHANNELS_KEY);
          if (saved === null) return defaults;
          const list = JSON.parse(saved);
          return Array.isArray(list) ? list : [];
        } catch {
          return [];
        }
      },
      saveChannels(list) {
        if (persistent) {
          try {
            storage.setItem(CHANNELS_KEY, JSON.stringify(list));
            return;
          } catch {
            persistent = false; // cuota llena o bloqueo a mitad de sesión
          }
        }
        memory = list;
      },
    };
  }

  const api = {
    DEFAULT_CHANNELS,
    parseTakeoutCsv,
    parseChannelInput,
    uploadsPlaylistId,
    mergeChannels,
    removeChannel,
    createStore,
  };

  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Canales = api;
})(this);
