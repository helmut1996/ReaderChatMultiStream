// Direcciones limpias: quien llega por un enlace antiguo (/privacidad.html, /index.html) ve en
// la barra /privacidad o /, sin recargar. GitHub Pages sirve las dos formas.
{
  const limpia = location.pathname.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "");
  if (limpia !== location.pathname) history.replaceState(null, "", limpia + location.search + location.hash);
}

// Textos que pone este archivo, según el idioma de la página (<html lang>). Los mensajes de la
// demo están siempre en español: es el idioma en que habla la app si no se traduce.
const TEXTOS = {
  es: { pronto: " (muy pronto)", copiado: "Enlace copiado", leyendo: "Leyendo ahora",
    siguiente: "Siguiente en leerse", detener: "Detener", oir: "Escuchar la demo",
    enviando: "Enviando…", fallo: "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.",
    falloServidor: "No se pudo enviar por un problema del servicio. Inténtalo más tarde.",
    mensajeOk: "¡Mensaje enviado! Te responderé a tu correo lo antes posible.",
    resenaOk: "¡Gracias! Tu reseña se publicará cuando la revise.",
    deCinco: (n) => `${n} de 5 estrellas`, total: (n) => (n === 1 ? "1 reseña" : `${n} reseñas`) },
  en: { pronto: " (coming soon)", copiado: "Link copied", leyendo: "Now reading",
    siguiente: "Next to be read", detener: "Stop", oir: "Listen to the demo",
    enviando: "Sending…", fallo: "It couldn't be sent. Check your connection and try again.",
    falloServidor: "It couldn't be sent because of a service problem. Please try again later.",
    mensajeOk: "Message sent! I'll reply to your email as soon as I can.",
    resenaOk: "Thank you! Your review will be published once it's checked.",
    deCinco: (n) => `${n} out of 5 stars`, total: (n) => (n === 1 ? "1 review" : `${n} reviews`) },
};
const T = TEXTOS[document.documentElement.lang] || TEXTOS.es;

const CFG = window.CONFIG || {};
const $ = (id) => document.getElementById(id);

// Enlaces de config.js: sin valor, el botón queda desactivado en lugar de llevar a un error.
for (const a of document.querySelectorAll("[data-enlace]")) {
  let url = CFG[a.dataset.enlace];
  // Con el formulario activo, "Contacto" lleva a él (en las páginas legales, al de la portada).
  if (a.dataset.enlace === "contacto" && CFG.formspree) url = $("contacto") ? "#contacto" : "./#contacto";
  if (url) {
    a.href = url;
    if (a.dataset.enlace === "descarga") {
      a.dataset.goatcounterClick = "descarga";
      a.dataset.goatcounterTitle = "Clic en Descargar";
    }
    if (a.dataset.enlace === "donar") { a.target = "_blank"; a.rel = "noopener"; }
  } else {
    a.setAttribute("aria-disabled", "true");
    a.textContent += T.pronto;
  }
}

// --- Contador de visitas (GoatCounter) ---
// contador.js es una copia de https://gc.zgo.at/count.js: así la web no ejecuta scripts de otros sitios.
// Cuenta la página y los clics en los botones de descarga; en localhost no cuenta nada.
if (CFG.goatcounter) {
  const s = document.createElement("script");
  s.dataset.goatcounter = `https://${CFG.goatcounter}.goatcounter.com/count`;
  s.src = new URL("contador.js", document.querySelector('script[src$="web.js"]').src).href;
  document.body.append(s);
}

if ($("demo")) {
  // --- Agradecimiento tras descargar ---
  const gracias = $("gracias");
  for (const boton of document.querySelectorAll('[data-enlace="descarga"]')) {
    boton.addEventListener("click", (e) => {
      if (e.currentTarget.href) gracias.showModal();
    });
  }
  $("cerrar").addEventListener("click", () => gracias.close());

  $("copiar").addEventListener("click", async (e) => {
    const boton = e.currentTarget;
    const url = location.href.split("#")[0];
    try {
      await navigator.clipboard.writeText(url);
      boton.textContent = T.copiado;
    } catch {
      boton.textContent = url;
    }
  });

  // --- Demo: cola de lectura con prioridad para los regalos ---
  const chat = [
    ["pablo dice: ¿a qué hora es el torneo?", "Twitch"],
    ["sofi dice: me encanta tu voz", "TikTok"],
    ["nico dice: revancha, revancha", "Kick"],
  ];
  const regalos = [
    ["bea envió 100 bits", "Twitch"],
    ["marco envió 5 Rosa", "TikTok"],
    ["luis regaló 5 suscripciones", "Kick"],
  ];
  const nuevo = ([texto, sitio], regalo = false) => ({ texto, sitio, regalo });
  const iniciales = () => [
    nuevo(["lucía envió 10 Rosa", "TikTok"], true),
    nuevo(["ana dice: hola a todos", "TikTok"]),
    nuevo(["leo dice: qué buena partida", "Twitch"]),
    nuevo(["marta dice: saludos desde Lima", "Kick"]),
  ];
  let cola = iniciales();
  let sonando = false;
  let turno = 0; // invalida los avisos de una lectura que ya se detuvo
  let nChat = 0;
  let nRegalo = 0;
  const MAXIMO = 5;

  const pintar = (actual) => {
    const visibles = actual ? cola : cola.slice(1);
    $("estado").textContent = actual ? T.leyendo : T.siguiente;
    $("frase").textContent = (actual || cola[0]).texto;
    $("demo").classList.toggle("hablando", sonando);
    $("oir").textContent = sonando ? T.detener : T.oir;
    $("cola").replaceChildren(...visibles.map((m) => {
      const li = document.createElement("li");
      const em = document.createElement("em");
      li.className = m.regalo ? "regalo" : "";
      em.textContent = m.sitio;
      li.append(m.texto, em);
      return li;
    }));
  };

  let actual = null;
  const voz = window.speechSynthesis;
  const decir = (texto, fin) => {
    const enEspanol = voz && voz.getVoices().find((v) => v.lang.toLowerCase().startsWith("es"));
    if (!enEspanol) return setTimeout(fin, 2200); // sin voz en español, la demo es solo visual
    const u = new SpeechSynthesisUtterance(texto);
    u.voice = enEspanol;
    u.lang = enEspanol.lang;
    u.onend = u.onerror = fin;
    voz.speak(u);
  };
  const detener = () => {
    turno++;
    sonando = false;
    actual = null;
    if (voz) voz.cancel();
    if (!cola.length) cola = iniciales();
    pintar(null);
  };
  const siguiente = () => {
    if (!cola.length) return detener();
    actual = cola.shift();
    pintar(actual);
    const mio = ++turno;
    let hecho = false;
    decir(actual.texto, () => {
      if (hecho || mio !== turno) return;
      hecho = true;
      siguiente();
    });
  };
  const anadir = (m) => {
    if (cola.length >= MAXIMO) cola.pop();
    // Un regalo entra detrás de los demás regalos y delante de todo el chat.
    const i = m.regalo ? cola.findIndex((x) => !x.regalo) : -1;
    if (i < 0) cola.push(m); else cola.splice(i, 0, m);
    pintar(actual);
  };
  if (voz) voz.getVoices(); // algunos navegadores cargan la lista en segundo plano
  $("oir").addEventListener("click", () => {
    if (sonando) return detener();
    sonando = true;
    siguiente();
  });
  $("mas-chat").addEventListener("click", () => anadir(nuevo(chat[nChat++ % chat.length])));
  $("mas-regalo").addEventListener("click", () => anadir(nuevo(regalos[nRegalo++ % regalos.length], true)));
  addEventListener("pagehide", () => voz && voz.cancel());
  pintar(null);
}

// --- Formularios: contacto (Formspree) y reseñas (Supabase) ---
// Anti-spam sin captcha: un campo oculto que solo rellenan los bots y un tiempo mínimo en la página.
// A quien parece un bot se le responde como si todo hubiera ido bien, para que no insista.
const abierta = Date.now();
const pareceBot = (f) => f.elements._gotcha.value !== "" || Date.now() - abierta < 3000;

const formulario = (f, activo, enviar, textoOk) => {
  if (!f) return;
  const boton = f.querySelector("[type=submit]");
  const aviso = f.querySelector(".aviso");
  const avisar = (texto, tipo = "") => { aviso.textContent = texto; aviso.className = `aviso ${tipo}`; };
  if (!activo) {
    boton.disabled = true;
    boton.textContent += T.pronto;
    return;
  }
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (pareceBot(f)) { f.reset(); return avisar(textoOk, "ok"); }
    boton.disabled = true;
    avisar(T.enviando);
    try {
      await enviar(new FormData(f));
      f.reset();
      avisar(textoOk, "ok");
    } catch (error) {
      console.error(error);
      // fetch lanza TypeError solo cuando no hay red; lo demás es una respuesta de error del servicio.
      avisar(error instanceof TypeError ? T.fallo : T.falloServidor, "error");
    } finally {
      boton.disabled = false;
    }
  });
};

formulario($("form-contacto"), CFG.formspree, async (datos) => {
  const r = await fetch(CFG.formspree, { method: "POST", body: datos, headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(`Formspree ${r.status}`);
}, T.mensajeOk);

// Supabase por su API REST, sin librerías. La clave es la pública: la tabla solo deja leer las
// reseñas aprobadas y crear reseñas pendientes (ver supabase/resenas.sql).
const supabase = async (ruta, opciones = {}) => {
  const cabeceras = { apikey: CFG.supabaseKey, ...opciones.headers };
  if (CFG.supabaseKey.startsWith("eyJ")) cabeceras.Authorization = `Bearer ${CFG.supabaseKey}`; // clave "anon" antigua
  const r = await fetch(`${CFG.supabaseUrl.replace(/\/+$/, "")}/rest/v1/${ruta}`, { ...opciones, headers: cabeceras });
  if (!r.ok) throw new Error(`Supabase ${r.status}: ${await r.text()}`);
  return r;
};
const conSupabase = Boolean(CFG.supabaseUrl && CFG.supabaseKey);
const idioma = document.documentElement.lang;

formulario($("form-resena"), conSupabase, (datos) => supabase("resenas", {
  method: "POST",
  headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
  body: JSON.stringify({
    nombre: datos.get("nombre").trim(),
    estrellas: Number(datos.get("estrellas")),
    comentario: datos.get("comentario").trim(),
    idioma: idioma === "en" ? "en" : "es",
  }),
}), T.resenaOk);

if ($("resenas") && conSupabase) {
  const estrellas = (n, el) => {
    el.textContent = "★".repeat(n) + "☆".repeat(5 - n);
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", T.deCinco(n));
    return el;
  };
  const fecha = new Intl.DateTimeFormat(idioma, { dateStyle: "medium" });
  (async () => {
    const [lista, resumen] = await Promise.all([
      supabase("resenas?select=nombre,estrellas,comentario,creada&order=creada.desc&limit=12").then((r) => r.json()),
      supabase("resenas_resumen?select=total,media").then((r) => r.json()),
    ]);
    if (!lista.length) return;
    $("resenas").replaceChildren(...lista.map((r) => {
      const li = document.createElement("li");
      const cabeza = document.createElement("div");
      const nombre = document.createElement("b");
      const cuando = document.createElement("time");
      const texto = document.createElement("p");
      const ver = document.createElement("span");
      ver.className = "ver";
      cabeza.className = "cabeza";
      nombre.textContent = r.nombre;
      cuando.dateTime = r.creada;
      cuando.textContent = fecha.format(new Date(r.creada));
      texto.textContent = r.comentario;
      cabeza.append(nombre, estrellas(r.estrellas, ver), cuando);
      li.append(cabeza, texto);
      return li;
    }));
    const { total, media } = resumen[0] || {};
    if (total) {
      $("media-cifra").textContent = Number(media).toLocaleString(idioma, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      estrellas(Math.round(media), $("media-estrellas"));
      $("media-total").textContent = T.total(total);
      $("media").hidden = false;
    }
  })().catch((error) => console.error(error));
}

// --- Animación de entrada al hacer scroll ---
// Solo si el sistema no pide reducir el movimiento. Sin JavaScript, todo se ve desde el principio.
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const elementos = document.querySelectorAll(
    "main > .band:not(.hero) > :is(h2, .lead), .filas > div, .galeria figure, .muestras > div, .pasos li, " +
    ".versiones > div, .opiniones > *, .preguntas, #contacto .formulario, .apoyar > *");
  const visto = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("visto");
      visto.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  for (const el of elementos) {
    // Los hermanos entran uno detrás de otro, con un retraso pequeño.
    const i = [...el.parentElement.children].indexOf(el);
    el.style.setProperty("--retraso", `${Math.min(i, 5) * 70}ms`);
    el.classList.add("revelar");
    // Al terminar, fuera las clases: así no estorban a los efectos de hover.
    el.addEventListener("transitionend", (e) => {
      if (e.target === el && el.classList.contains("visto")) el.classList.remove("revelar", "visto");
    });
    visto.observe(el);
  }
}
