// Todos los textos y datos de la demo viven aquí. Son ficticios.

export const site = {
  practice: "Sietecueros",
  practiceFull: "Consulta Sietecueros",
  professional: "Elisa Marroquín Arbeláez",
  firstName: "Elisa",
  role: "Psicóloga clínica",
  city: "Bogotá",
  registry: "Registro profesional: dato de ejemplo",
  demoMark: "Demo ficticia creada por Cauce Estudio",
  demoDetail: "Este consultorio, su profesional y sus datos no existen.",
};

export const hero = {
  cta: "Pedir una primera cita",
  message: "Hola, quisiera pedir una primera cita.",
  seal: "Consulta Sietecueros · psicología clínica ·",
};

// La misma persona (ficticia, generada con IA) en el hero y en "La profesional".
export const professionalPhoto = {
  cutout: "/assets/profesional-recorte.webp",
  portrait: "/assets/profesional-retrato.jpg",
  alt: "Profesional ficticia generada con IA: mujer de cabello castaño y suéter ciruela, sentada de lado en un sillón verde salvia, mirando a la cámara",
};

// Líneas verificadas en fuente oficial el 16 de diciembre de 2026.
// 106 Bogotá: https://bogota.gov.co/mi-ciudad/salud/linea-106-en-bogota-apoyo-psicologico-y-escucha-las-24-horas
// 123 nacional: https://www1.funcionpublica.gov.co/preguntas-frecuentes/-/asset_publisher/sqxafjubsrEu/content/linea-unica-de-emergencias-nacional-123/28585938
export const crisis = {
  emergency: { label: "123", href: "tel:123", note: "emergencias, en todo el país" },
  listening: { label: "Línea 106", href: "tel:106", note: "salud mental en Bogotá, 24 horas" },
};

export const nav = [
  { href: "#servicios", label: "Cómo ayudo" },
  { href: "#proceso", label: "El proceso" },
  { href: "#elisa", label: "Sobre Elisa" },
  { href: "#preguntas", label: "Preguntas" },
];

export const pain = {
  lead: "Quizá sigues cumpliendo con todo, y por dentro estás en otra parte.",
  lines: [
    "Duermes y aun así amaneces sin descanso.",
    "Le das vueltas a la misma conversación una y otra vez.",
    "Algo cambió, un duelo, una mudanza, una ruptura, y todavía no sabes dónde ponerlo.",
  ],
  close: "No hace falta tener las palabras exactas para empezar.",
};

// "Lo que pasa por dentro". Fuentes de ubicación y funciones: docs/verificaciones.md.
export const inside = {
  parts: [
    { id: "amigdala", name: "Amígdala", text: "Participa en detectar amenazas y activar la alarma." },
    { id: "hipocampo", name: "Hipocampo", text: "Participa en formar recuerdos y darles contexto." },
    { id: "prefrontal", name: "Corteza prefrontal", text: "Participa en planear, decidir y regular respuestas." },
  ],
  note: "Esquema simplificado. Estas funciones dependen de varias áreas que trabajan juntas.",
} as const;

export const services = [
  {
    name: "Psicoterapia individual",
    text: "Para personas adultas que quieren un espacio propio donde pensar en voz alta, sin afán y sin juicios.",
  },
  {
    name: "Duelos y transiciones",
    text: "Acompañamiento cuando algo termina o cambia: una pérdida, una separación, un trabajo, una ciudad.",
  },
  {
    name: "Consulta en línea",
    text: "La misma sesión por videollamada, desde un lugar donde puedas hablar con privacidad.",
  },
];

// Cortina entre "Cómo ayudo" y "El proceso". Fotos de ambiente: fuentes en CREDITS.md.
// En celular solo se ven las que tienen `mobile`.
export const curtain = {
  text: "Cada persona llega a su manera. Puedes ir despacio, preguntar, hacer una pausa o cambiar de rumbo.",
  cta: "Pedir una primera cita",
  photos: [
    { file: "luz-cortina", shape: "arch", speed: 0.5, group: "a", mobile: true },
    { file: "ceramica-libro", shape: "capsule", speed: 1.3, group: "a", mobile: false },
    { file: "sombra-hoja", shape: "cup", speed: 0.8, group: "b", mobile: true },
    { file: "bosque-manana", shape: "capsule", speed: 1, group: "a", mobile: true },
    { file: "espigas-florero", shape: "arch", speed: 1.6, group: "a", mobile: false },
    { file: "manos-tejido", shape: "arch", speed: 0.6, group: "b", mobile: false },
    { file: "ventana-flores", shape: "cup", speed: 1.1, group: "b", mobile: true },
    { file: "manos-taza", shape: "capsule", speed: 0.9, group: "a", mobile: false },
  ],
} as const;

// Pensamientos comunes, sin autor: no son testimonios ni palabras de pacientes.
export const phrases = [
  [
    "Estoy bien, solo es cansancio",
    "No quiero preocupar a nadie",
    "Debería poder sin ayuda",
    "Otras personas la tienen peor",
    "Se me pasa cuando termine este mes",
    "No sé por dónde empezar",
  ],
  [
    "Me cuesta decir que no",
    "Sigo pensando en esa conversación",
    "Antes esto me gustaba",
    "No sé qué me pasa",
    "Ya debería haberlo superado",
    "Tengo sueño y no logro dormir",
  ],
];

export const method = [
  {
    title: "Escuchar antes de proponer",
    text: "Las primeras sesiones sirven para entender tu historia y lo que te trae, a tu ritmo.",
  },
  {
    title: "Objetivos que se conversan",
    text: "Se definen entre las dos partes y se revisan. Puedes cambiar de rumbo cuando lo necesites.",
  },
  {
    title: "Herramientas para la semana",
    text: "Trabajo desde la terapia cognitivo-conductual y la de aceptación y compromiso, con ejercicios sencillos entre sesiones.",
  },
];

export const process = [
  {
    step: "Primer contacto",
    time: "Antes de la cita",
    text: "Eliges modalidad y horario. No te pedimos contar el motivo de consulta para agendar.",
  },
  {
    step: "Primera sesión",
    time: "50 minutos",
    text: "Nos conocemos. Te explico cómo trabajo, qué queda en privado y cuáles son los límites de esa reserva.",
  },
  {
    step: "Plan de trabajo",
    time: "Primeras semanas",
    text: "Acordamos qué quieres revisar, cada cuánto vernos y cómo saber si el espacio te está sirviendo.",
  },
  {
    step: "Seguimiento y cierre",
    time: "Cuando corresponda",
    text: "Revisamos el camino. El cierre se habla con tiempo, y si conviene otro tipo de atención, te oriento.",
  },
];

export const faq = [
  {
    q: "¿Tengo que saber qué decir en la primera sesión?",
    a: "No. Puedes llegar con una idea suelta o con ninguna. Parte de mi trabajo es ayudarte a encontrar por dónde empezar.",
  },
  {
    q: "¿Cuánto cuesta una sesión?",
    a: "El valor y los medios de pago se informan antes de agendar. Esta es una demo, así que no publica tarifas.",
  },
  {
    q: "¿Cuánto dura y cada cuánto nos vemos?",
    a: "En este consultorio de ejemplo cada sesión dura 50 minutos. La frecuencia se acuerda contigo y se puede ajustar.",
  },
  {
    q: "¿Lo que cuente queda en privado?",
    a: "Sí, está cubierto por el secreto profesional. Tiene límites que fija la ley, por ejemplo cuando hay riesgo para tu vida o la de otra persona. Se explican en la primera sesión.",
  },
  {
    q: "¿Presencial o en línea?",
    a: "Las dos. El consultorio de ejemplo está en Bogotá y también atiende por videollamada. Puedes cambiar de modalidad si avisas con tiempo.",
  },
  {
    q: "¿Atiendes urgencias?",
    a: "No. Este canal no atiende urgencias ni responde de inmediato. Si tú u otra persona están en riesgo, llama al 123 o, en Bogotá, a la Línea 106, o acude al servicio de urgencias más cercano.",
  },
];

export const agenda = {
  modes: ["Presencial en Bogotá", "En línea"],
  days: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"],
  slots: [
    { name: "Mañana", hours: "8:00 a 12:00" },
    { name: "Tarde", hours: "2:00 a 6:00" },
    { name: "Noche", hours: "6:00 a 8:00" },
  ],
};
