// Datos de contacto. Con cargarlos acá alcanza: los botones se actualizan solos.
const CONTACTO = {
  // WhatsApp: código de país + 9 + área + número, solo dígitos. Formato: 549 11 XXXXXXXX
  whatsapp: "5491124068932",
  mensaje: "Hola Guadalupe, quiero hacerte una consulta sobre nutrición.",
};

// Todos los botones abren el chat. data-mensaje reemplaza el texto general; data-motivo se le suma.
document.querySelectorAll("[data-whatsapp]").forEach((a) => {
  const { mensaje = CONTACTO.mensaje, motivo = "" } = a.dataset;
  a.href = `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(`${mensaje} ${motivo}`.trim())}`;
  a.target = "_blank";
  a.rel = "noopener";
});

// La barra fija del celular se esconde si ya hay otro botón de turno a la vista.
const barra = document.querySelector(".bar");
const visibles = new Set();
const observador = new IntersectionObserver((cambios) => {
  cambios.forEach((c) => (c.isIntersecting ? visibles.add(c.target) : visibles.delete(c.target)));
  barra.classList.toggle("bar--off", visibles.size > 0);
});
document.querySelectorAll(".hero__cta, #turno").forEach((el) => observador.observe(el));
