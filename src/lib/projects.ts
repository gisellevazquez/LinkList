// Proyectos con página propia (los de "Otros proyectos"). Orden cronológico: se lee el recorrido.
export type Project = {
  slug: string;
  group: "apps";
  title: string;
  year: string;
  summary: string;
  cover?: string; // imagen de la tarjeta
  file: string; // content/<lang>/proyectos/<file>
  tones?: string[]; // paleta propia del proyecto (RGB); si falta, TONES
  clouds?: boolean; // nubes 3D de fondo
  featured?: boolean; // vive en la página Personal, no en la grilla de "otros"
  single?: boolean; // una imagen por fila (para que se lean los detalles)
};

// NutApp: verde y damasco de su propia paleta (#97C92C, #DB9883, #BBA48B, #597E04).
const NUTAPP_TONES = ["151, 201, 44", "219, 152, 131", "187, 164, 139", "120, 165, 40"];

// PedidosYa: rojos de sus pantallas (carmesí #C00018, granate #A81830, rosa #A86060).
const PEDIDOSYA_TONES = ["215, 40, 60", "235, 130, 135", "170, 50, 75", "240, 160, 150"];

// Lenguazo: naranja del gato (#FF8A3D) con el violeta y el amarillo de la app (#7C4DFF, #FFC531).
const LENGUAZO_TONES = ["255, 150, 70", "170, 140, 250", "255, 205, 90", "255, 175, 120"];

// ¿De dónde viene la energía?: los colores de las fuentes de su web (térmica, hidráulica, nuclear, renovables), en pastel.
const DONDE_TONES = ["255, 170, 130", "140, 170, 255", "195, 160, 255", "130, 220, 175"];

export const PROJECTS: Project[] = [
  { slug: "nutapp", group: "apps", title: "NutApp", year: "2020", summary: "Planificar comidas con poco tiempo. Proyecto del curso de UX/UI en Coderhouse.", cover: "/otros/nutapp/presentacion-6.webp", file: "nutapp.md", single: true, tones: NUTAPP_TONES },
  { slug: "pedidosya", group: "apps", title: "PedidosYa", year: "2021", summary: "Rediseño UX/UI para el curso de UX avanzado de Coderhouse.", cover: "/otros/pedidosya/slide-16-9-10.webp", file: "pedidosya.md", clouds: true, single: true, tones: PEDIDOSYA_TONES },
  { slug: "lenguazo", group: "apps", title: "Lenguazo", year: "2026", summary: "App para practicar Prácticas del Lenguaje jugando. Base técnica de Golmática.", cover: "/otros/lenguazo/saludo.webp", file: "lenguazo.md", featured: true, tones: LENGUAZO_TONES },
  { slug: "de-donde", group: "apps", title: "¿De dónde viene la energía en Argentina?", year: "2026", summary: "Una web, en español e inglés, que explica en palabras simples de dónde viene la electricidad que se usa ahora en Argentina.", file: "de-donde.md", featured: true, tones: DONDE_TONES },
];

// Tonos pastel (RGB) que se van alternando entre secciones al hacer scroll.
export const TONES = ["150, 205, 245", "190, 172, 245", "250, 205, 180", "170, 225, 200"];
