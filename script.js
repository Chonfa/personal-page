// Menú en pantallas chicas. Sin JavaScript, los enlaces quedan siempre visibles.
document.documentElement.classList.add("js");
const boton = document.querySelector(".nav__toggle");
const menu = document.getElementById("menu");
const abrir = (si) => {
  menu.classList.toggle("open", si);
  boton.setAttribute("aria-expanded", si);
};
boton.addEventListener("click", () => abrir(!menu.classList.contains("open")));
menu.addEventListener("click", (e) => e.target.closest("a") && abrir(false));
