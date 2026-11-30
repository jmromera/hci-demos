// Cuenta atrás de la oferta Black Friday
(() => {
  const fin = new Date('2026-11-30T23:59:59');
  const caja = document.getElementById('bf-cuenta');
  const banner = document.getElementById('bf-banner');
  if (!caja || !banner) return;
  const dos = n => String(n).padStart(2, '0');
  function tick() {
    const ms = fin - new Date();
    if (ms <= 0) {
      caja.textContent = 'Oferta finalizada';
      banner.classList.add('bf-fin');
      return false;
    }
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24,
      m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    caja.textContent = `${d}d ${dos(h)}h ${dos(m)}m ${dos(s)}s`;
    return true;
  }
  if (tick()) {
    const id = setInterval(() => { if (!tick()) clearInterval(id); }, 1000);
  }
})();
