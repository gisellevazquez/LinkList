# Golmática: caso de portfolio

*2026*

**Golmática es una app para practicar Matemática, al estilo Duolingo y con contexto futbolero argentino.** La hice para chicos de 12 a 13 años que cursan 1.er año. Está publicada y puede seguir creciendo.

<div class="shots">
<img src="/casos/golmatica/01-mapa-torneos.png" alt="El mapa de torneos como una cancha, con la Primera D como punto de partida">
<img src="/casos/golmatica/02-ascenso.png" alt="Pantalla de ascenso de Primera D a Primera C">
</div>

*El mapa de torneos y un ascenso.*

## El problema y para quién

Practicar con un cuadernillo en papel tiene límites: pocos ejercicios, siempre los mismos y sin respuesta inmediata. Los temas que más cuestan son los que más se abandonan. Y las apps genéricas suelen traer ejercicios fijos, que se memorizan, o no siguen el temario ni la notación del docente.

Quienes la usan son chicos de 12 a 13 años, junto a sus compañeros de colegio, desde el celular y a veces con stylus. Alrededor están las familias y el docente, que necesitan saber qué datos se guardan.

Me propuse resolver cuatro cosas:

1. Practicar **el temario del colegio**, con la notación del docente: m.c.m., D.C.M., “:” para dividir, “·” para multiplicar, coma decimal y punto de miles.
2. Que un problema no se repita, salvo a propósito, para que la respuesta no se pueda memorizar.
3. Que den ganas de volver, sin castigar a quien se equivoca.
4. Que sea cuidadosa con menores: pocos datos, sin nombre real y sin foto.

El alcance llega **hasta lo que ya se vio en clase**. La Unidad I cubre divisibilidad, m.c.m. y D.C.M., ecuaciones y su planteo. La Unidad II suma fracciones, decimales y porcentaje. Los cálculos combinados van solo con fracciones, porque así lo marca el cuadernillo.

## Mi rol y el proceso

Me ocupé del diseño de producto, de juego y de experiencia, de la dirección y el procesado del arte, y del desarrollo de frontend y backend con asistencia de IA. Golmática es la segunda app de una familia escolar: la primera es **Lenguazo**, de Prácticas del Lenguaje, y comparten la base.

1. **Analicé el cuadernillo y el temario** para decidir qué entraba y en qué orden, con una skill propia de análisis de temario gamificado.
2. **Validé la idea con un prototipo HTML** antes de construir la app.
3. **La llevé a Next.js** reutilizando la base de Lenguazo.
4. **Sumé el arte en rondas:** primero marcadores hechos en código y después arte propio, de a poco.
5. **Agregué cuentas, base de datos y tabla semanal**, y la publiqué.

Para sostener la calidad usé skills propias de diseño de juego, psicología del jugador, generación de problemas, contexto futbolero y análisis de temario. Convierten mis criterios en reglas que la IA puede aplicar una y otra vez.

## Un tema es un torneo, no una lista de lecciones

Cada tema es un torneo de 3 fechas, con 6 problemas cada una. Ganarlo da un **ascenso**: Primera D, C, B, Primera Nacional, Liga Profesional, Copa Libertadores y Mundial de Clubes. El fútbol argentino ya ofrece una escala de progreso que se entiende sin explicar un sistema de niveles.

### La mezcla de cada fecha

La variedad sostiene la atención. Un comienzo fácil baja la ansiedad y un cierre exigente deja sensación de logro, siguiendo la regla de pico y final de la psicología del jugador. Esto quedó escrito como reglas en el código:

- Empieza con un problema de nivel 1 y termina con el más difícil.
- Nunca repite formato dos veces seguidas.
- Tiene al menos 3 formatos distintos y como máximo 2 de opción múltiple.
- Las revanchas pendientes van al final.

### Siete formatos, distintas habilidades

| Formato | Qué se hace |
| --- | --- |
| Opción múltiple | Elegir la respuesta |
| Escribir | Ingresar un número o una fracción |
| Verdadero o falso | Juzgar una afirmación |
| Ordenar | Armar los pasos de un razonamiento |
| Encontrar el error | Tocar el paso equivocado |
| Unir | Formar pares |
| Recta numérica | Ubicar un valor |

Cuando la respuesta es numérica, la opción múltiple también se puede jugar escribiendo. “Ordenar” y “encontrar el error” entrenan el razonamiento, no solo el resultado.

<div class="shots">
<img src="/casos/golmatica/03-ordenar-pasos.png" alt="Ejercicio de ordenar los pasos de una ecuación">
<img src="/casos/golmatica/04-recta-numerica.png" alt="Ejercicio de ubicar una fracción en la recta numérica">
<img src="/casos/golmatica/05-unir-pares.png" alt="Ejercicio de unir cada número con su criterio de divisibilidad">
</div>

*Ordenar pasos, ubicar en la recta y unir pares.*

## El error es un susto, no un castigo

Al quedarse sin corazones aparece **“¡Nooo! ¡Estamos en la B!”**, una referencia al meme. Es feo a propósito, con chicharra desafinada, hinchada que se desinfla y trombón triste. Pero no castiga de verdad: no se pierde progreso, y la revancha no gasta corazones y devuelve uno.

Descarté perder niveles o progreso. Un descenso real haría abandonar justo a quien más le cuesta. En lugar de la foto original del meme, hay un dibujo de Erling Haaland llorando en pixel art. En las últimas semanas circulaba como meme “chad”. Hacer llorar a un chad es una contradicción que a los chicos les divierte mucho.

### El feedback habla del problema

No todo es “¡Gol!”. Cada problema trae sus propios mensajes de acierto y de error. Un mensaje repetido se vuelve ruido; uno atado al contenido refuerza qué significa el resultado.

- En un problema de m.c.m.: “¡Coincidieron! Dentro de 36 días Juli y Tomi vuelven a cruzarse”.
- En un verdadero o falso con trampa: “¡Te comiste el amague!”.
- Al encontrar el error: “¡Lo cobró el VAR!”.

Los botones siguen la conversación: después de “Patear” pueden decir “Seguir la jugada”, “Entendido, después la revancha” o “Terminar la fecha”.

<div class="shots">
<img src="/casos/golmatica/06-verdadero-falso.png" alt="Ejercicio de verdadero o falso con el mensaje de acierto">
</div>

*Un acierto en verdadero o falso: el mensaje habla de lo que se resolvió.*

### Hábito y competencia real

Se recupera un corazón cada 30 minutos. La racha tiene protectores y se calcula con la hora argentina. Cada lección suma 10 XP, hay 5 extra si sale sin errores y la revancha vale 5.

La tabla semanal se reinicia los lunes a las 0. Decidí que tenga **solo chicos reales, sin bots**. Un ranking con bots asegura que siempre haya alguien, pero infla una competencia que no existe.

## Fútbol con reglas

El fútbol engancha, pero también carga rivalidades fuertes. Definí reglas para que un problema de matemática no termine en pelea en el aula.

- Los clubes reales aparecen **solo por su nombre**, como Boca, River, Racing, Talleres o Newell’s, también en fútbol femenino y Reserva.
- Nunca hay dos rivales clásicos en el mismo problema, y esto se controla por código.
- Los personajes de los problemas son inventados. No se inventan datos de jugadores reales.
- No hay apuestas, violencia, barras ni burlas.
- El fútbol femenino está incluido con naturalidad.

Hice una excepción: el personaje de “¡Estamos en la B!” lleva la camiseta de River en pixel art. Es un meme clásico del fútbol argentino.

## Cuaderno, pixel art y sonido

### Una hoja para hacer las cuentas

Matemática se resuelve con cuentas a mano, y obligar a calcular de memoria en una app es hostil. El botón **“✏️ Hoja”** abre una hoja cuadriculada con lápiz sensible a la presión del stylus, goma, deshacer y hoja nueva. En el celular sube desde abajo y muestra el enunciado arriba. En pantallas de 960 px o más se acopla a la derecha. Es un componente aparte que conserva los trazos, así el dibujo no se borra al tocar las opciones.

<div class="shots">
<img src="/casos/golmatica/07-hoja-celular.png" alt="La hoja cuadriculada abierta en el celular">
<img src="/casos/golmatica/08-hoja-computadora.png" alt="La hoja cuadriculada acoplada a la derecha en la computadora">
</div>

*La hoja en el celular y en la computadora.*

### Una estética con dos capas

El lenguaje visual es **pixel art**: jugadores, 15 avatares de cracks argentinos y de otros países, íconos y fondos de cancha, pizarrón y estadio de noche. Los controles y efectos tienen estilo animé, con la librería Sakuga VFX: rebotes, humo dibujado y onomatopeyas. Las japonesas se cambiaron por ¡PUM!, ¡CLIC!, ¡FIUM!, ¡PLOP!, ¡ZAS! y ¡VAMOS!

Genero los originales y un script (`npm run arte`) los procesa. Quita el fondo de los sprites, los lleva a píxel verdadero, alinea los cuadros por los pies y convierte los avatares a WebP. El arte entra de a poco; lo que todavía no lo tiene sigue con un marcador.

### Sonido, vibración y accesibilidad

- Hay papel picado celeste, blanco y amarillo al ganar, y un destello rojo en la B.
- Si el sistema pide reducir el movimiento, los efectos no se muestran.
- Los sonidos se generan en el navegador: uisfx para la interfaz, y Web Audio propio para el silbato y la hinchada.
- Un solo botón con forma de parlante apaga sonidos y vibración.
- La vibración funciona solo en Android, porque Safari en iPhone no la permite.

## Privacidad de menores

Como la usan chicos, la cuenta guarda lo mínimo: apodo, contraseña protegida, avatar y progreso. Nunca pide el nombre real, y no hay foto ni email. Desde el perfil se puede **borrar la cuenta**, junto con todo su XP.

Queda pendiente explicar con claridad a las familias qué datos se guardan.

## Un generador de problemas, no una lista de ejercicios

Es el centro técnico de Golmática. Cada problema nace de una plantilla, con **números nuevos en cada partida**, y la respuesta la calcula el código: nunca se escribe a mano. La app, el verificador y el prototipo comparten una sola copia del motor.

- **Repetición controlada:** un problema concreto vuelve solo si salió mal, como revancha y una vez, o en el Repaso. La app guarda una huella de los que ya se vieron.
- **Variedad:** cada plantilla da al menos unos 30 problemas distintos.
- **Credibilidad:** los números tienen que ser creíbles en su contexto, y los precios viven en un solo lugar.

### Opciones incorrectas que diagnostican

Las opciones incorrectas salen de **errores típicos**: sumar numeradores y denominadores, resolver de izquierda a derecha, confundir m.c.m. con D.C.M., calcular el descuento y no restarlo, o pasar un término sin cambiar la operación. Ninguna puede ser también correcta. Así, el error elegido muestra qué se está confundiendo.

### Verificar la cuenta y el sentido común

`npm run verificar` comprueba que las respuestas sean correctas, que ningún distractor sea válido, que se cumpla la mezcla y que no haya dos clásicos juntos. También hay pruebas de punta a punta en Chrome con `playwright-core`, apoyadas en atributos `data-*` estables.

El verificador tiene un límite: **no detecta problemas de sentido común**. A mano aparecieron “un 9 que ataja penales” y “un álbum de 30 figuritas”. Por eso se revisa una muestra a mano antes de mostrar algo.

La app muestra estos números: **25 plantillas en 7 formatos** y una verificación de **400 problemas por plantilla**, con cada respuesta recalculada por otro camino y sin errores.

## Arquitectura y decisiones técnicas

La base es Next.js 15 (App Router), React 19, TypeScript y Tailwind 4, igual que Lenguazo, para reutilizar lo aprendido. Tailwind va sin preflight: los estilos del prototipo se conservan en una capa de componentes. Las tipografías son Press Start 2P y Rubik.

### El servidor lleva la cuenta

1. El navegador genera y corrige cada problema.
2. Envía cada jugada al servidor: empezar, responder y terminar.
3. El servidor cuenta respuestas y errores, y calcula XP, corazones, racha y progreso.

Un “fin” sin haber visto la fecha completa no da XP. Las jugadas viajan en cola y se aplica la respuesta más nueva, para que una red lenta en el celular no desordene el estado.

**Decisión asumida:** la corrección ocurre en el navegador para priorizar la fluidez en el celular. El servidor valida igual lo que importa: XP, corazones y racha.

### Cuentas, datos y publicación

| Pieza | Decisión |
| --- | --- |
| Acceso | Auth.js, con apodo, contraseña y JWT |
| Datos | Drizzle ORM, con tablas de usuarios y de eventos de XP |
| Producción | Supabase (Postgres 17), en São Paulo |
| Desarrollo | PGlite local, que no depende de la red |
| Seguridad | RLS activado sin políticas, a propósito: la API pública no accede a las tablas |
| Continuidad | Un cron de Vercel registra actividad lunes y jueves, para que Supabase no pause el proyecto |
| Publicación | GitHub y Vercel: cada cambio en `main` llega a producción en alrededor de un minuto |

Con RLS sin políticas, la protección no depende de escribir bien cada regla de acceso público. La app entra desde el servidor, como dueña de la base, y los secretos quedan fuera del repositorio.

## Dónde está hoy y cómo puede crecer

Golmática está publicada, con cuentas y tabla semanal. Estas son las líneas para seguir:

- Sumar más sprites, avatares e íconos propios; falta el arco.
- Informar a las familias qué datos se guardan.
- Ampliar el temario cuando el colegio llegue a la Unidad III.
