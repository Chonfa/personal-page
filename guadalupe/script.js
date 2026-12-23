// Dato de contacto para los turnos: completar uno solo.
const CONTACTO = {
  // Código de país + 9 + área + número, solo dígitos. Formato: 549 11 XXXXXXXX
  whatsapp: "",
  mensaje: "Hola Guadalupe, quiero pedir un turno para una consulta de nutrición.",
  // Alternativa: link de agenda (Calendly, Google Calendar, etc.)
  agenda: "",
};

const destino = (motivo = "") =>
  CONTACTO.whatsapp
    ? `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(`${CONTACTO.mensaje} ${motivo}`.trim())}`
    : CONTACTO.agenda;

// Sin dato cargado, los botones bajan a la sección «Pedí tu turno».
if (destino()) {
  document.querySelectorAll("[data-turno]").forEach((a) => {
    a.href = destino(a.dataset.motivo);
    a.target = "_blank";
    a.rel = "noopener";
  });
  const boton = document.querySelector("[data-contacto]");
  boton.hidden = false;
  if (CONTACTO.whatsapp) boton.textContent = "Escribirme por WhatsApp";
  document.querySelector("[data-sin-contacto]").remove();
}

// La barra fija del celular se esconde si ya hay otro botón de turno a la vista.
const barra = document.querySelector(".bar");
const visibles = new Set();
const observador = new IntersectionObserver((cambios) => {
  cambios.forEach((c) => (c.isIntersecting ? visibles.add(c.target) : visibles.delete(c.target)));
  barra.classList.toggle("bar--off", visibles.size > 0);
});
document.querySelectorAll(".hero__cta, #turno").forEach((el) => observador.observe(el));
