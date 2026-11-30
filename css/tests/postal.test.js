// Tests de la lógica de la postal (specs/postal.md). Ejecutar: node --test "tests/*.test.js"
const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../postal.js");

const close = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, a + " ≉ " + b);

test("contrast sigue la fórmula de WCAG", () => {
  close(P.contrast([255, 255, 255], [0, 0, 0]), 21);
  close(P.contrast([0, 0, 0], [255, 255, 255]), 21);
  close(P.contrast([118, 118, 118], [255, 255, 255]), 4.54);
  close(P.contrast([9, 9, 9], [9, 9, 9]), 1);
});

test("blend mezcla según la opacidad", () => {
  assert.deepEqual(P.blend([0, 0, 0], [200, 100, 50], 0), [0, 0, 0]);
  assert.deepEqual(P.blend([0, 0, 0], [200, 100, 50], 0.5), [100, 50, 25]);
});

test("saturate: 100 % no cambia y 0 % deja grises", () => {
  P.saturate([200, 100, 50], 100).forEach((v, i) => close(v, [200, 100, 50][i], 0.5));
  const [r, g, b] = P.saturate([200, 100, 50], 0);
  close(r, g, 0.5);
  close(g, b, 0.5);
});

test("gradientAt a 180deg va de arriba abajo y acaba en el alcance", () => {
  const g = { angulo: 180, colorA: "#000000", colorB: "#ffffff", intensidad: 80, alcance: 50 };
  close(P.gradientAt(50, 0, 100, 200, g).alpha, 0.8);
  assert.deepEqual(P.gradientAt(50, 0, 100, 200, g).color, [0, 0, 0]);
  close(P.gradientAt(50, 100, 100, 200, g).alpha, 0.12);
  close(P.gradientAt(50, 190, 100, 200, g).alpha, 0.12);
  assert.equal(P.gradientAt(50, 0, 100, 200, { ...g, intensidad: 0 }).alpha, 0);
});

test("drawRect: fill deforma, contain cabe y cover llena", () => {
  const at = (ajuste) => P.drawRect(400, 500, { ajuste, enfoqueX: 50, enfoqueY: 50 });
  assert.deepEqual(at("fill"), { x: 0, y: 0, w: 400, h: 500 });
  const contain = at("contain");
  close(contain.w, 400);
  close(contain.h, 266.67);
  const cover = at("cover");
  close(cover.h, 500);
  close(cover.x, -175);
});

test("checkPhoto distingue deformada, faro cortado y resuelta", () => {
  const check = (s) => P.checkPhoto({ proporcion: "4 / 5", ajuste: "cover", enfoqueX: 50, enfoqueY: 50, ...s });
  assert.equal(check({ ajuste: "fill" }), "deformada");
  assert.equal(check({}), "cortada");
  assert.equal(check({ enfoqueX: 10 }), "ok");
  assert.equal(check({ ajuste: "contain" }), "ok");
  assert.equal(check({ proporcion: "16 / 9", ajuste: "cover", enfoqueX: 50 }), "ok");
});

test("blurRegion conserva un color liso y suaviza un borde", () => {
  const flat = Array.from({ length: 20 }, () => [10, 20, 30]);
  P.blurRegion(flat, 10, 2, 3).forEach((c) => c.forEach((v, i) => close(v, [10, 20, 30][i], 0.01)));
  const edge = [];
  for (let y = 0; y < 2; y++) for (let x = 0; x < 10; x++) edge.push(x < 5 ? [0, 0, 0] : [255, 255, 255]);
  const out = P.blurRegion(edge, 10, 2, 2);
  assert.ok(out[4][0] > 60 && out[4][0] < 128);
  assert.deepEqual(P.blurRegion(edge, 10, 2, 0), edge);
});

test("cssFor incluye los valores del estado", () => {
  const s = { ...P.START, ajuste: "cover", enfoqueX: 10, desenfoque: 14, opacidad: 70, saturacion: 110, angulo: 180, intensidad: 80 };
  assert.match(P.cssFor("foto", s), /aspect-ratio: 4 \/ 5;[\s\S]*object-fit: cover;[\s\S]*object-position: 10% 50%;/);
  assert.match(P.cssFor("degradado", s), /linear-gradient\(180deg, rgb\(\d+ \d+ \d+ \/ 80%\), rgb\(/);
  assert.match(P.cssFor("cristal", s), /rgb\(255 255 255 \/ 70%\)[\s\S]*blur\(14px\) saturate\(110%\)/);
});

test("al empezar la foto está mal y la solución la arregla en las tres proporciones", () => {
  assert.notEqual(P.checkPhoto(P.START), "ok");
  for (const proporcion of P.RATIOS) {
    assert.equal(P.checkPhoto({ ...P.START, ...P.SOLUTIONS.foto, proporcion }), "ok");
  }
});
