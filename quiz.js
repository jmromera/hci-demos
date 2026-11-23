// Juego: ¿Cuánto sabes de HTML?
(() => {
  const preguntas = [
    { q: '¿Qué etiqueta marca el título principal visible de una página?',
      o: ['<title>', '<h1>', '<header>', '<head>'], ok: 1,
      e: '<h1> es el encabezado principal del contenido. <title> solo aparece en la pestaña del navegador.' },
    { q: '¿Qué atributo necesita una <img> para ser accesible?',
      o: ['title', 'src', 'alt', 'aria-hidden'], ok: 2,
      e: 'alt describe la imagen a quien usa un lector de pantalla o cuando la imagen no carga.' },
    { q: '¿Qué elemento semántico usarías para el menú principal?',
      o: ['<menu>', '<div class="menu">', '<nav>', '<aside>'], ok: 2,
      e: '<nav> indica un bloque de navegación y los lectores de pantalla lo anuncian como tal.' },
    { q: '¿Cómo se asocia un <label> con su campo?',
      o: ['Con for igual al id del campo', 'Poniéndolo justo encima', 'Con name igual al del campo', 'Con aria-label en el label'], ok: 0,
      e: 'label for="email" + input id="email". Además, al pulsar la etiqueta se activa el campo.' },
    { q: '¿Qué tipo de input valida el formato de un correo y muestra el teclado adecuado en móvil?',
      o: ['type="text"', 'type="mail"', 'type="email"', 'type="url"'], ok: 2,
      e: 'type="email" valida el formato y en móvil muestra el teclado con @.' },
    { q: '¿Qué elemento es mejor para un contenido independiente, como una noticia?',
      o: ['<section>', '<article>', '<div>', '<span>'], ok: 1,
      e: '<article> es contenido autónomo que tendría sentido por sí solo.' },
    { q: '¿Qué etiqueta es imprescindible para que una web sea responsive en el móvil?',
      o: ['<meta name="viewport">', '<meta charset="utf-8">', '<link rel="icon">', '<meta name="description">'], ok: 0,
      e: 'Sin viewport, el móvil muestra la página como si fuera de escritorio, pero reducida.' },
    { q: '¿Cómo agrupas varios radio buttons con un título común?',
      o: ['<ul> y <li>', '<fieldset> y <legend>', '<group> y <caption>', '<div> y <h3>'], ok: 1,
      e: '<fieldset> agrupa los controles y <legend> les da un nombre accesible.' }
  ];

  const $ = id => document.getElementById(id);
  const intro = $('quiz-intro'), juego = $('quiz-juego'), fin = $('quiz-fin');
  const enunciado = $('quiz-pregunta'), opciones = $('quiz-opciones'), feedback = $('quiz-feedback');
  const btnSig = $('quiz-siguiente'), barra = $('quiz-barra'), contador = $('quiz-contador'), puntos = $('quiz-puntos');
  let i = 0, aciertos = 0, racha = 0;

  function pintar() {
    const p = preguntas[i];
    contador.textContent = `Pregunta ${i + 1} de ${preguntas.length}`;
    barra.style.width = `${(i / preguntas.length) * 100}%`;
    barra.parentElement.setAttribute('aria-valuenow', String(i));
    enunciado.textContent = p.q;
    opciones.innerHTML = '';
    p.o.forEach((txt, n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quiz-op';
      b.textContent = txt;
      b.addEventListener('click', () => responder(n, b));
      opciones.append(b);
    });
    feedback.hidden = true;
    feedback.className = 'quiz-feedback';
    btnSig.hidden = true;
    enunciado.focus();
  }

  function responder(n, boton) {
    const p = preguntas[i];
    const botones = [...opciones.children];
    botones.forEach(b => { b.disabled = true; });
    botones[p.ok].classList.add('correcta');
    const acierto = n === p.ok;
    if (acierto) { aciertos++; racha++; } else { racha = 0; boton.classList.add('incorrecta'); }
    puntos.textContent = `${aciertos} ${aciertos === 1 ? 'acierto' : 'aciertos'}${racha >= 3 ? ` · ¡racha de ${racha}! 🔥` : ''}`;
    feedback.hidden = false;
    feedback.classList.add(acierto ? 'ok' : 'ko');
    feedback.innerHTML = '';
    const t = document.createElement('strong');
    t.textContent = acierto ? '¡Correcto! ' : 'Casi. ';
    feedback.append(t, document.createTextNode(p.e));
    btnSig.textContent = i === preguntas.length - 1 ? 'Ver mi resultado' : 'Siguiente pregunta →';
    btnSig.hidden = false;
    btnSig.focus();
  }

  function resultado() {
    juego.hidden = true;
    fin.hidden = false;
    barra.style.width = '100%';
    const pct = aciertos / preguntas.length;
    let nivel, texto, taller;
    if (pct < 0.5) {
      nivel = 'Nivel explorador 🌱';
      texto = 'Tienes curiosidad y ganas: el taller de HTML5 desde cero es perfecto para coger una base sólida.';
      taller = 'html5';
    } else if (pct < 0.85) {
      nivel = 'Nivel constructor 🛠️';
      texto = 'Dominas lo básico. Con Diseño UX darás el salto a interfaces útiles y accesibles.';
      taller = 'ux';
    } else {
      nivel = 'Nivel experto 🚀';
      texto = '¡Lo bordas! Estás listo para llevar tus proyectos más lejos con IA aplicada.';
      taller = 'ia';
    }
    $('quiz-nota').textContent = `${aciertos}/${preguntas.length}`;
    $('quiz-nivel').textContent = nivel;
    $('quiz-texto').textContent = texto;
    const btn = $('quiz-reservar');
    btn.dataset.taller = taller;
    btn.textContent = `Reservar ${{ html5: 'HTML5', ux: 'Diseño UX', ia: 'IA aplicada' }[taller]} →`;
    $('quiz-fin-titulo').focus();
  }

  $('quiz-empezar').addEventListener('click', () => {
    i = 0; aciertos = 0; racha = 0;
    puntos.textContent = '0 aciertos';
    intro.hidden = true; fin.hidden = true; juego.hidden = false;
    pintar();
  });
  btnSig.addEventListener('click', () => {
    i++;
    if (i < preguntas.length) pintar(); else resultado();
  });
  $('quiz-repetir').addEventListener('click', () => $('quiz-empezar').click());
  $('quiz-reservar').addEventListener('click', e => {
    const radio = document.querySelector(`input[name="taller-card"][value="${e.currentTarget.dataset.taller}"]`);
    radio.checked = true;
    radio.dispatchEvent(new Event('change'));
    document.getElementById('reserva').scrollIntoView({ behavior: 'smooth' });
    document.getElementById('nombre').focus({ preventScroll: true });
  });
})();
