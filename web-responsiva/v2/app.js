// Página de Plan Cerca v2: tema, filtros, guardados, formulario, menú y etiquetas.
(() => {
  const P = window.Plan;
  const raiz = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  const guardar = (clave, valor) => { try { localStorage.setItem(clave, valor); } catch (e) {} };
  const leer = (clave) => { try { return localStorage.getItem(clave); } catch (e) { return null; } };

  // ---- Modo noche (parte del tema del sistema) ----
  const botonTema = $("#tema");
  const sistemaOscuro = matchMedia("(prefers-color-scheme: dark)");
  const esOscuro = () => (raiz.dataset.tema ? raiz.dataset.tema === "oscuro" : sistemaOscuro.matches);
  function pintarTema() {
    const oscuro = esOscuro();
    botonTema.setAttribute("aria-pressed", String(oscuro));
    botonTema.querySelector(".tema__texto").textContent = oscuro ? "Modo día" : "Modo noche";
  }
  botonTema.addEventListener("click", () => {
    raiz.dataset.tema = esOscuro() ? "claro" : "oscuro";
    guardar(P.CLAVE_TEMA, raiz.dataset.tema);
    pintarTema();
  });
  sistemaOscuro.addEventListener("change", pintarTema);
  pintarTema();

  // ---- Guardados y filtros ----
  const tarjetas = $$(".tarjeta");
  const eventos = tarjetas.map((t) => ({ id: t.dataset.id, tipo: t.dataset.tipo, el: t }));
  const guardados = P.leerGuardados(leer(P.CLAVE_GUARDADOS));
  let filtro = "todos";

  function aplicar() {
    let n = 0;
    for (const e of eventos) {
      const visible = P.seVe(e, filtro, guardados);
      e.el.hidden = !visible;
      if (visible) n++;
      const b = e.el.querySelector(".guardar");
      const si = guardados.has(e.id);
      b.setAttribute("aria-pressed", String(si));
      b.querySelector(".guardar__texto").textContent = si ? "Guardado" : "Guardar";
    }
    $("#contador").textContent = P.textoContador(n);
    $("#vacio").hidden = n > 0;
    $("#vacio-texto").textContent = P.textoVacio(filtro);
    $("#n-guardados").textContent = guardados.size;
    $("#ver-guardados").setAttribute("aria-pressed", String(filtro === "guardados"));
    for (const b of $$(".filtro")) b.setAttribute("aria-pressed", String(b.dataset.filtro === filtro));
  }

  function filtrar(nuevo) { filtro = nuevo; aplicar(); }

  for (const b of $$(".filtro")) b.addEventListener("click", () => filtrar(b.dataset.filtro));
  $("#quitar-filtros").addEventListener("click", () => { filtrar("todos"); $(".filtro").focus(); });
  $("#ver-guardados").addEventListener("click", () => {
    filtrar(filtro === "guardados" ? "todos" : "guardados");
    $("#eventos").scrollIntoView();
  });

  for (const e of eventos) {
    e.el.querySelector(".guardar").addEventListener("click", () => {
      const titulo = e.el.querySelector("h3").textContent;
      if (guardados.has(e.id)) guardados.delete(e.id); else guardados.add(e.id);
      guardar(P.CLAVE_GUARDADOS, JSON.stringify([...guardados]));
      $("#anuncio").textContent = guardados.has(e.id)
        ? `${titulo} guardado. Tienes ${guardados.size}.`
        : `${titulo} quitado de guardados. Tienes ${guardados.size}.`;
      aplicar();
    });
  }
  aplicar();

  // ---- Avísame ----
  const form = $("#form-avisame");
  const correo = $("#correo");
  const mensaje = $("#correo-mensaje");
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const error = P.validarCorreo(correo.value);
    if (error) {
      mensaje.textContent = error;
      mensaje.className = "form__mensaje form__mensaje--error";
      correo.setAttribute("aria-invalid", "true");
      correo.setAttribute("aria-describedby", "correo-mensaje correo-ayuda");
      correo.focus();
      return;
    }
    mensaje.textContent = `Listo, te avisaremos en ${correo.value.trim()}.`;
    mensaje.className = "form__mensaje form__mensaje--ok";
    correo.removeAttribute("aria-invalid");
    correo.setAttribute("aria-describedby", "correo-ayuda");
    correo.value = "";
  });
  correo.addEventListener("input", () => {
    if (correo.getAttribute("aria-invalid") && !P.validarCorreo(correo.value)) {
      correo.removeAttribute("aria-invalid");
      mensaje.textContent = "";
    }
  });

  // ---- Menú: marca la sección que se ve ----
  const enlaces = $$(".menu a");
  const secciones = enlaces.map((a) => document.querySelector(a.getAttribute("href")));
  function marcarSeccion() {
    const linea = innerHeight * 0.35;
    let actual = null;
    for (const s of secciones) if (s.getBoundingClientRect().top <= linea) actual = s;
    for (const a of enlaces) {
      if (actual && a.getAttribute("href") === "#" + actual.id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  }
  let pendiente = false;
  addEventListener("scroll", () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; marcarSeccion(); });
  }, { passive: true });
  marcarSeccion();

  // ---- Etiquetas: qué archivo ha elegido el navegador ----
  function medirImagenes() {
    for (const b of $$("[data-imagen]")) {
      const img = b.closest(".demo").querySelector("img");
      if (!img.currentSrc) continue;
      const archivo = img.currentSrc.split("/").pop();
      b.textContent = `${archivo} a ${Math.round(img.getBoundingClientRect().width)} px`;
    }
  }
  for (const img of $$("img")) img.addEventListener("load", medirImagenes);
  addEventListener("resize", medirImagenes);
  medirImagenes();

  // ---- Mostrar u ocultar etiquetas ----
  const botonEtq = $("#etiquetas");
  botonEtq.addEventListener("click", () => {
    const activas = document.body.classList.toggle("con-etiquetas");
    botonEtq.setAttribute("aria-pressed", String(activas));
    botonEtq.textContent = activas ? "Ocultar etiquetas" : "Mostrar etiquetas";
  });
})();
