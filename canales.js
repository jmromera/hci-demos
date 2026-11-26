// Lógica de "Mis canales" (specs/canales.md): sin DOM, para poder probarla con node --test.
// En el navegador queda en window.Canales; en Node se exporta con module.exports.
(function (root) {
  "use strict";

  const CHANNEL_ID = /^UC[\w-]{22}$/;
  const HANDLE = /^@[\w.-]{3,30}$/;
  const API_BASE = "https://www.googleapis.com/youtube/v3/";
  const CHANNELS_KEY = "mitv.channels";
  const CACHE_PREFIX = "mitv.cache.";
  const CHANNEL_TTL = 7 * 24 * 3600 * 1000; // 7 días
  const VIDEOS_TTL = 30 * 60 * 1000; // 30 minutos
  const MAX_VIDEOS = 10;
  const BATCH = 50;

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

  function parseChannelInput(input) {
    const text = String(input || "").trim();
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

  // --- Almacenamiento: localStorage si se puede, memoria si no ---

  function createStore(storage, now = Date.now) {
    const memory = new Map();
    let persistent = true;
    try {
      storage.setItem(CACHE_PREFIX + "probe", "1");
      storage.removeItem(CACHE_PREFIX + "probe");
    } catch {
      persistent = false;
    }

    function read(key) {
      if (persistent) {
        try {
          const raw = storage.getItem(key);
          return raw == null ? null : JSON.parse(raw);
        } catch {
          return null;
        }
      }
      return memory.has(key) ? memory.get(key) : null;
    }

    function write(key, value) {
      if (persistent) {
        try {
          storage.setItem(key, JSON.stringify(value));
          return;
        } catch {
          // Cuota llena o bloqueo a mitad de sesión: seguimos en memoria.
        }
      }
      memory.set(key, value);
    }

    return {
      get persistent() { return persistent; },
      loadChannels() {
        const list = read(CHANNELS_KEY);
        return Array.isArray(list) ? list : [];
      },
      saveChannels(list) { write(CHANNELS_KEY, list); },
      getCached(key, ttl) {
        const entry = read(CACHE_PREFIX + key);
        if (!entry || typeof entry.t !== "number" || now() - entry.t > ttl) return null;
        return entry.v;
      },
      setCached(key, value) { write(CACHE_PREFIX + key, { t: now(), v: value }); },
    };
  }

  // --- Cliente de la API de datos de YouTube v3 (solo llamadas de 1 unidad, ADR 0002) ---

  function apiError(code, message) {
    const err = new Error(message);
    err.code = code;
    return err;
  }

  function toChannel(item) {
    const thumbs = item.snippet.thumbnails || {};
    return {
      id: item.id,
      title: item.snippet.title,
      avatar: (thumbs.default || thumbs.medium || {}).url || "",
      uploads: item.contentDetails.relatedPlaylists.uploads,
    };
  }

  function createApi({ key, fetch, store }) {
    async function call(endpoint, params) {
      if (!key) throw apiError("no-key", "Falta la clave de la API de YouTube");
      const url = new URL(API_BASE + endpoint);
      Object.entries({ ...params, key }).forEach(([k, v]) => url.searchParams.set(k, v));
      let res;
      try {
        res = await fetch(url.toString());
      } catch {
        throw apiError("api", "Sin conexión con la API de YouTube");
      }
      if (!res.ok) throw apiError("api", "La API de YouTube respondió " + res.status);
      return res.json();
    }

    async function getChannelByHandle(handle) {
      const data = await call("channels", { part: "snippet,contentDetails", forHandle: handle });
      const item = (data.items || [])[0];
      if (!item) return null;
      const channel = toChannel(item);
      store.setCached("ch." + channel.id, channel);
      return channel;
    }

    async function getChannelsInfo(ids) {
      const result = {};
      const missing = [];
      for (const id of ids) {
        const cached = store.getCached("ch." + id, CHANNEL_TTL);
        if (cached) result[id] = cached;
        else missing.push(id);
      }
      for (let i = 0; i < missing.length; i += BATCH) {
        const data = await call("channels", {
          part: "snippet,contentDetails",
          id: missing.slice(i, i + BATCH).join(","),
          maxResults: BATCH,
        });
        for (const item of data.items || []) {
          const channel = toChannel(item);
          store.setCached("ch." + channel.id, channel);
          result[channel.id] = channel;
        }
      }
      return result;
    }

    async function getLatestVideos(channel) {
      const cacheKey = "v." + channel.id;
      const cached = store.getCached(cacheKey, VIDEOS_TTL);
      if (cached) return cached;
      const data = await call("playlistItems", {
        part: "snippet",
        playlistId: channel.uploads,
        maxResults: 50,
      });
      const videos = (data.items || [])
        .map(({ snippet }) => ({
          videoId: snippet.resourceId.videoId,
          title: snippet.title,
          publishedAt: snippet.publishedAt,
          thumb: ((snippet.thumbnails || {}).medium || (snippet.thumbnails || {}).default || {}).url || "",
        }))
        .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1))
        .slice(0, MAX_VIDEOS);
      store.setCached(cacheKey, videos);
      return videos;
    }

    return { getChannelByHandle, getChannelsInfo, getLatestVideos };
  }

  const api = {
    parseTakeoutCsv,
    parseChannelInput,
    mergeChannels,
    removeChannel,
    createStore,
    createApi,
  };

  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Canales = api;
})(this);
