// Une la lógica (puzzle.js) con la página: arrastrar y soltar, pulsar o teclado.
(function () {
  "use strict";

  const { createGame, formatTime, shuffle, makePieces } = window.Puzzle;

  const WIDTH = 900;
  const HEIGHT = 600;
  const LEVELS = { 3: [3, 1], 6: [3, 2], 12: [4, 3] };
  const HINT_MS = 2000;
  const SVG = "http://www.w3.org/2000/svg";

  const $ = (id) => document.getElementById(id);
  const board = $("tablero");
  const slotLayer = $("huecos");
  const pieceLayer = $("encajadas");
  const tray = $("bandeja");
  const timer = $("tiempo");
  const progress = $("progreso");
  const progressText = $("progreso-texto");
  const errorsText = $("fallos");
  const message = $("mensaje");
  const undoButton = $("deshacer");
  const hintButton = $("pista");
  const restartButton = $("reiniciar");
  const dialog = $("confirmar");
  const levelInputs = [...document.querySelectorAll('input[name="nivel"]')];

  let total = 3;
  let game = null;
  let pieceEls = new Map(); // número → elemento
  let slotEls = new Map();
  let held = null; // número de la pieza cogida, arrastrando o pulsando
  let hintTimer = null;

  // --- Construir el tablero ---

  function svgEl(name, attrs) {
    const el = document.createElementNS(SVG, name);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  const percent = (value, of) => (value / of) * 100 + "%";

  function buildPiece(p) {
    const el = document.createElement("div");
    el.className = "pieza";
    el.dataset.n = p.n;
    el.draggable = true;
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", "Pieza " + p.n);
    el.setAttribute("aria-pressed", "false");
    // Medidas relativas al tablero: sirven en la bandeja y una vez encajada
    const boxW = p.w + 2 * p.margin;
    const boxH = p.h + 2 * p.margin;
    el.style.setProperty("--w", boxW / WIDTH);
    el.style.setProperty("--izq", percent(p.x - p.margin, WIDTH));
    el.style.setProperty("--arr", percent(p.y - p.margin, HEIGHT));
    el.style.aspectRatio = boxW + " / " + boxH;

    const svg = svgEl("svg", {
      viewBox: [p.x - p.margin, p.y - p.margin, boxW, boxH].join(" "),
      "aria-hidden": "true",
    });
    const clip = svgEl("clipPath", { id: "recorte-" + p.n });
    clip.append(svgEl("path", { d: p.path }));
    const image = svgEl("g", { "clip-path": "url(#recorte-" + p.n + ")" });
    image.append(svgEl("use", { href: "#escena" }));
    const number = svgEl("g", { class: "numero" });
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    number.append(svgEl("circle", { cx, cy, r: 38 }));
    const text = svgEl("text", { x: cx, y: cy, "text-anchor": "middle", "dominant-baseline": "central" });
    text.textContent = p.n;
    number.append(text);
    svg.append(clip, image, svgEl("path", { d: p.path, class: "junta" }), number);
    el.append(svg);

    el.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", String(p.n)); // Firefox lo exige
      event.dataTransfer.effectAllowed = "move";
      say("");
      hold(p.n);
    });
    el.addEventListener("dragend", release);
    el.addEventListener("click", () => toggleHold(p.n));
    el.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      toggleHold(p.n);
      if (held !== null) slotLayer.querySelector(".hueco:enabled").focus(); // al tablero, sin tabular
    });
    return el;
  }

  function buildSlot(p) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "hueco";
    el.dataset.n = p.n;
    el.setAttribute("aria-label", "Hueco " + p.n);
    el.style.left = percent(p.x, WIDTH);
    el.style.top = percent(p.y, HEIGHT);
    el.style.width = percent(p.w, WIDTH);
    el.style.height = percent(p.h, HEIGHT);
    const number = document.createElement("span");
    number.className = "numero";
    number.textContent = p.n;
    el.append(number);

    el.addEventListener("dragover", (event) => {
      if (held === null) return;
      event.preventDefault(); // permite soltar aquí
      el.classList.add("esta-encima");
    });
    el.addEventListener("dragleave", () => el.classList.remove("esta-encima"));
    el.addEventListener("drop", (event) => {
      event.preventDefault();
      drop(p.n);
    });
    el.addEventListener("click", () => {
      if (held === null) say("Primero coge una pieza de la bandeja.");
      else drop(p.n);
    });
    return el;
  }

  function newGame(size) {
    total = size;
    const [cols, rows] = LEVELS[size];
    const pieces = makePieces(cols, rows, WIDTH, HEIGHT);
    game = createGame(size, () => performance.now());
    held = null;
    clearHint();

    pieceEls = new Map(pieces.map((p) => [p.n, buildPiece(p)]));
    slotEls = new Map(pieces.map((p) => [p.n, buildSlot(p)]));
    $("contornos").replaceChildren(...pieces.map((p) => svgEl("path", { d: p.path })));
    slotLayer.replaceChildren(...slotEls.values());
    pieceLayer.replaceChildren();
    tray.replaceChildren(...shuffle(pieces.map((p) => p.n)).map((n) => pieceEls.get(n)));
    document.body.dataset.nivel = size;
    document.body.classList.remove("completo");
    $("final").replaceChildren();
    say("");
    paint();
  }

  // --- Estado visible ---

  function paintTime() {
    timer.textContent = formatTime(game.elapsed());
  }

  function tick() {
    paintTime();
    if (game.isRunning()) requestAnimationFrame(tick);
  }

  function paint() {
    paintTime();
    progress.max = total;
    progress.value = game.placedCount();
    progressText.textContent = game.placedCount() + " de " + total + " piezas";
    const errors = game.errors();
    errorsText.textContent = errors + (errors === 1 ? " fallo" : " fallos");
    undoButton.disabled = game.placedCount() === 0 || game.isComplete();
    hintButton.disabled = game.isComplete();
    restartButton.textContent = game.isComplete() ? "Jugar otra vez" : "Empezar de nuevo";
  }

  function say(text, kind) {
    message.textContent = text;
    message.className = "mensaje" + (kind ? " es-" + kind : "");
  }

  // --- Coger y soltar ---

  function hold(n) {
    release();
    held = n;
    pieceEls.get(n).setAttribute("aria-pressed", "true");
    board.classList.add("esperando");
    const wasRunning = game.isRunning();
    game.start();
    if (!wasRunning) tick();
  }

  function release() {
    if (held !== null) pieceEls.get(held).setAttribute("aria-pressed", "false");
    held = null;
    board.classList.remove("esperando");
    slotEls.forEach((s) => s.classList.remove("esta-encima"));
  }

  function toggleHold(n) {
    if (held === n) {
      release();
      say("");
      return;
    }
    hold(n);
    say("Pieza " + n + " cogida: elige su hueco.");
  }

  function drop(slotNumber) {
    const n = held;
    release();
    if (n === null) return;
    clearHint();
    const slot = slotEls.get(slotNumber);

    if (!game.place(n, slotNumber)) {
      say("La pieza " + n + " no encaja en el hueco " + slotNumber + ". Prueba en otro o pide una pista.", "error");
      slot.classList.remove("rechaza");
      void slot.offsetWidth; // reinicia la animación si se repite el fallo
      slot.classList.add("rechaza");
      paint();
      return;
    }

    const piece = pieceEls.get(n);
    piece.draggable = false;
    piece.tabIndex = -1;
    piece.setAttribute("aria-hidden", "true");
    pieceLayer.append(piece);
    slot.disabled = true;
    paint();

    if (game.isComplete()) finish();
    else {
      say("Pieza " + n + " encajada.", "exito");
      tray.querySelector(".pieza").focus({ preventScroll: true });
    }
  }

  function finish() {
    const errors = game.errors();
    say(
      "¡Puzzle completado en " + formatTime(game.elapsed()) + "! " +
        (errors === 0 ? "Sin ningún fallo." : "Con " + errorsText.textContent + "."),
      "exito"
    );
    // Copia de la escena, ya de una pieza, que se puede animar
    $("final").append($("escena").cloneNode(true));
    $("final").firstChild.removeAttribute("id");
    document.body.classList.add("completo");
    restartButton.focus({ preventScroll: true });
  }

  // --- Deshacer, pista y reinicio ---

  function undo() {
    const n = game.undo();
    if (n === null) return;
    release();
    const piece = pieceEls.get(n);
    piece.draggable = true;
    piece.tabIndex = 0;
    piece.removeAttribute("aria-hidden");
    tray.append(piece);
    slotEls.get(n).disabled = false;
    say("Pieza " + n + " de vuelta en la bandeja.");
    paint();
    piece.focus({ preventScroll: true });
  }

  function clearHint() {
    clearTimeout(hintTimer);
    document.querySelectorAll(".pista").forEach((el) => el.classList.remove("pista"));
  }

  function hint() {
    clearHint();
    const n = held !== null ? held : Number(tray.querySelector(".pieza").dataset.n);
    pieceEls.get(n).classList.add("pista");
    slotEls.get(n).classList.add("pista");
    say("Pista: la pieza " + n + " va en el hueco " + n + ".");
    hintTimer = setTimeout(clearHint, HINT_MS);
  }

  // Si se va a perder avance, pregunta antes
  function confirmThen(action, onCancel) {
    if (game.placedCount() === 0 || game.isComplete()) {
      action();
      return;
    }
    dialog.returnValue = "";
    dialog.onclose = () => (dialog.returnValue === "si" ? action() : onCancel && onCancel());
    dialog.showModal();
  }

  undoButton.addEventListener("click", undo);
  hintButton.addEventListener("click", hint);
  restartButton.addEventListener("click", () => confirmThen(() => newGame(total)));

  for (const input of levelInputs) {
    input.addEventListener("change", () => {
      confirmThen(
        () => newGame(Number(input.value)),
        () => { levelInputs.find((i) => Number(i.value) === total).checked = true; }
      );
    });
  }

  function toggleClass(id, className) {
    const button = $(id);
    button.addEventListener("click", () => {
      const on = document.body.classList.toggle(className);
      button.setAttribute("aria-pressed", String(on));
    });
  }
  toggleClass("ver-imagen", "con-imagen");
  toggleClass("ver-numeros", "con-numeros");

  document.addEventListener("keydown", (event) => {
    if (dialog.open) return;
    if (event.key === "Escape" && held !== null) {
      pieceEls.get(held).focus();
      release();
      say("");
    }
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "z") {
      event.preventDefault();
      undo();
    }
  });

  levelInputs.find((i) => i.value === "3").checked = true; // Firefox recuerda el último al recargar
  newGame(3);
})();
