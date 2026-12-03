// Lógica de Plan Cerca v2, sin DOM, para poder probarla con node --test.
(function (root) {
  const CLAVE_TEMA = "web-responsiva.tema";
  const CLAVE_GUARDADOS = "web-responsiva.guardados";

  // ¿Se ve un evento con este filtro? `guardados` es un Set de ids.
  function seVe(evento, filtro, guardados) {
    if (filtro === "todos") return true;
    if (filtro === "guardados") return guardados.has(evento.id);
    return evento.tipo === filtro;
  }

  function textoContador(n) {
    return n === 1 ? "1 evento" : `${n} eventos`;
  }

  function textoVacio(filtro) {
    if (filtro === "guardados") return "Aún no has guardado ningún evento. Pulsa el corazón de una tarjeta para guardarla.";
    return "No hay eventos de este tipo esta semana.";
  }

  // Devuelve null si el correo vale, o un mensaje que dice qué falta.
  function validarCorreo(valor) {
    const v = valor.trim();
    if (!v) return "Escribe tu correo para que podamos avisarte.";
    if (!v.includes("@")) return "Falta la @. Por ejemplo: nombre@ejemplo.com";
    const [usuario, dominio] = v.split("@");
    if (!usuario) return "Falta lo que va antes de la @. Por ejemplo: nombre@ejemplo.com";
    if (!dominio) return "Falta lo que va después de la @. Por ejemplo: nombre@ejemplo.com";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(v)) return "Revisa el correo: debería ser como nombre@ejemplo.com";
    return null;
  }

  function leerGuardados(texto) {
    try {
      const lista = JSON.parse(texto || "[]");
      return new Set(Array.isArray(lista) ? lista.filter((x) => typeof x === "string") : []);
    } catch (e) {
      return new Set();
    }
  }

  const api = { CLAVE_TEMA, CLAVE_GUARDADOS, seVe, textoContador, textoVacio, validarCorreo, leerGuardados };

  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Plan = api;
})(this);
