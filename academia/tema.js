// Interruptor de modo noche
(() => {
  const root = document.documentElement;
  const btn = document.getElementById('theme-toggle');
  const icono = btn.querySelector('.theme-icon');
  const texto = btn.querySelector('.theme-label');

  function pintar() {
    const oscuro = root.getAttribute('data-theme') === 'dark';
    icono.textContent = oscuro ? '☀️' : '🌙';
    texto.textContent = oscuro ? 'Modo día' : 'Modo noche';
    btn.setAttribute('aria-label', oscuro ? 'Cambiar a modo día' : 'Cambiar a modo noche');
  }

  btn.addEventListener('click', () => {
    const nuevo = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nuevo);
    try { localStorage.setItem('academia.tema', nuevo); } catch (e) {}
    pintar();
  });

  pintar();
})();
