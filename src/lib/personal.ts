// Página "Personal": proyectos destacados y "otros proyectos", por categoría. Los textos son los de content/es/personal.md.
export type Item = {
  title: string;
  year: string;
  text: string;
  href: string;
  cover?: string; // imagen (si falta, una gota de color)
  tone: string; // RGB
  tag?: string;
};

export type Group = {
  id: string;
  title: string;
  intro: string;
  featured: Item[];
  others: Item[];
  othersHref: string;
};

export const GROUPS: Group[] = [
  {
    id: "xr",
    title: "XR",
    intro: "Experiencias inmersivas en las que paso del concepto a algo que se puede probar.",
    featured: [
      { title: "PanflowXR", year: "2026", text: "Probar un handpan antes de comprarlo, en realidad mixta. Demo WebXR, finalista de XRCC.", href: "/casos/panflowxr/", cover: "/personal/panflowxr.webp", tone: "190, 172, 245", tag: "Finalista de XRCC" },
      { title: "Urbex", year: "2026", text: "Juego de exploración urbana en VR, en desarrollo con Unity. Urbex es su nombre en clave.", href: "/casos/urbex/", cover: "/personal/urbex.webp", tone: "150, 205, 245", tag: "En desarrollo" },
    ],
    others: [
      { title: "App AR en Tecnópolis", year: "2022", text: "Prototipo de realidad aumentada con Vuforia y Unity.", href: "/otros-xr/#tecnopolis", cover: "/otros/tecnopolis/des7385-1-1-1.webp", tone: "170, 225, 200" },
      { title: "Pashanim “German teacher”", year: "2023", text: "Proyecto en Unity para Oculus Quest 2 (en desarrollo).", href: "/otros-xr/#german-teacher", cover: "/otros/german-teacher/david.webp", tone: "250, 205, 180" },
      { title: "Manguito", year: "2024", text: "Concepto de wallet XR, finalista de XRCC.", href: "/otros-xr/#manguito", cover: "/otros/manguito/original.webp", tone: "190, 172, 245" },
    ],
    othersHref: "/otros-xr/",
  },
  {
    id: "apps",
    title: "Apps",
    intro: "Productos propios que nacen de una necesidad concreta.",
    featured: [
      { title: "Golmática", year: "2026", text: "Práctica de matemática a través del fútbol, en una app web publicada: cada tema es un torneo y ganarlo da un ascenso.", href: "/casos/golmatica/", cover: "/personal/golmatica.webp", tone: "151, 201, 44", tag: "Con demo jugable" },
      { title: "Lenguazo", year: "2026", text: "Práctica de Prácticas del Lenguaje con una dinámica de juego de idiomas. Fue la base técnica de Golmática.", href: "/proyectos/lenguazo/", cover: "/otros/lenguazo/saludo.webp", tone: "255, 150, 70" },
    ],
    others: [
      { title: "NutApp", year: "2020", text: "Diseño UX/UI, proyecto del curso de UX/UI en Coderhouse.", href: "/proyectos/nutapp/", cover: "/otros/nutapp/presentacion-6.webp", tone: "151, 201, 44" },
      { title: "PedidosYa", year: "2021", text: "Rediseño UX/UI, proyecto del curso de UX avanzado en Coderhouse.", href: "/proyectos/pedidosya/", cover: "/otros/pedidosya/slide-16-9-10.webp", tone: "215, 40, 60" },
    ],
    othersHref: "/otros-apps/",
  },
];
