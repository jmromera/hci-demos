// Lógica de la postal (specs/postal.md): sin DOM, para poder probarla con node --test.
// En el navegador queda en window.Postal; en Node se exporta con module.exports.
(function (root) {
  "use strict";

  const IMAGE = { w: 900, h: 600 };
  // Dónde está el faro dentro de la ilustración
  const LIGHTHOUSE = { left: 82, top: 140, right: 158, bottom: 444 };
  const RATIOS = ["4 / 5", "1 / 1", "16 / 9"];
  const AA = 4.5;

  const TITLE_COLOR = [255, 255, 255];
  const PANEL_TEXT = [20, 22, 58];
  const PANEL_TINT = [255, 255, 255];
  const PAPER = [223, 230, 238]; // se ve en las franjas de object-fit: contain
  const END_ALPHA = 0.15; // opacidad del segundo color, respecto a la intensidad

  // La postal mal hecha
  const START = {
    proporcion: "4 / 5", ajuste: "fill", enfoqueX: 50, enfoqueY: 50,
    angulo: 180, colorA: "#0b1230", colorB: "#5b3fd6", intensidad: 0, alcance: 60,
    desenfoque: 0, opacidad: 10, saturacion: 100,
  };

  // `foto` no cambia la proporción: es una elección, no un error
  const SOLUTIONS = {
    foto: { ajuste: "cover", enfoqueX: 10, enfoqueY: 50 },
    degradado: { angulo: 180, colorA: "#0b1230", colorB: "#5b3fd6", intensidad: 90, alcance: 80 },
    cristal: { desenfoque: 14, opacidad: 70, saturacion: 110 },
  };

  const KEYS = {
    foto: ["proporcion", "ajuste", "enfoqueX", "enfoqueY"],
    degradado: ["angulo", "colorA", "colorB", "intensidad", "alcance"],
    cristal: ["desenfoque", "opacidad", "saturacion"],
  };

  // --- Color ---

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  function luminance(color) {
    const [r, g, b] = color.map((v) => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(a, b) {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }

  const blend = (under, over, alpha) => under.map((v, i) => v + (over[i] - v) * alpha);

  // Igual que el filtro CSS saturate()
  function saturate([r, g, b], percent) {
    const s = percent / 100;
    const grey = 0.213 * r + 0.715 * g + 0.072 * b;
    return [r, g, b].map((v) => clamp(grey + (v - grey) * s, 0, 255));
  }

  // Color y opacidad de linear-gradient() en un punto, con alfa premultiplicado como en CSS
  function gradientAt(x, y, w, h, g) {
    const rad = (g.angulo * Math.PI) / 180;
    const dx = Math.sin(rad);
    const dy = -Math.cos(rad);
    const length = Math.abs(w * dx) + Math.abs(h * dy);
    const along = ((x - w / 2) * dx + (y - h / 2) * dy) / length + 0.5;
    const t = clamp(along / (g.alcance / 100), 0, 1);
    const a0 = g.intensidad / 100;
    const a1 = a0 * END_ALPHA;
    const alpha = a0 + (a1 - a0) * t;
    const A = hexToRgb(g.colorA);
    if (alpha === 0) return { color: A, alpha: 0 };
    const B = hexToRgb(g.colorB);
    return { color: A.map((v, i) => (v * a0 * (1 - t) + B[i] * a1 * t) / alpha), alpha };
  }

  // --- Imagen ---

  function ratioValue(proporcion) {
    const [w, h] = proporcion.split("/").map(Number);
    return w / h;
  }

  // Dónde se pinta la imagen dentro de un marco, según object-fit y object-position
  function drawRect(w, h, s) {
    if (s.ajuste === "fill") return { x: 0, y: 0, w, h };
    const pick = s.ajuste === "cover" ? Math.max : Math.min;
    const scale = pick(w / IMAGE.w, h / IMAGE.h);
    const dw = IMAGE.w * scale;
    const dh = IMAGE.h * scale;
    return { x: ((w - dw) * s.enfoqueX) / 100, y: ((h - dh) * s.enfoqueY) / 100, w: dw, h: dh };
  }

  function checkPhoto(s) {
    if (s.ajuste === "fill") return "deformada";
    const h = 1000;
    const w = h * ratioValue(s.proporcion);
    const r = drawRect(w, h, s);
    const scale = r.w / IMAGE.w;
    const inside =
      r.x + LIGHTHOUSE.left * scale >= 0 && r.x + LIGHTHOUSE.right * scale <= w &&
      r.y + LIGHTHOUSE.top * scale >= 0 && r.y + LIGHTHOUSE.bottom * scale <= h;
    return inside ? "ok" : "cortada";
  }

  // --- Cristal ---

  // Desenfoque gaussiano separable. `pixels` es una lista de [r, g, b] por filas.
  function blurRegion(pixels, w, h, sigma) {
    if (sigma <= 0) return pixels;
    const radius = Math.ceil(sigma * 3);
    const kernel = [];
    for (let i = -radius; i <= radius; i++) kernel.push(Math.exp(-(i * i) / (2 * sigma * sigma)));
    const sum = kernel.reduce((a, b) => a + b, 0);

    // Arrays tipados: este bucle se ejecuta con cada movimiento de un control
    const pass = (src, dx, dy) => {
      const out = new Float32Array(src.length);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const to = (y * w + x) * 3;
          for (let i = -radius; i <= radius; i++) {
            const from = (clamp(y + i * dy, 0, h - 1) * w + clamp(x + i * dx, 0, w - 1)) * 3;
            const k = kernel[i + radius] / sum;
            out[to] += src[from] * k;
            out[to + 1] += src[from + 1] * k;
            out[to + 2] += src[from + 2] * k;
          }
        }
      }
      return out;
    };
    const flat = new Float32Array(pixels.length * 3);
    pixels.forEach((p, index) => flat.set(p, index * 3));
    const blurred = pass(pass(flat, 1, 0), 0, 1);
    return pixels.map((_, index) => [...blurred.subarray(index * 3, index * 3 + 3)]);
  }

  // --- Contraste de la postal ---

  // `photo`: píxeles de la imagen ya colocada en el marco (w × h).
  // `boxes`: rectángulos del título, del panel y de su texto, en esos mismos píxeles.
  // `scale`: píxeles de `photo` por píxel de CSS. Devuelve el peor contraste de cada texto.
  function measure(photo, w, h, boxes, scale, s) {
    const withGradient = (x, y) => {
      const g = gradientAt(x + 0.5, y + 0.5, w, h, s);
      return blend(photo[y * w + x], g.color, g.alpha);
    };

    const crop = (box) => {
      const x0 = clamp(Math.floor(box.x), 0, w - 1);
      const y0 = clamp(Math.floor(box.y), 0, h - 1);
      const x1 = clamp(Math.ceil(box.x + box.w), x0 + 1, w);
      const y1 = clamp(Math.ceil(box.y + box.h), y0 + 1, h);
      const out = [];
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) out.push(withGradient(x, y));
      return { pixels: out, x0, y0, w: x1 - x0, h: y1 - y0 };
    };
    const worst = (pixels, color) => pixels.reduce((min, p) => Math.min(min, contrast(p, color)), 21);

    const panel = crop(boxes.panel);
    const glass = blurRegion(panel.pixels, panel.w, panel.h, s.desenfoque * scale)
      .map((p) => blend(saturate(p, s.saturacion), PANEL_TINT, s.opacidad / 100))
      .filter((_, index) => {
        const x = panel.x0 + (index % panel.w);
        const y = panel.y0 + Math.floor(index / panel.w);
        const t = boxes.panelText;
        return x >= t.x - 1 && x <= t.x + t.w && y >= t.y - 1 && y <= t.y + t.h;
      });

    return { titulo: worst(crop(boxes.title).pixels, TITLE_COLOR), panel: worst(glass, PANEL_TEXT) };
  }

  // --- Código ---

  function gradientCss(s) {
    const a = hexToRgb(s.colorA).join(" ");
    const b = hexToRgb(s.colorB).join(" ");
    const end = +(s.intensidad * END_ALPHA).toFixed(1);
    return "linear-gradient(" + s.angulo + "deg, rgb(" + a + " / " + s.intensidad + "%), rgb(" + b + " / " + end + "%) " + s.alcance + "%)";
  }

  const glassCss = (s) => "blur(" + s.desenfoque + "px) saturate(" + s.saturacion + "%)";

  function cssFor(step, s) {
    if (step === "foto") {
      return ".postal {\n  aspect-ratio: " + s.proporcion + ";\n}\n\n.postal img {\n  width: 100%;\n  height: 100%;\n" +
        "  object-fit: " + s.ajuste + ";\n  object-position: " + s.enfoqueX + "% " + s.enfoqueY + "%;\n}";
    }
    if (step === "degradado") {
      return ".postal::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background: " + gradientCss(s) + ";\n}";
    }
    return ".panel {\n  background: rgb(255 255 255 / " + s.opacidad + "%);\n  -webkit-backdrop-filter: " + glassCss(s) +
      ";\n  backdrop-filter: " + glassCss(s) + ";\n}";
  }

  const api = {
    AA, IMAGE, PAPER, RATIOS, START, SOLUTIONS, KEYS,
    contrast, blend, saturate, gradientAt, ratioValue, drawRect, checkPhoto, blurRegion, measure,
    gradientCss, glassCss, cssFor,
  };

  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Postal = api;
})(this);
