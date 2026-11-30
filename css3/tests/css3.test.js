// Tests de la página css3 (specs/css3.md). Ejecutar: node --test "tests/*.test.js"
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const leer = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const html = leer("index.html");
const css = leer("style.css");

const bloques = [...html.matchAll(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)].map((m) => m[1]);
const ejemplos = [...html.matchAll(/<section class="ejemplo"/g)];

test("CA1: hay seis ejemplos y cada uno tiene escenario y código", () => {
  assert.equal(ejemplos.length, 6);
  assert.equal(bloques.length, 6);
  assert.equal([...html.matchAll(/class="escenario/g)].length, 6);
  for (const b of bloques) assert.ok(b.trim().length > 40);
});

test("CA2: aparecen todas las propiedades que pide el enunciado", () => {
  const codigo = bloques.join("\n");
  for (const parte of [
    "linear-gradient", "box-shadow", "text-shadow", "border-radius", "transform:",
    "transition:", ":hover", "@keyframes", "animation:", "display: grid", "display: flex", "@media",
  ]) {
    assert.ok(codigo.includes(parte), `falta ${parte} en el código mostrado`);
  }
});

test("CA3: cada línea del código mostrado está en style.css", () => {
  const lineasCss = new Set(css.split("\n").map((l) => l.trim()));
  const faltan = [];
  bloques.forEach((b, i) => {
    for (const linea of b.split("\n").map((l) => l.trim()).filter(Boolean)) {
      if (!lineasCss.has(linea)) faltan.push(`ejemplo ${i + 1}: ${linea}`);
    }
  });
  assert.deepEqual(faltan, []);
});

test("el CSS usa espacios, no tabuladores (las líneas del código se comparan tal cual)", () => {
  assert.equal(css.includes("	"), false);
});

test("CA12: un h1, seis h2, un aria-label y escenarios decorativos ocultos", () => {
  assert.equal([...html.matchAll(/<h1[ >]/g)].length, 1);
  assert.equal([...html.matchAll(/<h2[ >]/g)].length, 6);
  assert.equal([...html.matchAll(/<pre tabindex="0" role="region" aria-label="[^"]+"/g)].length, 6);
  const decorativos = [...html.matchAll(/<div class="escenario" aria-hidden="true">/g)].length;
  assert.equal(decorativos, 4, "los ejemplos 1, 2, 3 y 5 son decorativos; el 4 y el 6 son interactivos");
});

test("CA8: las animaciones se pausan con la clase y con reducir movimiento", () => {
  assert.match(css, /\.en-pausa \* \{\s*animation-play-state: paused;/);
  assert.match(html, /prefers-reduced-motion: reduce[\s\S]{0,120}en-pausa/);
});

// --- CA11: contraste ---
function rgb(c) {
  if (c.startsWith("#")) return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [h, s, l] = c.match(/hsl\((\d+) (\d+)% (\d+)%\)/).slice(1).map(Number);
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}
function luminancia(c) {
  const [r, g, b] = rgb(c).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a, b) {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
const variables = (bloque) => Object.fromEntries([...bloque.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
const trozo = (inicio) => css.slice(css.indexOf(inicio), css.indexOf("}", css.indexOf(inicio)));
const claro = variables(trozo(":root {"));
const oscuro = { ...claro, ...variables(trozo(':root[data-theme="dark"] {')) };
const sistema = { ...claro, ...variables(trozo(":root:not([data-theme]) {")) };

test("el tema oscuro elegido y el del sistema son el mismo", () => {
  assert.notEqual(claro.fondo, oscuro.fondo);
  assert.deepEqual(sistema, oscuro);
});

for (const [nombre, tema] of [["claro", claro], ["oscuro", oscuro]]) {
  test(`CA11: el texto y el código superan 4,5:1 en el tema ${nombre}`, () => {
    const pares = [
      ["texto", "fondo"], ["texto", "panel"], ["texto", "escenario"], ["suave", "fondo"], ["suave", "panel"], ["suave", "escenario"],
      ["enlace", "fondo"], ["enlace", "panel"], ["codigo-inline", "fondo"], ["codigo-inline", "panel"], ["foco-texto", "foco"],
      ["c-texto", "codigo"], ["c-selector", "codigo"], ["c-propiedad", "codigo"], ["c-valor", "codigo"], ["c-arroba", "codigo"],
    ];
    for (const [t, f] of pares) assert.ok(contraste(tema[t], tema[f]) >= 4.5, `${t} sobre ${f}: ${contraste(tema[t], tema[f]).toFixed(2)}`);
  });
}

test("CA11: el texto oscuro se lee sobre los cuatro colores del modelo de caja", () => {
  for (const c of ["caja-margen", "caja-borde", "caja-relleno", "caja-contenido"]) {
    assert.ok(contraste("#202124", claro[c]) >= 4.5, c);
  }
});

test("CA16: cada style.css:línea lleva a la primera línea del código mostrado", () => {
  const lineas = css.split(/\r?\n/);
  const origenes = [...html.matchAll(/style\.css:(\d+)</g)].map((m) => Number(m[1]));
  assert.equal(origenes.length, 6);
  origenes.forEach((n, i) => assert.equal(lineas[n - 1], bloques[i].split(/\r?\n/)[0]));
});

test("CA11: la tarjeta del ejemplo 4 se lee antes y después del hover", () => {
  assert.ok(contraste("#ffffff", "hsl(215 70% 38%)") >= 4.5);
  assert.ok(contraste("#202124", "hsl(48 95% 60%)") >= 4.5);
});

test("CA15: cada barra cambia una variable que usa el código mostrado, con el mismo valor inicial", () => {
  const barras = [...html.matchAll(/data-var="(--[\w-]+)" data-unidad="(\w*)" [^>]*value="([^"]+)"/g)];
  assert.equal(barras.length, 11);
  const codigo = bloques.join("\n");
  for (const [, v, u, valor] of barras) {
    const m = codigo.match(new RegExp(`var\\(${v}, (-?[\\d.]+)(\\w*)\\)`));
    assert.ok(m, `${v} no sale en el código`);
    assert.equal(Number(m[1]), Number(valor), v);
    assert.equal(m[2], u, v);
  }
});

test("CA14: la preferencia de tema lleva el prefijo de la demo (ADR 0001)", () => {
  const claves = [...(html + leer("app.js")).matchAll(/localStorage\.\w+\(["']([^"']+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(claves)], ["css3.tema"]);
});
