# Dirección visual (punto de partida)

## Pedido de Gise
- Algo minimalista, y con el tiempo adaptar cada página a su caso, al menos los personales. El resto usa la base minimalista.
- No le gusta lo que no se destaca o lo que es todo igual.

## Referencias que le gustan
- https://bencho.dev/sounds
- https://snd.dev (la que más le encantó)
- https://paradise-os-ui.vercel.app/gallery/

Son inspiración: no se copian su diseño, código ni assets.

## Lectura inicial (primeras pantallas; sonido sin evaluar)
- SND: casi todo claro, relieves suaves, un azul intenso; sensación táctil.
- Bencho: fondo oscuro, grilla limpia, color concentrado en cada pieza.
- Paradise OS: mundo de ventanas retro con controles como objetos.
- En común: la interfaz invita a tocar.

## Propuesta para explorar (sin aprobar)
Base minimalista con una firma propia en Home, Sobre mí, CV y Enterprise.
En los casos personales, un mundo propio sobre la misma navegación y estructura de lectura:
- PanflowXR: zonas que respondan con sonido.
- Urbex: una linterna que revele partes de la página.
- Golmática: pixel art y recorrido como torneo con ascensos.

## Condiciones propuestas
- Sonido apagado por defecto.
- Todo se entiende sin sonido ni animaciones; respetar la preferencia de movimiento reducido.
- Funciona en celular y con teclado.

## Orden sugerido
Base en todas las páginas; después, las personales una por una, empezando por PanflowXR.

## Decidido por Gise
- Páginas comunes (Home, Personal, Enterprise, Sobre mí, Cómo trabajo, CV): estilo **Frutiger Aero**, con cierto volumen minimalista (relieves suaves, como snd.dev) y un toque de vidrio como el de las interfaces de visionOS de Apple.
- Páginas de cada proyecto: base neutra por ahora; después se "visten" una por una (los personales con mundo propio).
- Home: dos cuadrados lado a lado para elegir, **Personal** y **Enterprise**. En celular se apilan con Personal primero. Cada uno lleva a su página.
- Fuentes del sistema (sin cargar tipografías externas, para no depender de licencias).
- Primera versión implementada: cielo, burbujas, vidrio, cuadrados con brillo, menú en píldora flotante, línea de tiempo en el recorrido. Respeta movimiento reducido.

## Modo claro y oscuro + partículas (decidido por Gise)
- Dos temas con botón en el menú; por defecto sigue la preferencia del sistema y se recuerda la elección.
- Claro: Frutiger Aero (cielo, vidrio, burbujas). Se va puliendo.
- Oscuro: negro profundo, Geist y Geist Mono, líneas finas, prismas y luz que se abre en espectro (inspirado en el diseño que compartió Gise).
- Fondo 3D de partículas con three.js (carga diferida): reaccionan al mouse y al scroll, discretas; en oscuro con colores del espectro y en claro como burbujas suaves. Con "reducir movimiento" quedan quietas. Solo en las páginas comunes.

## Modo claro, segunda versión (decidido por Gise)
- No es nostalgia: es un Frutiger Aero llevado al futuro (~2030). Blanco puro estilo consola (Xbox/PlayStation), relieve neumórfico suave, vidrio líquido con reflejos, y toques de agua y Y2K (gotas, destello de cuatro puntas).
- Tipografías: Geist y Geist Mono en ambos modos.
- Para previsualizar un tema por URL: agregar `?theme=light` o `?theme=dark`.

## Vidrio líquido sobre Frutiger Aero (decidido por Gise)
- Colores: Personal lila/violeta, Enterprise aqua. Pastel y suaves: nada estridente ni demasiado colorido.
- Los dos cuadrados de la Home son vidrio líquido real (@glass-sdk/liquid-glass, WebGPU) sobre un fondo suave con manchas pastel. Sin WebGPU queda el vidrio CSS.
- Se conservan guiños Frutiger Aero: esferas de cristal en los cuadrados y un destello de sol.
- Las partículas del fondo son puntos suaves (no burbujas).
- NO agregar sin pedirlo: efectos de glitch/CRT, hovers con letras de colores, grillas, burbujas decorativas. (Se probaron y Gise los descartó.)
- Pendiente: llevar el vidrio líquido al menú y a las tarjetas si gusta; revisar rendimiento en Safari.
- Cristal al sol (referencias de Gise en `_borradores/`): sin panel visible detrás; borde iridiscente con colores separados (rosa, celeste, durazno, lila), volumen interior rosa/azul, destellos de sol y resplandor de color debajo. La librería exige un fondo opaco detrás: el escenario se difumina hasta desaparecer en los bordes.
- Criterios de la guía de SetProduct (https://www.setproduct.com/blog/liquid-glass-design-explained-a-practical-guide; solo principios, sin valores): cáscara de vidrio + placa interior detrás de todo el texto; un solo modelo de luz (arriba a la izquierda); borde fino como señal principal del material; color poco saturado; sin glow ni reflejos recargados; foco como aro nítido por fuera; el fallback sin WebGPU es un hermano de primera, no una losa gris.
- Sin placas blancas dentro de las tarjetas (Gise las descartó). El ruido/grano se probó y se descartó: parecía suciedad.
- Prismas 3D de cristal (three.js) por detrás, como el componente "prism" de ui-feed.dev que Gise mostró en video: un haz blanco entra y sale abierto en espectro, con óptica real (Snell + dispersión) recalculada en cada cuadro según cómo gira el prisma. Flotan, giran un poco con el mouse y uno cae despacio. Dos van dentro del fondo que refracta el vidrio líquido. Quietos con "reducir movimiento". Código: `src/components/prism-scene.ts` y `PrismCanvas.tsx`.
- Carga sin parpadeo: si el navegador probablemente tiene WebGPU, la versión CSS no se dibuja y el cristal real aparece con un fundido suave; sin WebGPU se ve la versión CSS.
- Prismas, segunda pasada (referencia: artículo de Vercel sobre WebGL en Next.js): vidrio con transmisión + dispersión + luces de estudio finas (franjas) para dar brillo en las aristas, arcoíris como banda continua (30 longitudes de onda) en vez de 7 rayos sueltos, y bloom leve en oscuro (UnrealBloom + OutputPass). En claro: cristal translúcido con el mismo arcoíris en tonos suaves. Gise sigue sin verlo como un prisma realmente brillante: pendiente afinar materiales/luces mirando el video de referencia.
- Prismas, tercera pasada (decidido por Gise): chicos y en los márgenes (nunca detrás de las tarjetas ni dentro del vidrio líquido: esa capa es una captura fija y no se anima). El cursor es la fuente de luz: de él sale un haz hacia cada prisma, que lo atraviesa y se abre en arcoíris hacia otro lado según cómo está girado. Sin cursor, el haz viene de la izquierda con una deriva lenta. En oscuro: vidrio físico con transmisión (clearcoat 1, roughness 0, transmission 1) sobre un canvas negro opaco por debajo de todo; los haces son opacos con mezcla aditiva para que el vidrio los refracte. Código: `prism-scene.ts` y `PrismCanvas.tsx` (three.js puro, sin react-three-fiber).
- Prismas, cuarta pasada (decidido por Gise): UNA sola fuente de luz, el cursor (con un resplandor); los haces se dibujan enteros desde ahí hasta cada prisma. En celular y sin cursor la luz viene de arriba a la derecha. Seis grados de libertad: se mueven en x, y, z y giran sobre los tres ejes (el eje del prisma sigue al haz; se inclinan en x e y). Refracción calculada en 3D. Sin líneas de borde: aspecto cristal (bisel redondeado; en claro, vidrio casi transparente con irisación; en oscuro, transmisión + bloom). El bloom gustó: no tocarlo.
- Prismas, quinta pasada (decidido por Gise): el material, el arcoíris, la reflexión y el bloom quedaron como estaban (aprobados: "excelentes"). La luz del cursor YA NO se ve como haz (para no marear ni armar una telaraña): solo se ve donde pega, en cada prisma. Hay prismas principales en los márgenes y 8 lejanos, chicos, flotando. Botón "Más triángulos": tira 3 por click desde arriba, tope fijo de 12 por visita; los tirados caen rápido y salen de la escena para siempre. Switch para apagar los prismas, junto al modo claro/oscuro (se recuerda; apagado no gasta GPU). Con "reducir movimiento" no se tiran. Lógica: `src/lib/prism-store.ts`, `PrismControls.tsx`, `prism-scene.ts`.
- Nota técnica: el canvas de prismas en oscuro usa mezcla "screen" (el fondo negro opaco que el vidrio necesita no tapa nada).
- Prismas tirados, ajuste (decidido por Gise): no caen y se van; entran con impulso por arriba, se dispersan rápido hacia los márgenes (resorte subamortiguado, con peso), flotan un rato (~30 s) con la misma física que los demás pero más lentos, y después se sueltan y salen de la escena para siempre. Sin contador: el tope es de 12 tirados a la vez (3 por click); el botón se pausa con 12 en escena y vuelve cuando se van.
- LUT cinematográfico (referencia: artículo de Vercel, "más azul y cinematográfico"): `public/luts/cinematic-blue.cube`, generado por nosotros (sin licencia de terceros): curva S, desaturación leve, sombras azul-petróleo, luces cálidas; el negro puro queda negro. Se aplica con LUTPass de three.js solo al canvas de los prismas en modo oscuro. Si se quiere probar otro LUT, se reemplaza ese archivo (formato .cube, cualquier tamaño).
- Material único (decidido por Gise): el vidrio líquido (@glass-sdk/liquid-glass) no funcionó y se retiró de la Home. Todo el sitio usa el material de los paneles de "Modding y documentación" (.glass-card); los cuadrados Personal y Enterprise lo usan sin color (el color queda solo en la esfera en claro y el triángulo en oscuro). Grises azulados (nunca gris puro). Dirección: estilo visionOS / "human interface" para VR. La librería se desinstaló.
- Golmática (primer caso "vestido"): su página tiene mundo propio (cancha de fondo, pizarra verde con marco de madera, Press Start 2P + Rubik, bordes duros y sombras sólidas), con CSS acotado a `.world-golmatica`. Incluye una demo jugable ESTÁTICA en `public/golmatica-demo/` (el prototipo v2: un solo HTML, sin cuentas ni servidor, fuentes propias, progreso solo en localStorage). La app real (Vercel + Supabase) NO se enlaza desde el portfolio: decisión de Gise para que bots o tráfico externo no toquen la base ni el plan gratuito. No se usan avatares de personas reales ni sprites con su figura.
- La demo de Golmática ahora es la APP REAL compilada en modo demo (carpeta `golmatica-demo/`, salida en `public/golmatica-demo/`): mismas pantallas, pixel art, sprites, estadio de fondo y los efectos "humito" de Sakuga VFX. Sin cuentas ni servidor (progreso en localStorage). Reemplaza al prototipo v2. Se incluyen los avatares y sprites de la app (Gise decidió que lo ya publicado va).
- "Otros proyectos" (prueba con Apps, opción B + D suave elegida por Gise): la página es una grilla de tarjetas por año (portada, año, título, una línea) y cada proyecto tiene su página (`/es/proyectos/<slug>/`, contenido en `content/es/proyectos/`). Dentro, cada sección (cortada por "##") es un panel de vidrio y el tono pastel del fondo cambia con el scroll (4 tonos, IntersectionObserver; sin fundido con "reducir movimiento"). Pendiente de decidir: llevar el mismo patrón a XR, Enterprise y Modding.
- Nubes 3D (PedidosYa, 2021): cúmulos redonditos y brillantes de celeste a verde agua, como el render de la página (`_borradores/nubes.png`). three.js con metaballs (marching cubes): `cloud-scene.ts` y `CloudsCanvas.tsx`; se activan con `clouds: true` en `src/lib/projects.ts`. Flotan, cambian de forma muy de a poco y se mueven un poco con el scroll. Se apagan con el mismo switch de los prismas (en esa página el switch lleva un ícono de nube y no hay botón de triángulos). Quietas con "reducir movimiento".
- Página Personal rediseñada (decidido por Gise): ya no es un listado. Por categoría (XR, Apps) hay proyectos DESTACADOS grandes, uno debajo del otro (XR: PanflowXR y Urbex; Apps: Golmática y Lenguazo, ambos 2026), con portada, año, etiqueta y enlace; y debajo una tira "Otros proyectos" por año (tarjetas chicas con portada). Datos en `src/lib/personal.ts` (textos tomados de `content/es/personal.md`); componente `PersonalPage.tsx`. Lenguazo pasó de "otros" a destacado (`featured: true`). Pendiente: portada real de PanflowXR (hoy una gota de color).
- Título "XR" en 3D (Personal): letras de vidrio azulado e iridiscente con relieve, hechas con formas propias extruidas en three.js (X de dos barras, R de tallo, panza y pierna; sin tipografía de terceros). Se balancean solas y giran apenas con el mouse; solo se dibuja mientras están en pantalla. El texto "XR" real queda en el título (lectores de pantalla y respaldo sin WebGL). Se apaga con el switch de efectos. Código: `xr-mark-scene.ts` y `XRMark.tsx`.
- PanflowXR con mundo propio (elegido por Gise: "mundo del skybox"): el skybox del modo VR difuminado de fondo, una tarjeta de vidrio por sección y subsección, tinte que cambia al scrollear entre lila, rosa, verde salvia y celeste (los colores del skybox), video de YouTube embebido arriba, grilla con el skybox y los 4 ambientes. Código en `casos/[slug]/page.tsx` (rama `panflowxr`) y CSS `.proj-pf`/`.pf-sky`.
- Prismas, sexta pasada (pedido de Gise): los triángulos flotan solos, en todas las direcciones, y el mouse ya no interviene en nada (antes el cursor era la fuente de luz y los giraba). La luz da ahora una vuelta lenta (~100 s) por fuera de la pantalla y cada prisma deriva por su zona (x, y, z) con dos ondas lentas por eje. Se ajusta con `DRIFT_X`, `DRIFT_Y`, `DRIFT_Z` y `LIGHT_SPEED` en `prism-scene.ts`. Material, arcoíris, reflexión y bloom no se tocaron.
