// Menú móvil
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav-principal');
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open));
  toggle.querySelector('.sr-only').textContent = open ? 'Abrir menú' : 'Cerrar menú';
  nav.classList.toggle('open', !open);
});

// Sincronizar tarjetas y select
const select = document.getElementById('taller');
const radios = document.querySelectorAll('input[name="taller-card"]');
radios.forEach(r => r.addEventListener('change', () => {
  select.value = r.value;
  validar(select);
}));
select.addEventListener('change', () => {
  radios.forEach(r => { r.checked = r.value === select.value; });
});

// Validación
const form = document.getElementById('form-reserva');
const confirmacion = document.getElementById('confirmacion');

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
  const error = document.getElementById(`${campo.id}-error`);
  error.textContent = msg;
  campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
}

form.querySelectorAll('input, select').forEach(c => {
  c.addEventListener('blur', () => validar(c));
  c.addEventListener('input', () => { if (c.getAttribute('aria-invalid') === 'true') validar(c); });
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const campos = [...form.querySelectorAll('input, select')];
  const invalidos = campos.filter(c => !validar(c));
  if (invalidos.length) {
    invalidos[0].focus();
    return;
  }
  const nombre = form.nombre.value.trim();
  const taller = select.options[select.selectedIndex].text;
  confirmacion.innerHTML = '';
  const h = document.createElement('h3');
  h.textContent = '✓ ¡Reserva confirmada!';
  const p = document.createElement('p');
  p.textContent = `Gracias, ${nombre}. Tienes plaza en ${taller}. Te hemos enviado los detalles a ${form.email.value.trim()}.`;
  confirmacion.append(h, p);
  confirmacion.hidden = false;
  confirmacion.focus();
  form.reset();
  radios.forEach(r => { r.checked = false; });
  campos.forEach(c => c.removeAttribute('aria-invalid'));
});
