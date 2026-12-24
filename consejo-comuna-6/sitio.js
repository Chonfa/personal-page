// Lee los archivos de la carpeta datos/ y completa cada página.
// Para actualizar el sitio se editan esos archivos, no este.

const leer = async (nombre) => {
  const r = await fetch(`datos/${nombre}.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error(`${nombre}.json: ${r.status}`);
  return r.json();
};

const el = (tag, atributos = {}, ...hijos) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(atributos)) n.setAttribute(k, v);
  n.append(...hijos.filter((h) => h !== null && h !== ""));
  return n;
};

// Solo enlaces web o archivos propios del sitio.
const enlace = (url, texto, clase) => {
  const valido = /^https?:\/\//.test(url) || /^[\w./%-]+$/.test(url);
  if (!url || !valido) return null;
  return el("a", clase ? { href: url, class: clase } : { href: url }, texto);
};

const pendiente = (texto) =>
  el("p", { class: "pendiente" }, el("strong", {}, "Pendiente. "), texto);

const aFecha = (iso) => new Date(`${iso}T12:00:00-03:00`);
const zona = { timeZone: "America/Argentina/Buenos_Aires" };
const fechaLarga = (iso, conDia = false) =>
  aFecha(iso).toLocaleDateString("es-AR", {
    ...zona, day: "numeric", month: "long",
    ...(conDia ? { weekday: "long" } : { year: "numeric" }),
  }).replace(",", "");
const hoy = () => new Date().toLocaleDateString("en-CA", zona);
// Próximo último miércoles de mes, sin contar las fechas suspendidas.
const ultimoMiercoles = (suspendidas = [], desde = hoy()) => {
  const [anio, mes] = desde.split("-").map(Number);
  for (let m = mes; m < mes + 12; m++) {
    const d = new Date(Date.UTC(anio, m, 0));
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 4) % 7));
    const iso = d.toISOString().slice(0, 10);
    if (iso >= desde && !suspendidas.includes(iso)) return iso;
  }
};
const porFecha = (a, b) => b.fecha.localeCompare(a.fecha);

const calendario = (a) => {
  const inicio = new Date(`${a.fecha}T${a.hora}:00-03:00`);
  const utc = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const limpio = (t) => t.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
  const texto = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Consejo Consultivo Comuna 6//ES",
    "BEGIN:VEVENT", `UID:asamblea-${a.numero}-${a.fecha}@ccc6`, `DTSTAMP:${utc(new Date())}`,
    `DTSTART:${utc(inicio)}`, `SUMMARY:${limpio(`Asamblea ${a.numero} del Consejo Consultivo Comuna 6`)}`,
    `LOCATION:${limpio(a.lugar || "Lugar a confirmar")}`, "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
  return el("a", {
    class: "boton claro",
    href: URL.createObjectURL(new Blob([texto], { type: "text/calendar" })),
    download: `asamblea-${a.numero}.ics`,
  }, "Agregar al calendario");
};

const secciones = {
  async proxima(caja, asambleas) {
    const a = asambleas.filter((x) => x.fecha >= hoy()).sort(porFecha).at(-1);
    if (!a) {
      const { sin_asamblea } = await leer("sitio");
      caja.replaceChildren(
        el("p", { class: "fecha" }, "Último miércoles de cada mes, 18\u00a0h"),
        el("p", {}, `Por calendario, la próxima sería el ${fechaLarga(ultimoMiercoles(sin_asamblea), true)}. Puede cambiar: confirmá fecha y lugar en el `,
          enlace("https://www.instagram.com/consejo_consultivo_comuna_6/", "Instagram del Consejo"), "."));
      return;
    }
    const orden = (a.orden || []).map((t) => el("li", {}, t));
    caja.replaceChildren(
      el("p", { class: "fecha" }, fechaLarga(a.fecha, true) + (a.hora ? `, ${a.hora}\u00a0h` : "")),
      el("p", {}, `Asamblea ${a.numero}. ${a.lugar || "Lugar a confirmar"}.`),
      orden.length ? el("details", {}, el("summary", {}, "Orden del día"), el("ol", {}, ...orden)) : "",
      a.hora ? el("div", { class: "acciones" }, calendario(a)) : "");
  },

  asambleas(caja, asambleas) {
    const pasadas = asambleas.filter((x) => x.fecha < hoy()).sort(porFecha);
    caja.replaceChildren(el("ul", { class: "filas" }, ...pasadas.map((a) =>
      el("li", {},
        el("time", { datetime: a.fecha }, fechaLarga(a.fecha)),
        el("div", {},
          el("h3", {}, `Asamblea ${a.numero}`),
          el("p", {}, [a.hora && `${a.hora} h`, a.lugar || "Lugar sin confirmar"].filter(Boolean).join(". ") + "."),
          a.nota ? el("p", {}, a.nota) : "",
          el("p", {}, a.acta ? enlace(a.acta, `Leer el acta de la Asamblea ${a.numero} (PDF)`) : "Acta pendiente de carga."),
          a.fuente ? el("p", { class: "fuente" }, "Fuente: ", enlace(a.fuente, a.fuente_nombre)) : "")))));
  },

  comisiones(caja, comisiones) {
    caja.replaceChildren(el("ul", { class: "filas comisiones" }, ...comisiones.map((c) =>
      el("li", {},
        el("h3", {}, c.nombre),
        el("div", {},
          c.descripcion ? el("p", {}, c.descripcion) : "",
          c.reunion ? el("p", {}, `Reuniones: ${c.reunion}`) : "",
          c.contacto ? el("p", {}, `Contacto: ${c.contacto}`) : "")))));
  },

  documentos(caja, documentos) {
    const tipos = {
      "Actas": "Falta sumar las actas del resto de las asambleas.",
      "Órdenes del día": "Falta cargar los temarios de las asambleas.",
      "Resoluciones y notas": "Falta cargar lo aprobado y las notas presentadas.",
      "Reglamento": "Falta el reglamento interno vigente del Consejo.",
      "Normativa": "",
    };
    caja.replaceChildren(...Object.entries(tipos).map(([tipo, falta]) => {
      const docs = documentos.filter((d) => d.tipo === tipo).sort(porFecha);
      return el("section", { class: "grupo" },
        el("h2", {}, tipo),
        docs.length ? el("ul", { class: "filas" }, ...docs.map((d) =>
          el("li", {},
            el("span", { class: "cuando" }, d.fecha ? fechaLarga(d.fecha) : "Texto legal"),
            el("div", {},
              el("h3", {}, enlace(d.url, d.titulo) || d.titulo),
              d.nota ? el("p", {}, d.nota) : "")))) : "",
        falta ? pendiente(falta) : "");
    }));
  },

  novedades(caja, novedades) {
    caja.replaceChildren(el("ul", { class: "filas" }, ...[...novedades].sort(porFecha).slice(0, 5).map((n) =>
      el("li", {},
        el("time", { datetime: n.fecha }, fechaLarga(n.fecha)),
        el("div", {},
          el("h3", {}, enlace(n.url, n.titulo) || n.titulo),
          el("p", {}, n.texto),
          n.fuente ? el("p", { class: "fuente" }, `Fuente: ${n.fuente}`) : "")))));
  },
};

const archivos = { proxima: "asambleas" };

for (const caja of document.querySelectorAll("[data-seccion]")) {
  const nombre = caja.dataset.seccion;
  leer(archivos[nombre] || nombre)
    .then((datos) => secciones[nombre](caja, datos))
    .catch((e) => {
      console.error(e);
      caja.replaceChildren(el("p", {}, "No se pudo cargar esta información. Probá recargar la página."));
    });
}

leer("sitio").then((sitio) => {
  if (!sitio.borrador) document.querySelector(".borrador")?.remove();

  for (const n of document.querySelectorAll("[data-correo]")) {
    n.replaceChildren(el("a", { href: `mailto:${sitio.correo}` }, sitio.correo),
      sitio.correo_confirmado ? "" : " (a confirmar)");
  }

  const form = document.querySelector("#mensaje-form");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    let primero = null;
    for (const campo of form.querySelectorAll("[required]")) {
      const vacio = !campo.value.trim();
      campo.setAttribute("aria-invalid", vacio);
      document.getElementById(`${campo.id}-error`).textContent = vacio ? campo.dataset.error : "";
      if (vacio && !primero) primero = campo;
    }
    if (primero) return primero.focus();
    const d = new FormData(form);
    const cuerpo = `${d.get("mensaje").trim()}\n\n${d.get("nombre").trim()}`;
    location.href = `mailto:${sitio.correo}?subject=${encodeURIComponent(d.get("motivo"))}&body=${encodeURIComponent(cuerpo)}`;
    document.querySelector("#mensaje-estado").textContent =
      `Se abrió tu programa de correo con el mensaje listo: falta que lo envíes desde ahí. Si no se abrió, escribí a ${sitio.correo}.`;
  });
}).catch(console.error);
