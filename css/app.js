// Une la lógica (postal.js) con la página: controles, medidor, comparador y deshacer.
(function () {
  "use strict";

  const P = window.Postal;
  const $ = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];

  const SCENES = ["amanecer", "atardecer", "noche"];
  const STEPS = ["foto", "degradado", "cristal"];
  const MEASURE_WIDTH = 240; // ancho del lienzo de medida, en píxeles
  const MEASURE_DELAY_MS = 80; // la postal cambia al instante; la medida espera a que pare el control

  const stage = $("escenario");
  const now = $("ahora");
  const before = $("antes");
  const controls = all("[data-clave]");
  const status = $("estado");

  let state = { ...P.START };
  let step = "foto";
  let scene = "amanecer";
  const history = [];
  let committed = { ...state }; // último estado guardado en el historial
  const images = {};
  let solved = {};
  let pending = false;
  let measureTimer = null;
  let photoCache = new Map();

  // --- Pintar una postal ---

  function dress(card, s) {
    const img = card.querySelector("img");
    img.src = "fondos/" + scene + ".svg";
    img.style.objectFit = s.ajuste;
    img.style.objectPosition = s.enfoqueX + "% " + s.enfoqueY + "%";
    card.querySelector(".degradado").style.background = P.gradientCss(s);
    const panel = card.querySelector(".panel");
    panel.style.background = "rgb(255 255 255 / " + s.opacidad + "%)";
    panel.style.backdropFilter = P.glassCss(s);
    panel.style.webkitBackdropFilter = P.glassCss(s);
  }

  // --- Medir ---

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  // La foto solo cambia en el paso 1 o al cambiar el tamaño: se guarda la última de cada fondo
  function photoPixels(name, w, h) {
    const key = [w, h, state.ajuste, state.enfoqueX, state.enfoqueY].join();
    const cached = photoCache.get(name);
    if (cached && cached.key === key) return cached.pixels;
    const pixels = readPixels(name, w, h);
    photoCache.set(name, { key, pixels });
    return pixels;
  }

  function readPixels(name, w, h) {
    canvas.width = w;
    canvas.height = h;
    ctx.fillStyle = "rgb(" + P.PAPER.join(" ") + ")";
    ctx.fillRect(0, 0, w, h);
    const r = P.drawRect(w, h, state);
    ctx.drawImage(images[name], r.x, r.y, r.w, r.h);
    const data = ctx.getImageData(0, 0, w, h).data;
    const out = [];
    for (let i = 0; i < data.length; i += 4) out.push([data[i], data[i + 1], data[i + 2]]);
    return out;
  }

  function boxOf(elements, frame, scale) {
    const rects = elements.map((el) => el.getBoundingClientRect());
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const right = Math.max(...rects.map((r) => r.right));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    return { x: (left - frame.left) * scale, y: (top - frame.top) * scale, w: (right - left) * scale, h: (bottom - top) * scale };
  }

  function measureAll() {
    const frame = now.getBoundingClientRect();
    const scale = MEASURE_WIDTH / frame.width;
    const w = MEASURE_WIDTH;
    const h = Math.max(1, Math.round(frame.height * scale));
    const boxes = {
      title: boxOf([...now.querySelectorAll(".titulo span")], frame, scale),
      panel: boxOf([now.querySelector(".panel")], frame, scale),
      panelText: boxOf([...now.querySelectorAll(".panel span")], frame, scale),
    };
    const out = {};
    for (const name of SCENES) {
      if (images[name]) out[name] = P.measure(photoPixels(name, w, h), w, h, boxes, scale, state);
    }
    return out;
  }

  // --- Refrescar la página ---

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      paint();
    });
  }

  function paint() {
    stage.style.setProperty("--proporcion", state.proporcion);
    stage.style.setProperty("--relacion", P.ratioValue(state.proporcion));
    dress(now, state);
    dress(before, P.START);

    for (const control of controls) {
      const value = state[control.dataset.clave];
      if (control.type === "radio") control.checked = control.value === value;
      else control.value = value;
    }
    for (const output of all("output[data-de]")) {
      output.textContent = state[output.dataset.de] + (output.dataset.unidad || "");
    }
    for (const name of STEPS) $("codigo-" + name).textContent = P.cssFor(name, state);
    $("deshacer").disabled = history.length === 0;

    clearTimeout(measureTimer);
    measureTimer = setTimeout(paintResults, MEASURE_DELAY_MS);
  }

  const PHOTO_TEXT = {
    deformada: "La imagen está deformada: el faro y el barco se ven estirados.",
    cortada: "El faro no se ve entero: el recorte esconde lo que da nombre a la postal.",
    ok: "Sin deformar y con el faro entero.",
  };

  const ratioText = (value) => (Math.floor(value * 10) / 10).toFixed(1).replace(".", ",") + ":1";

  function paintMeter(name, key, results) {
    let worst = Infinity;
    for (const sceneName of SCENES) {
      const item = document.querySelector('[data-medida="' + name + '-' + sceneName + '"]');
      if (!results[sceneName]) return false;
      const value = results[sceneName][key];
      worst = Math.min(worst, value);
      item.classList.toggle("pasa", value >= P.AA);
      item.querySelector(".valor").textContent = ratioText(value);
      item.querySelector(".veredicto").textContent = value >= P.AA ? "Se lee" : "No se lee";
    }
    const ok = worst >= P.AA;
    const result = $("resultado-" + name);
    result.classList.toggle("pasa", ok);
    result.textContent = ok
      ? "Se lee en los tres fondos. El peor punto tiene " + ratioText(worst) + "."
      : "No llega a 4,5:1 en algún fondo. El peor punto tiene " + ratioText(worst) + ".";
    return ok;
  }

  function paintResults() {
    const photo = P.checkPhoto(state);
    $("resultado-foto").textContent = PHOTO_TEXT[photo];
    $("resultado-foto").classList.toggle("pasa", photo === "ok");
    const results = measureAll();
    solved = {
      foto: photo === "ok",
      degradado: paintMeter("degradado", "titulo", results),
      cristal: paintMeter("cristal", "panel", results),
    };
    let count = 0;
    for (const name of STEPS) {
      if (solved[name]) count++;
      $("marca-" + name).textContent = solved[name] ? "Resuelto" : "Por resolver";
      $("marca-" + name).parentElement.classList.toggle("resuelto", solved[name]);
    }
    const text = count === 3 ? "3 de 3 pasos resueltos. ¡Postal lista para enviar!" : count + " de 3 pasos resueltos";
    if ($("avance").textContent !== text) $("avance").textContent = text;
    document.body.classList.toggle("lista", count === 3);
  }

  // --- Cambios e historial ---

  function commit() {
    if (JSON.stringify(committed) === JSON.stringify(state)) return;
    history.push(committed);
    committed = { ...state };
    schedule();
  }

  function apply(changes, message) {
    state = { ...state, ...changes };
    commit();
    schedule();
    status.textContent = message;
  }

  function undo() {
    if (!history.length) return;
    state = history.pop();
    committed = { ...state };
    schedule();
    status.textContent = "Último cambio deshecho.";
  }

  for (const control of controls) {
    control.addEventListener("input", () => {
      const key = control.dataset.clave;
      state = { ...state, [key]: control.type === "range" ? Number(control.value) : control.value };
      schedule();
    });
    // Un arrastre del deslizador cuenta como un solo cambio
    control.addEventListener("change", commit);
  }

  $("deshacer").addEventListener("click", undo);
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "z") {
      event.preventDefault();
      undo();
    }
  });

  $("solucion").addEventListener("click", () => apply(P.SOLUTIONS[step], "Solución aplicada en este paso. Puedes deshacerla."));
  $("restablecer").addEventListener("click", () => {
    apply(Object.fromEntries(P.KEYS[step].map((k) => [k, P.START[k]])), "Paso restablecido. Puedes deshacerlo.");
  });

  for (const input of all('input[name="paso"]')) {
    input.addEventListener("change", () => showStep(input.value));
  }

  function showStep(name) {
    step = name;
    for (const other of STEPS) $("paso-" + other).hidden = other !== name;
    status.textContent = "";
  }

  for (const input of all('input[name="fondo"]')) {
    input.addEventListener("change", () => {
      scene = input.value;
      schedule();
    });
  }

  $("comparar").addEventListener("input", (event) => {
    stage.style.setProperty("--corte", event.target.value + "%");
    stage.classList.toggle("comparando", event.target.value > 0);
  });

  for (const button of all("[data-copiar]")) {
    button.addEventListener("click", async () => {
      const code = $("codigo-" + button.dataset.copiar);
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = "CSS copiado.";
      } catch {
        getSelection().selectAllChildren(code);
        status.textContent = "No se ha podido copiar. El código está seleccionado: pulsa Ctrl+C.";
      }
    });
  }

  // --- Arranque ---

  for (const name of SCENES) {
    const img = new Image();
    img.onload = () => {
      images[name] = img;
      schedule();
    };
    img.src = "fondos/" + name + ".svg";
  }
  if (document.fonts) document.fonts.ready.then(schedule);
  new ResizeObserver(schedule).observe(stage);

  // Firefox recuerda los controles al recargar
  document.querySelector('input[name="paso"][value="foto"]').checked = true;
  document.querySelector('input[name="fondo"][value="amanecer"]').checked = true;
  $("comparar").value = 0;
  showStep("foto");
  paint();
})();
