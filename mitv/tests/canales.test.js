// Tests de la lógica de canales (specs/canales.md). Ejecutar: node --test "tests/*.test.js"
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

test("parseChannelInput reconoce un ID de canal suelto", () => {
  assert.deepEqual(C.parseChannelInput(` ${ID_A} `), { id: ID_A });
});

test("parseChannelInput reconoce URL /channel/UC…", () => {
  assert.deepEqual(C.parseChannelInput(`https://youtube.com/channel/${ID_A}`), { id: ID_A });
});

test("parseChannelInput marca @nombre y su URL como handle (sin API no se puede resolver)", () => {
  assert.deepEqual(C.parseChannelInput("  @midudev "), { handle: "@midudev" });
  assert.deepEqual(C.parseChannelInput("https://www.youtube.com/@midudev/videos"), { handle: "@midudev" });
});

test("parseChannelInput devuelve null para texto que no es un canal", () => {
  assert.equal(C.parseChannelInput("hola"), null);
  assert.equal(C.parseChannelInput(""), null);
  assert.equal(C.parseChannelInput("https://www.youtube.com/watch?v=nLCablil1Cc"), null);
});

// --- Lista de subidas del canal ---

test("uploadsPlaylistId cambia el prefijo UC por UU", () => {
  assert.equal(C.uploadsPlaylistId(ID_A), "UU" + ID_A.slice(2));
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

// --- Almacenamiento ---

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

// --- Canales por defecto (ADR 0004) ---

test("hay 3 canales por defecto, con ID válido, nombre y en orden alfabético", () => {
  assert.equal(C.DEFAULT_CHANNELS.length, 3);
  for (const c of C.DEFAULT_CHANNELS) {
    assert.deepEqual(C.parseChannelInput(c.id), { id: c.id });
    assert.ok(c.title);
  }
  assert.deepEqual(C.mergeChannels([], C.DEFAULT_CHANNELS).channels, C.DEFAULT_CHANNELS);
});

test("sin nada guardado se cargan los canales por defecto", () => {
  assert.deepEqual(C.createStore(memoryStorage()).loadChannels(C.DEFAULT_CHANNELS), C.DEFAULT_CHANNELS);
});

test("si el usuario vacía la lista, los canales por defecto no vuelven", () => {
  const storage = memoryStorage();
  C.createStore(storage).saveChannels([]);
  assert.deepEqual(C.createStore(storage).loadChannels(C.DEFAULT_CHANNELS), []);
});

test("con el almacenamiento bloqueado también se cargan los canales por defecto", () => {
  assert.deepEqual(C.createStore(brokenStorage()).loadChannels(C.DEFAULT_CHANNELS), C.DEFAULT_CHANNELS);
});
