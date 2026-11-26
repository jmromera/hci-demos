// Tests de la lógica de canales (specs/canales.md). Ejecutar: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../canales.js");

const ID_A = "UCaaaaaaaaaaaaaaaaaaaaaa";
const ID_B = "UCbbbbbbbbbbbbbbbbbbbbbb";
const ID_C = "UCcccccccccccccccccccccc";

// --- Importar CSV de Takeout ---

test("parseTakeoutCsv lee ID y título por posición, ignorando la cabecera", () => {
  const csv = [
    "ID del canal,URL del canal,Título del canal",
    `${ID_A},http://www.youtube.com/channel/${ID_A},midudev`,
    `${ID_B},http://www.youtube.com/channel/${ID_B},Otro canal`,
  ].join("\n");
  assert.deepEqual(C.parseTakeoutCsv(csv), [
    { id: ID_A, title: "midudev" },
    { id: ID_B, title: "Otro canal" },
  ]);
});

test("parseTakeoutCsv admite títulos entre comillas con comas y comillas dobles", () => {
  const csv = `Channel Id,Channel Url,Channel Title\r\n${ID_A},http://x,"Hola, ""mundo"""\r\n`;
  assert.deepEqual(C.parseTakeoutCsv(csv), [{ id: ID_A, title: 'Hola, "mundo"' }]);
});

test("parseTakeoutCsv ignora filas sin ID de canal válido", () => {
  const csv = `a,b,c\nhola,adios,nada\n${ID_C},u,Bueno\n,,\n`;
  assert.deepEqual(C.parseTakeoutCsv(csv), [{ id: ID_C, title: "Bueno" }]);
});

test("parseTakeoutCsv devuelve lista vacía si no hay canales", () => {
  assert.deepEqual(C.parseTakeoutCsv("nombre,edad\nAna,30\n"), []);
});

// --- Interpretar "Añadir canal" ---

test("parseChannelInput reconoce @nombre", () => {
  assert.deepEqual(C.parseChannelInput("  @midudev "), { handle: "@midudev" });
});

test("parseChannelInput reconoce URL con @nombre", () => {
  assert.deepEqual(C.parseChannelInput("https://www.youtube.com/@midudev/videos"), { handle: "@midudev" });
});

test("parseChannelInput reconoce URL /channel/UC…", () => {
  assert.deepEqual(C.parseChannelInput(`https://youtube.com/channel/${ID_A}`), { id: ID_A });
});

test("parseChannelInput devuelve null para texto que no es un canal", () => {
  assert.equal(C.parseChannelInput("hola"), null);
  assert.equal(C.parseChannelInput(""), null);
  assert.equal(C.parseChannelInput("https://www.youtube.com/watch?v=nLCablil1Cc"), null);
});

// --- Fusionar y ordenar ---

test("mergeChannels añade nuevos, cuenta repetidos (también dentro de lo importado) y ordena por nombre", () => {
  const existing = [{ id: ID_B, title: "beta" }];
  const incoming = [
    { id: ID_C, title: "Gamma" },
    { id: ID_A, title: "alfa" },
    { id: ID_B, title: "beta" },
    { id: ID_A, title: "alfa" },
  ];
  const r = C.mergeChannels(existing, incoming);
  assert.equal(r.added, 2);
  assert.equal(r.duplicates, 2);
  assert.deepEqual(r.channels.map((c) => c.title), ["alfa", "beta", "Gamma"]);
});

test("removeChannel quita el canal por ID", () => {
  const list = [{ id: ID_A, title: "a" }, { id: ID_B, title: "b" }];
  assert.deepEqual(C.removeChannel(list, ID_A), [{ id: ID_B, title: "b" }]);
});

// --- Almacenamiento y caché ---

function memoryStorage() {
  const data = {};
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
}

function brokenStorage() {
  const fail = () => { throw new Error("SecurityError"); };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

test("createStore guarda y recupera la lista de canales", () => {
  const storage = memoryStorage();
  const s1 = C.createStore(storage);
  assert.deepEqual(s1.loadChannels(), []);
  s1.saveChannels([{ id: ID_A, title: "a" }]);
  assert.deepEqual(C.createStore(storage).loadChannels(), [{ id: ID_A, title: "a" }]);
});

test("createStore con almacenamiento bloqueado funciona en memoria y avisa", () => {
  const s = C.createStore(brokenStorage());
  assert.equal(s.persistent, false);
  s.saveChannels([{ id: ID_A, title: "a" }]);
  assert.deepEqual(s.loadChannels(), [{ id: ID_A, title: "a" }]);
});

test("createStore tolera datos corruptos", () => {
  const storage = memoryStorage();
  storage.setItem("mitv.channels", "{no es json");
  assert.deepEqual(C.createStore(storage).loadChannels(), []);
});

test("la caché devuelve el valor antes de caducar y null después", () => {
  let now = 1000;
  const s = C.createStore(memoryStorage(), () => now);
  s.setCached("k", { a: 1 });
  now += 29 * 60 * 1000;
  assert.deepEqual(s.getCached("k", 30 * 60 * 1000), { a: 1 });
  now += 2 * 60 * 1000;
  assert.equal(s.getCached("k", 30 * 60 * 1000), null);
});

// --- Cliente de la API (fetch simulado: es la frontera de red) ---

function fakeFetch(routes) {
  const calls = [];
  const fn = async (url) => {
    calls.push(url);
    const u = new URL(url);
    const handler = routes[u.pathname.split("/").pop()];
    if (!handler) return { ok: false, status: 404, json: async () => ({}) };
    const body = handler(u.searchParams);
    return { ok: true, status: 200, json: async () => body };
  };
  fn.calls = calls;
  return fn;
}

const channelItem = (id, title) => ({
  id,
  snippet: { title, thumbnails: { default: { url: `https://img/${id}.jpg` } } },
  contentDetails: { relatedPlaylists: { uploads: "UU" + id.slice(2) } },
});

test("createApi lanza error claro si no hay clave", async () => {
  const api = C.createApi({ key: "", fetch: fakeFetch({}), store: C.createStore(memoryStorage()) });
  await assert.rejects(api.getChannelsInfo([ID_A]), { code: "no-key" });
});

test("getChannelByHandle devuelve el canal o null si no existe", async () => {
  const f = fakeFetch({
    channels: (p) => (p.get("forHandle") === "@midudev" ? { items: [channelItem(ID_A, "midudev")] } : {}),
  });
  const api = C.createApi({ key: "K", fetch: f, store: C.createStore(memoryStorage()) });
  const ch = await api.getChannelByHandle("@midudev");
  assert.equal(ch.id, ID_A);
  assert.equal(ch.title, "midudev");
  assert.equal(ch.avatar, `https://img/${ID_A}.jpg`);
  assert.equal(await api.getChannelByHandle("@noexiste"), null);
});

test("getChannelsInfo pide en lotes de 50 y usa la caché de 7 días", async () => {
  const ids = Array.from({ length: 60 }, (_, i) => "UC" + String(i).padStart(22, "x"));
  const f = fakeFetch({
    channels: (p) => ({ items: p.get("id").split(",").map((id) => channelItem(id, "t" + id)) }),
  });
  let now = 0;
  const api = C.createApi({ key: "K", fetch: f, store: C.createStore(memoryStorage(), () => now) });
  const info = await api.getChannelsInfo(ids);
  assert.equal(Object.keys(info).length, 60);
  assert.equal(f.calls.length, 2);
  now += 6 * 24 * 3600 * 1000;
  await api.getChannelsInfo(ids);
  assert.equal(f.calls.length, 2);
});

test("getLatestVideos devuelve 10 como máximo, del más nuevo al más antiguo, y cachea 30 min", async () => {
  const items = Array.from({ length: 12 }, (_, i) => ({
    snippet: {
      title: "v" + i,
      publishedAt: new Date(Date.UTC(2026, 0, 1 + ((i * 5) % 12))).toISOString(),
      resourceId: { videoId: "vid" + i },
      thumbnails: { medium: { url: "https://img/v" + i } },
    },
  }));
  const f = fakeFetch({ playlistItems: () => ({ items }) });
  let now = 0;
  const api = C.createApi({ key: "K", fetch: f, store: C.createStore(memoryStorage(), () => now) });
  const videos = await api.getLatestVideos({ id: ID_A, uploads: "UU" + ID_A.slice(2) });
  assert.equal(videos.length, 10);
  const dates = videos.map((v) => v.publishedAt);
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.ok(videos[0].videoId.startsWith("vid"));
  now += 10 * 60 * 1000;
  await api.getLatestVideos({ id: ID_A, uploads: "UU" + ID_A.slice(2) });
  assert.equal(f.calls.length, 1);
});

test("los errores HTTP de la API se convierten en error 'api'", async () => {
  const f = async () => ({ ok: false, status: 403, json: async () => ({}) });
  const api = C.createApi({ key: "K", fetch: f, store: C.createStore(memoryStorage()) });
  await assert.rejects(api.getChannelByHandle("@x"), { code: "api" });
});

test("el cliente nunca llama a search", async () => {
  const f = fakeFetch({
    channels: () => ({ items: [channelItem(ID_A, "a")] }),
    playlistItems: () => ({ items: [] }),
  });
  const api = C.createApi({ key: "K", fetch: f, store: C.createStore(memoryStorage()) });
  await api.getChannelByHandle("@a");
  await api.getChannelsInfo([ID_B]);
  await api.getLatestVideos({ id: ID_A, uploads: "UUx" });
  assert.ok(f.calls.every((u) => !new URL(u).pathname.endsWith("/search")));
});
