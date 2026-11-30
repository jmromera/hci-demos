// Lógica del puzzle (specs/puzzle.md): sin DOM, para poder probarla con node --test.
// En el navegador queda en window.Puzzle; en Node se exporta con module.exports.
(function (root) {
  "use strict";

  // 7340 ms → "00:07,3"
  function formatTime(ms) {
    const tenths = Math.floor(ms / 100);
    const two = (n) => String(n).padStart(2, "0");
    return two(Math.floor(tenths / 600)) + ":" + two(Math.floor(tenths / 10) % 60) + "," + (tenths % 10);
  }

  // Mezcla de Fisher-Yates. Si por azar sale el orden original, lo desplaza un puesto.
  function shuffle(list, random = Math.random) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    if (out.every((v, i) => v === list[i])) out.push(out.shift());
    return out;
  }

  // --- Partida ---

  // `now` devuelve milisegundos. El tiempo se calcula restando, no contando pulsos,
  // para que no se desvíe si el navegador ralentiza la pestaña.
  function createGame(total, now) {
    const placed = []; // en orden, para poder deshacer
    let errors = 0;
    let startedAt = null;
    let finishedAt = null;

    const isComplete = () => placed.length === total;

    return {
      isComplete,
      isRunning: () => startedAt !== null && finishedAt === null,
      placedCount: () => placed.length,
      errors: () => errors,
      start() {
        if (startedAt === null) startedAt = now();
      },
      place(piece, slot) {
        if (piece !== slot) {
          errors++;
          return false;
        }
        placed.push(piece);
        if (isComplete()) finishedAt = now();
        return true;
      },
      undo() {
        if (!placed.length || isComplete()) return null;
        return placed.pop();
      },
      elapsed() {
        if (startedAt === null) return 0;
        return (finishedAt === null ? now() : finishedAt) - startedAt;
      },
    };
  }

  // --- Forma de las piezas ---

  // Pestaña de `size` centrada en el lado: [posición a lo largo, altura]. Son los puntos de
  // control de 4 curvas de Bézier, precedidos del punto donde acaba el tramo recto.
  const KNOB = [
    [-0.5, 0],
    [-0.3, 0], [-0.2, 0.15], [-0.35, 0.35],
    [-0.7, 0.75], [-0.4, 1.05], [0, 1.05],
    [0.4, 1.05], [0.7, 0.75], [0.35, 0.35],
    [0.2, 0.15], [0.3, 0], [0.5, 0],
  ];

  // Puntos de un lado, de izquierda a derecha o de arriba abajo. `dir` 0 = recto.
  function sidePoints(x, y, length, horizontal, dir, size) {
    const at = (u, v) => (horizontal ? [x + u, y + v] : [x + v, y + u]);
    if (!dir) return [at(0, 0), at(length, 0)];
    return [
      at(0, 0),
      ...KNOB.map(([u, v]) => at(length / 2 + u * size, v * size * dir)),
      at(length, 0),
    ];
  }

  const fmt = ([x, y]) => +x.toFixed(2) + " " + +y.toFixed(2);

  function sideToPath(points) {
    if (points.length === 2) return "L" + fmt(points[1]);
    let d = "L" + fmt(points[1]);
    for (let i = 2; i < points.length - 1; i += 3) {
      d += "C" + points.slice(i, i + 3).map(fmt).join(" ");
    }
    return d + "L" + fmt(points[points.length - 1]);
  }

  function makePieces(cols, rows, width, height) {
    const w = width / cols;
    const h = height / rows;
    const size = 0.24 * Math.min(w, h);
    const dir = (c, r) => ((c + r) % 2 ? 1 : -1);
    const horizontal = (c, r) =>
      sidePoints(c * w, r * h, w, true, r > 0 && r < rows ? dir(c, r) : 0, size);
    const vertical = (c, r) =>
      sidePoints(c * w, r * h, h, false, c > 0 && c < cols ? dir(c, r) : 0, size);

    const pieces = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // En el sentido de las agujas del reloj
        const sides = {
          top: horizontal(c, r),
          right: vertical(c + 1, r),
          bottom: horizontal(c, r + 1).reverse(),
          left: vertical(c, r).reverse(),
        };
        const path =
          "M" + fmt(sides.top[0]) +
          [sides.top, sides.right, sides.bottom, sides.left].map(sideToPath).join("") + "Z";
        // `margin`: lo que pueden sobresalir las pestañas
        pieces.push({ n: pieces.length + 1, x: c * w, y: r * h, w, h, margin: size * 1.1, sides, path });
      }
    }
    return pieces;
  }

  const api = { createGame, formatTime, shuffle, makePieces };

  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Puzzle = api;
})(this);
