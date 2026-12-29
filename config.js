// Lo único que hay que editar para poner la web en marcha.
// Mientras un valor esté vacío, su botón aparece desactivado con el texto "muy pronto".
// Vale para la página en español y para la inglesa (carpeta en/).
window.CONFIG = {
  // Instalador de Windows. Ejemplo:
  // https://github.com/USUARIO/REPO/releases/latest/download/ReaderChatMultiStream.exe
  descarga: "https://github.com/helmut1996/ReaderChatMultiStream/releases/latest/download/ReaderChatMultiStream.exe",
  // Ficha de la app Android, cuando sea pública. Al rellenarlo, quita de index.html y de en/index.html las
  // dos frases que dicen que está en fase de prueba (sección #movil y preguntas).
  movil: "",
  // Página de donaciones. Ejemplo: https://ko-fi.com/USUARIO
  donar: "https://ko-fi.com/helcode96",
  // Correo o página para errores y sugerencias. Ejemplo: mailto:soporte@ejemplo.com
  contacto: "mailto:helcode0596@gmail.com",

  // Formulario de contacto (llega a tu Gmail). En formspree.io crea un formulario y pega aquí su "endpoint".
  // Ejemplo: https://formspree.io/f/abcdwxyz (el código del formulario, NUNCA un correo: el correo
  // de destino se elige dentro de Formspree). Cuando esté puesto, los enlaces "Contacto" llevan al formulario
  // y tu correo deja de aparecer en la web (el mailto de arriba queda solo como reserva).
  formspree: "https://formspree.io/f/mnpvgaqe",

  // Contador de visitas (goatcounter.com, sin cookies). Solo el código: para https://xxx.goatcounter.com, "xxx".
  // Vacío, no se cuenta nada. Para no contar tus propias visitas, abre una vez la web con #toggle-goatcounter.
  goatcounter: "helcode96",

  // Reseñas. En Supabase › Project Settings › API: la "Project URL" y la clave pública
  // ("anon" o "publishable"). Nunca pongas aquí la "service_role" ni la "secret".
  // Antes, ejecuta una vez supabase/resenas.sql en el SQL Editor.
  supabaseUrl: "https://tclasvgersowforjevob.supabase.co",
  supabaseKey: "sb_publishable_e11Wm6SWeBzvD4qdgMUUwQ_rq9H_VQF",
};
