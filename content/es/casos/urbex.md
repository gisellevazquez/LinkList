# Urbex: construir la sensación de estar en un lugar

*2026 · en desarrollo*

**Un juego de exploración urbana con estética soviética, para VR y PC.** Urbex es su nombre en clave: el definitivo todavía no está decidido. Lo diseño y lo construyo dirigiendo IA, en Unity, y sigue en desarrollo.

![Calle exterior de Urbex con una farola encendida, niebla y cielo rosado](/casos/urbex/01-cielo-niebla-luz.jpg)

*17/10 · Cielo, niebla y luz.*

## El punto de partida

Lo que quiero provocar es *embodiment*: que el cuerpo sienta que está ahí. Cada espacio tiene que parecer habitado y después abandonado. No busco sustos; la inquietud tiene que venir del lugar. El resto del tono lo decido probando en VR.

La acción central es fotografiar. Respeta una regla de la comunidad urbex: no te llevás nada. El juego esconde 20 objetivos que desbloquean logros y nunca dice cuáles son. El premio es para quien mira con atención.

Esa idea parece chica. Sostenerla en un casco implica decidir sobre mundo, luz, escala, interacción, interfaz y rendimiento a la vez.

## El avance, visto a través de la cámara del juego

Las imágenes de este caso están sacadas con la cámara de Urbex. La mayoría ni siquiera intentó ser una buena foto. Son fotos de “tengo una cámara y la uso”.

Y ese es, además, el caso más gracioso y más normal: quien juegue puede hacer exactamente lo mismo.

El recorrido empieza con una puerta y unos cubos de prueba. Después aparece la arquitectura y, a lo largo del caso, el resto del mundo.

![Una puerta y cubos de prueba sobre un suelo cuadriculado](/casos/urbex/02-puerta-y-cubos.jpg)

*14/10 · Las primeras pruebas: una puerta y unos cubos.*

![Edificios brutalistas sobre un suelo plano](/casos/urbex/03-arquitectura.jpg)

*15/10 · Aparece la arquitectura.*

## Dirigir sin programar

Soy diseñadora, no programadora. La IA escribe el código, conectada a Unity por MCP. Yo defino el diseño y el gameplay, pruebo y corrijo.

Dirigirla es más que pedir cosas. En varias decisiones comparo opciones con una recomendación y elijo. Cuando tengo una idea espacial precisa, la especifico: una guía visual de espacios comunes para un edificio, o un plano a mano para otro. Cuando un pedido se va a repetir, lo convierto en herramienta.

También tuve que diseñar la forma de trabajo. Editar en Unity al mismo tiempo que la IA me costó objetos sin guardar. De ahí salieron reglas: nunca descartar una escena con cambios, no refrescar el proyecto mientras edito y respaldar antes de cambios grandes. Cada decisión queda documentada con contexto, motivo y estado, y lo que no se probó en VR se anota como tal.

## Arte comprado, no generado

Elegí comprar assets en lugar de generar el arte con IA. Sé que las herramientas existen, pero quise otro camino.

La primera razón es personal. Me encantan los assets de Leartes, KitBash3D y otros estudios. Hacer un juego con ellos es un pequeño sueño hecho realidad.

También pienso en Steam, donde quiero publicarlo eventualmente. Quiero poder decir que el arte fue adquirido legalmente para este uso. A los jugadores no suele gustarles el *game slop*, el juego hecho todo con IA. Mi postura es ideológica y política, y también es marketing, aunque no lo parezca.

Eso no significa que sea un juego sin IA: la usé para el código. Hoy también hay 7 modelos de objetivos generados con IA, y la voz del personaje usa texto a voz de forma provisoria.

## Un mundo que entre en un casco

Quería cerca del triple de árboles y objetos. Una prueba de estrés con 4.632 árboles y 400 objetos rindió bien al principio, pero con bosque denso aparecieron tirones. Una sola escena no alcanzaba.

![Terreno con pasto y árboles en la niebla, visto con una mano en primer plano](/casos/urbex/04-bosque.jpg)

*18/10 · El bosque.*

Entre las opciones elegí cortes con fundido. El exterior pasó a ser cuatro escenas de 500 × 500: sur, la zona normal; oeste, donde vivían familias; el centro, pensado con bares y un lugar de juego; y norte, la zona de trabajo. Los cortes siguen el contenido y no una grilla pareja, para que cada edificio quede entero.

Una escena persistente guarda al jugador y sus sistemas. Los mapas se cargan encima, de a uno, y cada uno puede abrirse y probarse por separado.

![Edificios altos conectados por una pasarela, envueltos en niebla](/casos/urbex/05-edificios-niebla.jpg)

*24/10 · Los edificios y la niebla.*

Partir el mundo trajo una regla de diseño: el jugador nunca llega a la nada. Cada lado de cada mapa es una salida, ubicada bien adentro del terreno, con un cinturón de árboles que tapa el borde. Las salidas las coloco a mano y no se mueven. Si una llegada falla, se corrige el punto donde aparece el jugador, mirando hacia adentro.

La división también me devolvió algo que no busqué. Quedaron bosques que terminaban en línea recta y un vacío donde debía haber una construcción. Yo ya venía estudiando los espacios liminales. Ahí lo sentí en el cuerpo.

## Interiores: de la claustrofobia a un edificio creíble

Dentro de un edificio, las puertas no deben teletransportar de golpe: hay que caminar un interior real. La primera versión fue una escalera en zigzag con un corredor de 8 m. La descarté porque se sentía **claustrofóbica**.

Pedí la circulación de un edificio de verdad y lo especifiqué en una guía. Quedó un hall de 3 × 4 m con buzones, la planta baja más amplia, tres pisos de 3 m, tres tramos de 18 escalones con descanso y pasillos con departamentos cerrados.

![Interior oscuro con una escalera iluminada por la linterna](/casos/urbex/06-interior-escalera.jpg)

*25/11 · Un interior recorrido con la linterna.*

Dónde ubicar esos interiores también fue un problema. Flotando sobre el mapa, las ventanas mostraban vacío y desde afuera se veían las piezas en el aire. Pasaron bajo el terreno, envueltos en una bruma gris, con un árbol detrás de las ventanas para que haya un afuera.

### La oscuridad como diseño

El edificio no tiene corriente. Decidí que no hubiera luces propias: bombillas muertas, un spot gris suave por ventana y la linterna. La luz ambiente sube con la altura, desde un hall casi negro hasta pisos más claros.

![Pasillo oscuro con graffiti y la linterna iluminando una superficie](/casos/urbex/07-pasillo-sin-corriente.jpg)

*25/11 · Un pasillo sin corriente.*

El realismo necesitó correcciones invisibles. El sol, muy bajo en el horizonte, se filtraba por las paredes finas y ahora se anula adentro. El haz de la linterna se atenúa cerca de las superficies para no quemar la imagen. Al entrar, la pantalla permanece en negro hasta que los cuadros se estabilizan, para que la carga no se sienta como un corte brusco.

![La linterna ilumina un portero eléctrico sobre una pared con graffiti](/casos/urbex/08-portero-electrico.jpg)

*25/11 · La linterna decide qué se ve.*

### Un ascensor para quien observa

Partiendo de mi plano a mano y de referencias de ascensores enjaulados, diseñé un edificio de 10 pisos con un minijuego opcional. En el piso 1, a una caja de fusibles le falta uno. Está en el descanso del piso 2. Al colocarlo vuelve la luz y se puede llamar la cabina, trabada en el 3.

Funcionan los pisos 1, 2 y 10; los botones restantes están rotos y suenan muertos. El ascensor recompensa la observación y evita que alguien suba diez pisos dos veces.

Hacerlo andar tuvo una trampa física: en el arranque suave, el piso de la cabina se metía dentro del jugador y lo hacía caer. El controlador ignoraba movimientos menores a 1 mm. Se corrigió ese umbral durante el viaje.

### La escala se siente

En VR todo parecía unos 0,5 m más chico. La altura interior medía 2,90 m, correcta; la lectura de los ojos, 2,27 m, no. La hipótesis es un error en la altura del piso de SteamVR. En lugar de agrandar la geometría se sumó un ajuste de altura. Las puertas, que se habían escalado para compensar, quedaron enormes y todavía falta decidir su tamaño.

## Las manos, los objetos y la compañía

La base de interacción es Hurricane VR sobre OpenXR, sin mezclarlo con XR Interaction Toolkit, porque ambos sistemas juntos no funcionaban. Da manos con física, puertas y espacios de inventario. La cámara va en la cadera derecha y la linterna en la izquierda: se agarran y el gatillo las usa.

Toda mecánica tiene que funcionar también en PC. La acción de la mano pasa a una tecla, y la cámara y la linterna son los mismos objetos que en VR. Esto además permite probar los niveles sin casco.

### La cámara

Una foto cuenta si el objetivo está en cuadro, a la distancia correcta, ocupa lo suficiente de la imagen y no está tapado. Los objetos chicos tienen umbrales propios. Se resuelve con datos de la escena, sin visión por computadora.

Tiene forma de cámara estilo Lomo, con visor en vivo atrás, y graba clips de hasta 10 segundos sin audio. El feedback no usa texto: iconos, un trofeo y 20 puntos que no salen en las fotos.

Para el video me inspiré en *Content Warning*. Y pasa lo mismo que con las fotos: tengo una cámara, la uso y termino filmando cualquier cosa, desde mis manos hasta el pasto. Quien juegue puede hacer lo mismo.

![Figura de un pato sobre un tambor rojo, entre cajas y contenedores](/casos/urbex/09-pato.jpg)

*24/10 · Un pato, visto por la cámara.*

### Las puertas

Fijé una puerta de referencia: se agarra una manija, se gira y recién entonces se mueve la hoja, con sonido. Todas las demás deben comportarse igual. Una herramienta convierte otros modelos y les copia las manijas; para las puertas sin manija existe una variante en la que se tira de la hoja.

Llegar ahí exigió resolver manijas flotando, una manija fantasma incrustada en el modelo, piezas que chocaban entre sí y trababan la puerta, y una puerta que empezaba entreabierta por la pared.

### El perro

Sumé un pastor alemán con comportamientos aleatorios. Con él, el juego dejó de sentirse como un recorrido vacío: el mundo reaccionaba a la presencia. Sigue al jugador, pasea, descansa, jadea y gime si no puede alcanzarlo. Se lo puede saludar apoyando la mano.

No entra a los edificios. Espera afuera y cada tanto se lo oye de lejos, así el interior conserva su soledad sin borrar el vínculo.

![Pastor alemán en una explanada frente a un edificio](/casos/urbex/10-perro.jpg)

*25/11 · El perro.*

## El día que la interfaz se vio en un solo ojo

Con OpenXR en *Single Pass Instanced*, los menús con Canvas y los textos aparecían en un solo ojo y se deformaban al mover la cabeza. Los modelos y sprites comunes se veían bien. Ajustar shaders y otras correcciones no lo resolvió.

Pasar a *Multi Pass* arreglaba la imagen, pero costaba rendimiento: el hilo de render ya usaba unos 12 de los 13,9 ms disponibles a 72 Hz. La solución fue cambiar la interfaz. Menús y HUD pasaron a sprites con colliders, sin Canvas, y el proyecto volvió a *Single Pass Instanced*.

El cambio tuvo un costo: las páginas de ayuda y ajustes, que dependían de texto, se descartaron. El láser necesitó una geometría que se viera bien con ambos ojos. El texto dentro del mundo se dibuja aparte y se muestra sobre una superficie. Más tarde, el menú apareció blanco y teñido por la niebla; hubo que corregir su shader y dibujar la interfaz después de ese efecto.

En VR, la interfaz también depende del hardware. El botón de menú abre el panel de SteamVR y nunca llega al juego, así que la pausa pasó a X o Y en la mano izquierda. Detener el tiempo congelaba las manos físicas, por eso la pausa frena movimiento y audio sin parar el mundo. El menú principal es un espacio 3D, con Half-Life: Alyx como referencia.

## Lo que cuesta un cuadro

El objetivo es sostener 72 Hz en Quest vía SteamVR. En este proyecto, el costo principal viene de las capas de hojas y pasto y de las sombras, más que de la cantidad de triángulos.

| Decisión | Motivo o efecto |
| --- | --- |
| *Single Pass Instanced* | Aliviar el hilo de render |
| Solo bloom y MSAA 4x | Limitar el postproceso; MSAA puede bajar si hay tirones |
| Texturas de naturaleza con tope de 2048 o 1024 px | La memoria en el editor bajó de unos 2,4 a 1,1 GB |
| Pasto hasta 70 m | Menos apariciones bruscas; su costo falta medirlo |
| Interiores sin luces propias | Coherencia con la ambientación y menor costo |
| Luces parpadeantes sin sombras | Una luz con sombras es cara en VR |

Una escena de prueba dio unos 72 fps estables. Eso no valida el juego completo: falta medir cada zona e investigar tirones. El plan es comparar un ajuste por vez con un registro de caídas de rendimiento. Los cambios que afectan la imagen se consultan antes.

## Herramientas para construir el mundo

Parte grande del trabajo no se ve como pantalla ni como nivel: son herramientas. Mi principio es extender una herramienta en lugar de colocar un objeto suelto, con flujos de dibujar y arrastrar.

### Arquitectura modular

Para explorar formas brutalistas sin pedir un edificio nuevo cada vez, hay un kit de 115 piezas generadas por código. Usa módulos de 4 m y pisos de 3,2 m. Al regenerarlo, las piezas ya colocadas conservan sus referencias. Otras herramientas resuelven interiores, plataformas con textura a escala real y barandas que siguen un trazado.

### Vegetación a mano

Elegí pintar la vegetación para controlar el realismo. La herramienta de Unity no permitía pintar una mezcla en una pasada. El pincel propio usa recetas de pasto, flores, arbustos y árboles. Repintar da resultados estables, borrar deshace con precisión y los árboles respetan una separación mínima.

![Sendero en un bosque con flores y vegetación en primer plano](/casos/urbex/11-sendero.jpg)

*24/10 · Sendero y vegetación.*

### Graffiti que dobla una esquina

Pedí un graffiti barato, en cualquier superficie, capaz de rodear una columna. En vez de proyectores usa mallas, un atlas y un material: 5,3 MB frente a 12,3 MB de los originales. El decal recorre los triángulos vecinos, como una etiqueta que se adapta. En un pilar, el área aplicada fue de 7,52 m² frente a 7,53 m² del rectángulo plano.

![Graffiti que sigue las caras de una columna](/casos/urbex/12-graffiti-columna.jpg)

*18/10 · Graffiti sobre una columna.*

El primer clic sobre un edificio de 123 mil triángulos tardaba 11 segundos. La primera sospecha era errónea. Al medir cada etapa apareció una estructura de búsqueda con colisiones; corregirla bajó el tiempo a 51 ms.

Los decals de óxido, grietas y humedad tuvieron otro fallo: de lejos parecían cuadrados brillantes. Los materiales sumaban el reflejo del cielo incluso donde debían ser transparentes. La corrección se volvió una regla para los materiales nuevos.

### Atmósfera y registro

También hay niebla de altura en dos capas, sistemas de ambiente y un director de cámaras para tráileres de progreso. Los paquetes externos se adaptan al proyecto: se reorganizan, se convierten materiales y se revisa su costo antes de usarlos. Parte llega convertida desde Unreal. El arte de terceros queda fuera del repositorio, que es privado.

## Dónde está hoy

En VR probé el saludo al perro, los interiores y los menús. En PC se verificaron portales, puertas, ascensor y fusible, y el recorrido del edificio soviético.

Falta probar en VR el salto, los fundidos, la niebla, las puertas sin manija, los botones del ascensor, el agarre del fusible y los botones de la cámara. También falta completar los objetivos: hay 7 modelos para 20, generados con IA. La voz del personaje usa texto a voz de forma provisoria.

Sigo evaluando si el recorrido será libre o con zonas desbloqueables, cómo serán sus transiciones y qué tono general tendrá. Son decisiones que se toman con el juego puesto: caminándolo.
