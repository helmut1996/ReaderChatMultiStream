// Textos que pone este archivo, según el idioma de la página (<html lang>). Los mensajes de la
// demo están siempre en español: es el idioma en que habla la app si no se traduce.
const TEXTOS = {
  es: { pronto: " (muy pronto)", copiado: "Enlace copiado", leyendo: "Leyendo ahora",
    siguiente: "Siguiente en leerse", detener: "Detener", oir: "Escuchar la demo" },
  en: { pronto: " (coming soon)", copiado: "Link copied", leyendo: "Now reading",
    siguiente: "Next to be read", detener: "Stop", oir: "Listen to the demo" },
};
const T = TEXTOS[document.documentElement.lang] || TEXTOS.es;

// Enlaces de config.js: sin valor, el botón queda desactivado en lugar de llevar a un error.
for (const a of document.querySelectorAll("[data-enlace]")) {
  const url = (window.CONFIG || {})[a.dataset.enlace];
  if (url) {
    a.href = url;
    if (a.dataset.enlace === "donar") { a.target = "_blank"; a.rel = "noopener"; }
  } else {
    a.setAttribute("aria-disabled", "true");
    a.textContent += T.pronto;
  }
}

const $ = (id) => document.getElementById(id);

if ($("demo")) {
  // --- Agradecimiento tras descargar ---
  const gracias = $("gracias");
  document.querySelector('[data-enlace="descarga"]').addEventListener("click", (e) => {
    if (e.currentTarget.href) gracias.showModal();
  });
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
