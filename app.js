// Menú móvil
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav-principal');
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open));
  toggle.querySelector('.sr-only').textContent = open ? 'Abrir menú' : 'Cerrar menú';
  nav.classList.toggle('open', !open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  if (toggle.getAttribute('aria-expanded') === 'true') toggle.click();
}));

// Indicador de progreso (Nielsen #1: visibilidad del estado del sistema)
const pasos = document.querySelectorAll('.progress li');
function setPaso(n) {
  pasos.forEach(p => {
    const s = Number(p.dataset.step);
    p.classList.toggle('done', s < n);
    if (s === n) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current');
  });
}

// Sincronizar tarjetas y select (Nielsen #6: reconocer antes que recordar)
const select = document.getElementById('taller');
const radios = document.querySelectorAll('input[name="taller-card"]');
radios.forEach(r => r.addEventListener('change', () => {
  select.value = r.value;
  validar(select);
  setPaso(2);
  actualizarResumen();
}));
select.addEventListener('change', () => {
  radios.forEach(r => { r.checked = r.value === select.value; });
  setPaso(select.value ? 2 : 1);
  actualizarResumen();
});

// Resumen del taller elegido dentro del formulario
const resumenTaller = document.getElementById('resumen-taller');
function actualizarResumen() {
  if (!select.value) { resumenTaller.hidden = true; return; }
  const [nombre, fecha] = select.options[select.selectedIndex].text.split(' · ');
  document.getElementById('resumen-nombre').textContent = nombre;
  document.getElementById('resumen-fecha').textContent = `${fecha} · 10:00–14:00`;
  resumenTaller.hidden = false;
}

// Validación (Nielsen #5 prevención y #9 recuperación de errores)
const form = document.getElementById('form-reserva');
const resumen = document.getElementById('resumen-errores');
const confirmacion = document.getElementById('confirmacion');
const btnEnviar = document.getElementById('btn-enviar');

const mensajes = {
  nombre: c => c.validity.valueMissing ? 'Escribe tu nombre.'
    : c.validity.tooShort ? 'El nombre debe tener al menos 2 caracteres.' : '',
  email: c => c.validity.valueMissing ? 'Escribe tu correo electrónico.'
    : c.validity.typeMismatch ? 'Revisa el formato del correo, por ejemplo: nombre@ejemplo.es' : '',
  taller: c => c.validity.valueMissing ? 'Selecciona un taller.' : '',
  privacidad: c => c.validity.valueMissing ? 'Debes aceptar la política de privacidad.' : ''
};

function validar(campo) {
  const msg = mensajes[campo.name](campo);
  document.getElementById(`${campo.id}-error`).textContent = msg;
  campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
}

const campos = [...form.querySelectorAll('input, select')];
campos.forEach(c => {
  c.addEventListener('blur', () => validar(c));
  c.addEventListener('input', () => { if (c.getAttribute('aria-invalid') === 'true') validar(c); });
});

function mostrarResumen(invalidos) {
  resumen.innerHTML = '';
  const h = document.createElement('p');
  h.innerHTML = `<strong>Hay ${invalidos.length} ${invalidos.length === 1 ? 'campo' : 'campos'} por revisar:</strong>`;
  const ul = document.createElement('ul');
  invalidos.forEach(c => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${c.id}`;
    a.textContent = mensajes[c.name](c);
    a.addEventListener('click', e => { e.preventDefault(); c.focus(); });
    li.append(a);
    ul.append(li);
  });
  resumen.append(h, ul);
  resumen.hidden = false;
  resumen.focus();
}

let ultimaReserva = null;

form.addEventListener('submit', e => {
  e.preventDefault();
  const invalidos = campos.filter(c => !validar(c));
  if (invalidos.length) { mostrarResumen(invalidos); return; }
  resumen.hidden = true;

  // Estado de carga: el sistema informa de lo que está haciendo
  btnEnviar.disabled = true;
  btnEnviar.textContent = 'Enviando…';
  btnEnviar.setAttribute('aria-busy', 'true');

  setTimeout(() => {
    ultimaReserva = {
      nombre: form.nombre.value.trim(),
      email: form.email.value.trim(),
      taller: select.value
    };
    const textoTaller = select.options[select.selectedIndex].text;
    document.getElementById('confirmacion-texto').textContent =
      `Gracias, ${ultimaReserva.nombre}. Tienes plaza en ${textoTaller}. En una web real recibirías los detalles en ${ultimaReserva.email}.`;
    form.hidden = true;
    confirmacion.hidden = false;
    confirmacion.focus();
    setPaso(3);
    pasos.forEach(p => p.classList.add('done'));
    btnEnviar.disabled = false;
    btnEnviar.textContent = 'Confirmar reserva';
    btnEnviar.removeAttribute('aria-busy');
  }, 900);
});

function volverAlFormulario() {
  confirmacion.hidden = true;
  form.hidden = false;
  pasos.forEach(p => p.classList.remove('done'));
}

// Nielsen #3: control y libertad (deshacer)
document.getElementById('btn-deshacer').addEventListener('click', () => {
  volverAlFormulario();
  form.nombre.value = ultimaReserva.nombre;
  form.email.value = ultimaReserva.email;
  select.value = ultimaReserva.taller;
  radios.forEach(r => { r.checked = r.value === select.value; });
  actualizarResumen();
  setPaso(2);
  form.nombre.focus();
});

document.getElementById('btn-otra').addEventListener('click', () => {
  volverAlFormulario();
  form.reset();
  radios.forEach(r => { r.checked = false; });
  campos.forEach(c => c.removeAttribute('aria-invalid'));
  actualizarResumen();
  setPaso(1);
  document.getElementById('talleres-title').scrollIntoView({ behavior: 'smooth' });
  radios[0].focus();
});
