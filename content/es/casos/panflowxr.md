# PanflowXR: probar un instrumento antes de tenerlo

*2026*

**Concebí PanflowXR y dirigí IA para construir su primera etapa: un handpan que se toca en XR, con audio en tiempo real, interfaces espaciales y un editor para sumar instrumentos. Finalista de XRCC.**

[Trailer de PanflowXR](https://youtu.be/lIG07LAGy4Y)

El trailer (1 min) combina imágenes de la interfaz del proyecto con escenas conceptuales generadas con Google Flow. **[Ver el repositorio](https://github.com/gisellevazquez/panflowXR)**

|  |  |
| --- | --- |
| **Mi rol** | Concepto, producto, diseño XR, diseño de sonido, dirección de IA y desarrollo de la primera etapa |
| **Equipo** | Empecé sola; después sumé a Jeswin, a quien encontré por LinkedIn |
| **Plataforma** | Web para visores Meta Quest |
| **Tecnología** | WebXR, Immersive Web SDK de Meta, Three.js, TypeScript, Web Audio, Supabase y GitHub Pages |
| **IA** | Claude, Claude Design y Google Flow (Google Labs) |

## En breve

- **Producto:** transformé una experiencia personal en una propuesta para probar instrumentos antes de comprarlos, pensada como plataforma.
- **XR y audio:** construí la primera etapa de un handpan tocable en el visor, con sonido propio, reverb y ambientes generados por código.
- **Plataforma:** diseñé un editor para mapear instrumentos y probé su carga dinámica con Supabase.

[PanflowXR en vivo](https://gisellevazquez.github.io/panflowXR/)

## La oportunidad

Todo empezó en casa: usé música de handpan para acompañar un momento de ansiedad y pensé en una meditación activa. Cuando vi el precio del instrumento, imaginé una versión digital.

Ahí apareció la pregunta de producto: **¿y si se pudiera probar un instrumento antes de comprarlo?**

El handpan fue el primer caso. La visión es una plataforma por suscripción donde cada empresa pueda subir, mapear y publicar sus instrumentos, también de otros tipos, como los de viento, cada uno con su forma de interacción. Lo desarrollé como prueba de concepto para una hackatón, con el nuevo SDK web de Meta.

## Cómo lo construí

### Cómo dirigí la IA

Construí con Claude: yo definía el producto, probaba, decidía y corregía. En el historial del repositorio, 49 de mis 65 commits registran a Claude como coautor.

Una corrección marcó la forma de trabajo. La carga de instrumentos estaba en una página aparte e indiqué que tenía que vivir dentro del editor de zonas. Desde entonces, Claude debía consultarme antes de tomar decisiones de UX o de arquitectura.

Diseñé la interfaz en Claude Design y generé con Google Flow las imágenes de los ambientes y las escenas del trailer. Llevar la interfaz al navegador de Meta tuvo fricción: costaba sumar algo tan simple como SVG o librerías de íconos online. Implementé una solución, aunque no logré reproducir el diseño como quería y parte de ese trabajo no quedó en la versión final.

### Tocar sin un objeto físico

- **Zonas que siguen al instrumento:** armé la interacción con las manos sobre el Immersive Web SDK, con nueve zonas que acompañan la posición, rotación y escala del handpan.
- **Lo que se ve es lo que se siente:** se activaban dos notas a la vez. Recalibré las nueve zonas y definí radios distintos, en coherencia con el modelo.
- **Tocar rápido:** cada nota se dispara al entrar en su zona. Bajé el intervalo mínimo entre repeticiones de 600 a 150 ms.
- **Rendimiento:** la detección reutiliza vectores creados de antemano en lugar de generar nuevos en cada cuadro.

### Sonido que acompaña

- **Notas:** las grabé desde un handpan virtual (VST) libre y gratuito, con una muestra para cada zona. Como las funciones del VST no viajaban a la aplicación, busqué recrear su sensación de inmersión y control.
- **Motor propio:** usé un contexto de Web Audio independiente del sistema de audio del SDK, para controlar el paso de las notas por la reverb.
- **Reverb:** es de convolución, con la respuesta al impulso generada por código y cuatro ajustes: Room, Hall, Cathedral y Cavern. Reforcé la señal procesada para que el efecto se notara. Quería que tocar se sintiera fácil y bajar la frustración de interactuar con algo que no es físico.
- **Ambientes sin archivos de audio:** lluvia, bosque, océano y viento se sintetizan en tiempo real con ruido, filtros y modulación. Dejé el volumen inicial bajo, en 15%, con un control para ajustarlo.
- **Sonido y lugar:** asocié cada ambiente con una imagen: bosque con lluvia, bosque sin lluvia, playa y desierto con luna.
- **Burbujas:** exploré burbujas que suenan al tocarlas, con muestras de cuencos tibetanos, dos tamaños con sonidos distintos y la misma reverb. Las sumé para que la persona se quedara más tiempo y escuchara el handpan acompañado por otros sonidos. Tras la devolución del jurado, decidí sacarlas: yo no iba a estar en el pitch para defender personalmente ese concepto.

Los entornos que acompañan al sonido, generados con Google Flow, y el skybox propio del modo VR (arriba a la izquierda):

![Skybox del modo VR: una sala curva en tonos rosados con plantas](/casos/panflowxr/entorno-vr.webp)
![Bosque con rayos de sol](/casos/panflowxr/bosque.webp)
![Bosque con lluvia y un arroyo](/casos/panflowxr/lluvia.webp)
![Playa al atardecer con un muelle](/casos/panflowxr/playa.webp)
![Desierto con luna sobre una laguna](/casos/panflowxr/desierto.webp)

### Una interfaz dentro del espacio

- **Sistema visual:** rediseñé los paneles de producto y de configuración, con sus íconos, controles de sonido y botones de cierre.
- **Siempre a mano, sin estorbar:** ubiqué un acceso flotante bajo el handpan, parecido a una etiqueta de precio, que no molesta hasta que la persona lo busca.
- **Que se descubra:** en esta primera etapa se accedía con gestos y pinch. Sumé el botón “Configure Experience” y una pista visible sobre el gesto.
- **Depuración en XR:** resolví la selección con pinch en los paneles, logré que siguieran respondiendo al volver a abrirlos y corregí fallas que congelaban la experiencia.
- **AR y VR:** agregué la elección de modo desde la entrada. Para cambiarlo, la página se recarga con el modo elegido, y el ingreso a XR requiere una acción de la persona.
- **Entorno VR:** empecé con un ambiente minimalista con objetos 3D y después reemplacé esos objetos por un skybox propio de 7096 × 3548 píxeles.

### Del instrumento a la plataforma

- **Un hallazgo de producto:** el editor de zonas nació como herramienta interna. Vi que podía servir para que otras personas mapearan sus instrumentos y lo convertí en parte del recorrido del cliente.
- **Editor:** en mi versión se podía cargar un modelo 3D y audios, elegir el tipo de instrumento, asignar un sonido a cada zona y exportar la configuración.
- **Landing para quien vende:** la reorienté para mostrar el recorrido: subir el modelo, mapear las zonas y abrirlo en XR. Jeswin le sumó después un aire más tecnológico, que me gustó.
- **Supabase:** creé una página de carga y la lectura dinámica de modelos y audios. La retiré de la versión principal para volver a un ingreso de un clic, sin depender de la red. En la etapa final, Jeswin implementó la carga por instrumento con Supabase, que funcionó con varios instrumentos y sus skins.

## Decisiones bajo presión

Trabajé con poco tiempo, en paralelo a mi empleo y con varios roles. Prioricé el producto como un todo antes que el detalle de UI y UX y la documentación. Para mí la experiencia es central, y esta todavía puede mejorar.

También construí una demo de melodías tipo Simon. Tenía un modo libre y otro guiado, con indicadores sobre las zonas y respuesta visual a cada acierto o error. Corregí un bloqueo, pero la experiencia seguía trabándose, la melodía no se reconocía bien y no sonaba como quería. La desactivé. La idea de guiar nota por nota estaba en mi hoja de ruta; en la etapa final, Jeswin desarrolló Learn a song.

## Equipo y cierre

Jeswin desarrolló la grabación: la aislé, la trabajé en local, pulí detalles y la integré a la rama principal. En el sprint final tuvo a su cargo cambios importantes en el editor, la carga de instrumentos, la tienda, el tutorial, Learn a song, la respuesta al tocar y el acabado visual. También participó en la instancia presencial en Berlín.

En el cierre probé la experiencia en VR, reporté fallas y entregué el trailer final en 4K, lo subí a YouTube y sumé las capturas al portal de la hackatón. Como tenía problemas para probar en local, armé un repositorio aparte para publicarlo en GitHub Pages y resolví con Claude cómo compilarlo sin tocar la publicación principal.

## Resultado

PanflowXR quedó entre los finalistas de XRCC. Según la devolución que recibimos, la implementación con IWSDK impresionó a sus jurados. La propuesta para vender instrumentos todavía generaba dudas.
