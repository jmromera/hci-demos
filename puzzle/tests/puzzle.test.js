// Tests de la lógica del puzzle (specs/puzzle.md). Ejecutar: node --test "tests/*.test.js"
const test = require("node:test");
const assert = require("node:assert/strict");
const { createGame, formatTime, shuffle, makePieces } = require("../puzzle.js");

function gameWithClock() {
  const clock = { ms: 1000 };
  return { clock, game: createGame(3, () => clock.ms) };
}

test("formatTime muestra minutos, segundos y décimas", () => {
  assert.equal(formatTime(0), "00:00,0");
  assert.equal(formatTime(7340), "00:07,3");
  assert.equal(formatTime(59990), "00:59,9");
  assert.equal(formatTime(61000), "01:01,0");
});

test("el tiempo no corre hasta coger la primera pieza", () => {
  const { clock, game } = gameWithClock();
  clock.ms += 5000;
  assert.equal(game.elapsed(), 0);
  game.start();
  clock.ms += 1200;
  assert.equal(game.elapsed(), 1200);
});

test("coger más piezas no reinicia el tiempo", () => {
  const { clock, game } = gameWithClock();
  game.start();
  clock.ms += 1000;
  game.start();
  clock.ms += 500;
  assert.equal(game.elapsed(), 1500);
});

test("una pieza solo encaja en su hueco y los intentos malos cuentan como fallo", () => {
  const { game } = gameWithClock();
  game.start();
  assert.equal(game.place(2, 1), false);
  assert.equal(game.placedCount(), 0);
  assert.equal(game.errors(), 1);
  assert.equal(game.place(2, 2), true);
  assert.equal(game.placedCount(), 1);
  assert.equal(game.errors(), 1);
});

test("colocar la última pieza para el tiempo", () => {
  const { clock, game } = gameWithClock();
  game.start();
  game.place(1, 1);
  game.place(2, 2);
  assert.equal(game.isComplete(), false);
  clock.ms += 7300;
  game.place(3, 3);
  assert.equal(game.isComplete(), true);
  clock.ms += 9000;
  assert.equal(game.elapsed(), 7300);
  game.start();
  assert.equal(game.elapsed(), 7300);
});

test("undo devuelve la última pieza encajada, y nada si no hay o si está completo", () => {
  const { game } = gameWithClock();
  game.start();
  assert.equal(game.undo(), null);
  game.place(3, 3);
  game.place(1, 1);
  assert.equal(game.undo(), 1);
  assert.equal(game.placedCount(), 1);
  game.place(1, 1);
  game.place(2, 2);
  assert.equal(game.undo(), null);
  assert.equal(game.isComplete(), true);
});

test("shuffle conserva las piezas y nunca las deja ordenadas", () => {
  for (const random of [() => 0, () => 0.5, () => 0.999999, Math.random]) {
    const out = shuffle([1, 2, 3], random);
    assert.deepEqual([...out].sort(), [1, 2, 3]);
    assert.notDeepEqual(out, [1, 2, 3]);
  }
});

test("makePieces numera por filas y cubre el tablero", () => {
  const pieces = makePieces(4, 3, 900, 600);
  assert.equal(pieces.length, 12);
  assert.deepEqual(pieces.map((p) => p.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual([pieces[5].x, pieces[5].y, pieces[5].w, pieces[5].h], [225, 200, 225, 200]);
});

test("las piezas vecinas comparten el mismo borde y el contorno es recto", () => {
  const cols = 4;
  const rows = 3;
  const pieces = makePieces(cols, rows, 900, 600);
  // Cada lado es una lista de puntos; el del vecino se recorre al revés
  const reversed = (side) => [...side].reverse();
  for (const p of pieces) {
    const i = p.n - 1;
    if ((i + 1) % cols) assert.deepEqual(p.sides.right, reversed(pieces[i + 1].sides.left));
    else assert.equal(p.sides.right.length, 2);
    if (i + cols < pieces.length) assert.deepEqual(p.sides.bottom, reversed(pieces[i + cols].sides.top));
    else assert.equal(p.sides.bottom.length, 2);
  }
});
