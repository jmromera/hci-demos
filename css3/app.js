// CSS3 en seis ejemplos: índice, modo noche, pausa, mandos de cada ejemplo y color del código.
(() => {
  const raiz = document.documentElement;

  // --- Color del código: la página funciona igual sin esto (el texto ya está en el HTML) ---
  function colorear(linea) {
    const fragmento = document.createDocumentFragment();
    const span = (clase, texto) => {
      const s = document.createElement("span");
      s.className = clase;
      s.textContent = texto;
      return s;
    };
    // Cada color lleva delante su muestra, como en las DevTools.
    const valor = (texto) => {
      const v = span("c-valor", "");
      texto.split(/(#[0-9a-f]{3,6}\b|(?:hsl|rgb)\([^()]*\))/).forEach((parte, i) => {
        if (i % 2) {
          const muestra = span("c-color", "");
          muestra.style.background = parte;
          v.append(muestra);
        }
        v.append(parte);
      });
      return v;
    };
    const sangria = linea.match(/^\s*/)[0];
    const texto = linea.slice(sangria.length);
    fragmento.append(sangria);
    const declaracion = texto.match(/^([\w-]+)(:)(.*)$/);
    if (texto.startsWith("@")) {
      const [, arroba, resto] = texto.match(/^(@[\w-]+)(.*)$/);
      fragmento.append(span("c-arroba", arroba), resto);
    } else if (/^[.#*]|\{$/.test(texto)) {
      fragmento.append(span("c-selector", texto));
    } else if (declaracion) {
      fragmento.append(span("c-propiedad", declaracion[1]), declaracion[2], valor(declaracion[3]));
    } else if (texto === "}") {
      fragmento.append(texto);
    } else {
      fragmento.append(valor(texto));
    }
    return fragmento;
  }

  document.querySelectorAll("pre code").forEach((codigo) => {
    const lineas = codigo.textContent.split("\n");
    codigo.textContent = "";
    lineas.forEach((linea, i) => {
      if (i) codigo.append("\n");
      codigo.append(colorear(linea));
    });
  });

  // --- Pausar animaciones ---
  const botonPausa = document.getElementById("pausa");
  const aviso = document.getElementById("aviso");

  const pausaLocal = document.querySelector(".pausa-local");

  function pintarPausa() {
    const enPausa = raiz.classList.contains("en-pausa");
    const texto = enPausa ? "Reanudar animaciones" : "Pausar animaciones";
    botonPausa.querySelector("span").textContent = texto;
    pausaLocal.textContent = texto;
  }

  botonPausa.hidden = false;
  pintarPausa();
  document.getElementById("nota-movimiento").hidden = !raiz.classList.contains("en-pausa");
  const alternarPausa = () => {
    const enPausa = raiz.classList.toggle("en-pausa");
    pintarPausa();
    aviso.textContent = enPausa ? "Animaciones pausadas." : "Animaciones en marcha.";
  };
  botonPausa.addEventListener("click", alternarPausa);
  pausaLocal.addEventListener("click", alternarPausa);

  // --- Modo noche: el tema ya lo puso el script del head; aquí solo se cambia y se recuerda ---
  const botonTema = document.getElementById("tema");

  function pintarTema() {
    const oscuro = raiz.getAttribute("data-theme") === "dark";
    botonTema.querySelector("span").textContent = oscuro ? "Modo día" : "Modo noche";
  }

  botonTema.hidden = false;
  pintarTema();
  botonTema.addEventListener("click", () => {
    const nuevo = raiz.getAttribute("data-theme") === "dark" ? "light" : "dark";
    raiz.setAttribute("data-theme", nuevo);
    try { localStorage.setItem("css3.tema", nuevo); } catch (e) {}
    pintarTema();
    aviso.textContent = nuevo === "dark" ? "Modo noche activado." : "Modo día activado.";
  });

  // --- Índice: marca el ejemplo que se está viendo ---
  const enlaces = [...document.querySelectorAll(".barra a")];
  const secciones = enlaces.map((a) => document.querySelector(a.hash));

  function marcar(seccion) {
    enlaces.forEach((a) => {
      if (a.hash === `#${seccion.id}`) {
        a.setAttribute("aria-current", "true");
        a.scrollIntoView({ block: "nearest", inline: "nearest" });
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window) {
    // La franja de lectura es una línea a un tercio de la ventana: la sección que la cruza es la actual.
    const vista = new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) marcar(e.target);
    }, { rootMargin: "-33% 0px -66% 0px" });
    secciones.forEach((s) => vista.observe(s));
  }

  // --- Mandos: cada barra cambia una variable CSS de su ejemplo ---
  document.querySelectorAll(".mandos").forEach((mandos) => {
    const ejemplo = mandos.closest(".ejemplo");
    const barras = [...mandos.querySelectorAll("input[data-var]")];
    const restablecer = mandos.querySelector(".restablecer");
    const pintar = (b) => {
      const valor = b.value + b.dataset.unidad;
      b.nextElementSibling.textContent = valor;
      if (b.value === b.defaultValue) ejemplo.style.removeProperty(b.dataset.var);
      else ejemplo.style.setProperty(b.dataset.var, valor);
      restablecer.disabled = barras.every((x) => x.value === x.defaultValue);
    };
    barras.forEach((b) => {
      b.value = b.defaultValue; // el navegador puede recordar la barra al recargar, pero no la variable
      b.addEventListener("input", () => pintar(b));
      pintar(b);
    });
    restablecer.addEventListener("click", () => {
      barras.forEach((b) => { b.value = b.defaultValue; pintar(b); });
      barras[0].focus(); // el botón se desactiva: el foco no debe perderse
      aviso.textContent = "Valores restablecidos.";
    });
    mandos.hidden = false;
  });

  // Ejemplo 4: enseña el efecto sin tener que pasar el ratón.
  let fin;
  document.querySelector(".probar").addEventListener("click", () => {
    const piezas = document.querySelectorAll(".tarjeta-hover, .boton-brillo");
    const duracion = Number(document.getElementById("m-duracion").value) * 1000;
    clearTimeout(fin);
    piezas.forEach((p) => p.classList.add("activa"));
    fin = setTimeout(() => piezas.forEach((p) => p.classList.remove("activa")), duracion + 900);
  });

  // Ejemplo 5: vuelve al primer fotograma y pone todo en marcha.
  document.querySelector(".reiniciar").addEventListener("click", () => {
    if (raiz.classList.contains("en-pausa")) alternarPausa();
    document.querySelectorAll("#e5 .escenario span").forEach((p) => p.getAnimations().forEach((a) => { a.currentTime = 0; }));
    aviso.textContent = "Animaciones desde el principio.";
  });

  // --- Ejemplo 6: deslizador y lectura de columnas ---
  const controles = document.querySelector(".controles");
  const deslizador = document.getElementById("ancho");
  const valor = document.getElementById("ancho-valor");
  const caja = document.getElementById("caja");
  const rejilla = document.getElementById("rejilla");
  const lectura = document.getElementById("columnas");

  function columnas() {
    return getComputedStyle(rejilla).gridTemplateColumns.split(" ").length;
  }

  function actualizar() {
    caja.style.setProperty("--ancho", deslizador.value);
    valor.textContent = `${deslizador.value} %`;
    const n = columnas();
    lectura.textContent = `La rejilla tiene ${n} ${n === 1 ? "columna" : "columnas"}.`;
  }

  controles.hidden = false;
  deslizador.addEventListener("input", actualizar);
  document.getElementById("ancho-reset").addEventListener("click", () => {
    deslizador.value = deslizador.max;
    actualizar();
  });
  new ResizeObserver(actualizar).observe(document.querySelector("#e6 .escenario"));
  actualizar();

  // --- Inspector: tamaño y valor calculado de la pieza señalada; solo trabaja con el ejemplo a la vista ---
  const PROPIEDADES = { e1: "background-color", e2: "border-radius", e3: "transform", e4: "transform", e5: "transform", e6: "grid-template-columns" };
  const PRIMERAS = { e1: ".muestra", e2: ".pildora", e3: ".rotar", e4: ".tarjeta-hover", e5: ".pelota", e6: ".rejilla" };
  const visibles = new Set();

  const lectores = secciones.map((seccion) => {
    const salida = seccion.querySelector(".inspeccion");
    const escenario = seccion.querySelector(".escenario");
    const propiedad = PROPIEDADES[seccion.id];
    const partes = ["span", "b", "i"].map((e) => document.createElement(e));
    partes[2].style.fontStyle = "normal";
    salida.append(partes[0], " ", partes[2], " ", partes[1]);
    salida.hidden = false;
    const lector = { seccion, pieza: seccion.querySelector(PRIMERAS[seccion.id]), ultimo: "" };
    escenario.addEventListener("pointerover", (e) => {
      const pieza = e.target.closest("[class]");
      if (!pieza || !escenario.contains(pieza) || pieza.matches(".escenario, .celda, .pista, .controles, .controles *, .lectura")) return;
      lector.pieza.classList.remove("inspeccionado");
      lector.pieza = pieza;
      pieza.classList.add("inspeccionado");
    });
    escenario.addEventListener("pointerleave", () => lector.pieza.classList.remove("inspeccionado"));
    lector.leer = () => {
      const p = lector.pieza;
      const cual = p.matches(".tarjeta-color") ? "background-image" : propiedad;
      const calculado = getComputedStyle(p)[cual];
      const nombre = `${p.localName}.${[...p.classList].filter((c) => !["forma", "ficha", "inspeccionado", "activa"].includes(c))[0]}`;
      const texto = [nombre, `${cual}: ${calculado.replace(/-?\d+\.\d+/g, (n) => String(+Number(n).toFixed(2)))}`, `${p.offsetWidth} × ${p.offsetHeight}`];
      if (texto.join() === lector.ultimo) return;
      lector.ultimo = texto.join();
      partes.forEach((e, i) => { e.textContent = texto[i]; });
    };
    lector.leer();
    return lector;
  });

  let bucle = 0;
  function leerVisibles() {
    lectores.forEach((l) => { if (visibles.has(l.seccion)) l.leer(); });
    bucle = visibles.size ? requestAnimationFrame(leerVisibles) : 0;
  }
  if ("IntersectionObserver" in window) {
    const aLaVista = new IntersectionObserver((entradas) => {
      for (const e of entradas) visibles[e.isIntersecting ? "add" : "delete"](e.target);
      if (visibles.size && !bucle) bucle = requestAnimationFrame(leerVisibles);
    });
    secciones.forEach((s) => aLaVista.observe(s));
  }

  const titulo = document.querySelector("h1");
  document.querySelector(".medida").hidden = false;
  new ResizeObserver(() => {
    document.getElementById("medida").textContent = `${titulo.offsetWidth} × ${titulo.offsetHeight}`;
  }).observe(titulo);
})();
