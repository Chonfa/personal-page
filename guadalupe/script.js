// Datos de contacto. Con cargarlos acá alcanza: los botones se actualizan solos.
const CONTACTO = {
  // WhatsApp: código de país + 9 + área + número, solo dígitos. Formato: 549 11 XXXXXXXX
  whatsapp: "5491124068932",
  mensaje: "Hola Guadalupe, quiero hacerte una consulta sobre nutrición.",
  // Link de la agenda online (Calendly, Google Calendar, etc.)
  agenda: "",
};

const linkWhatsapp = (motivo = "") =>
  `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(`${CONTACTO.mensaje} ${motivo}`.trim())}`;

const enlazar = (a, url) => {
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
};

// «Pedir turno» va a la agenda. Sin agenda, baja a la sección de turnos.
if (CONTACTO.agenda) {
  document.querySelectorAll("[data-turno]").forEach((a) => enlazar(a, CONTACTO.agenda));
  document.querySelector("[data-agenda]").hidden = false;
  document.querySelector("[data-sin-agenda]").remove();
}

// WhatsApp: sin número cargado, los botones avisan en la sección de turnos.
const aviso = document.querySelector("#aviso-whatsapp");
document.querySelectorAll("[data-whatsapp]").forEach((a) => {
  if (CONTACTO.whatsapp) enlazar(a, linkWhatsapp(a.dataset.motivo));
  else a.addEventListener("click", () => {
    aviso.textContent = "El WhatsApp todavía no está habilitado. Mientras tanto, escribime por Instagram.";
  });
});

// La barra fija del celular se esconde si ya hay otro botón de turno a la vista.
const barra = document.querySelector(".bar");
const visibles = new Set();
const observador = new IntersectionObserver((cambios) => {
  cambios.forEach((c) => (c.isIntersecting ? visibles.add(c.target) : visibles.delete(c.target)));
  barra.classList.toggle("bar--off", visibles.size > 0);
});
document.querySelectorAll(".hero__cta, #turno").forEach((el) => observador.observe(el));
