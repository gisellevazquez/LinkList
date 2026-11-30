# Lenguazo: practicar Prácticas del Lenguaje jugando

**2026 · App web para practicar con lecciones cortas, racha, XP y un camino que se desbloquea.** Es la primera app de una familia escolar y la base técnica de Golmática.

![Michi, la mascota de Lenguazo: un gato naranja que saluda](/otros/lenguazo/saludo.webp)

## Qué es

Lenguazo es una app para practicar Prácticas del Lenguaje de 1.er año con la dinámica de un juego de idiomas: lecciones cortas, corazones, racha, meta diaria, XP, tabla semanal y un camino que se desbloquea en orden. El contenido sale de los cuadernillos "Sintaxis 1" y "Clases de palabras" (2026): 20 temas y 260 ejercicios.

Cada error muestra la regla en una línea, con la terminología del cuadernillo (SES, PVS, MD, MI, OD, OI, circunstanciales).

## Cómo se juega

- **Lección:** 8 ejercicios mezclados de un tema. Da 10 XP, y 5 más si no hubo errores.
- **Camino:** cada unidad tiene el suyo, con 3 lecciones por nodo.
- **Corazones:** son 5, cada error resta uno y se recarga uno cada 30 minutos. Sin corazones no se arrancan lecciones nuevas, pero el **Repaso** de los propios errores siempre está abierto y devuelve uno.
- **Meta diaria:** de 10, 20, 30 o 50 XP, a elección.
- **Racha:** días seguidos con al menos una lección, con un congelador por semana (hasta 2) que se usa solo.

## Seis formatos de ejercicio

| Formato | Qué se hace |
|---|---|
| Opción múltiple | Elegir la respuesta |
| Verdadero o falso | Juzgar una afirmación |
| Tocá las palabras | Tocar en la oración el sujeto o el objeto directo |
| Unir pares | Unir cada palabra con su clase |
| Completar | Completar con un banco de palabras |
| Escribir | Escribir la respuesta, por ejemplo un pronombre |

## Mascota y estética

La mascota es Michi, un gato naranja con 7 poses que generé con Google Flow. La paleta es violeta, naranja y amarillo, con botones "de juego" que se hunden al tocarlos. Los sonidos se sintetizan en el navegador, sin archivos de audio.

![Michi festejando](/otros/lenguazo/festejo.webp) ![Michi pensando](/otros/lenguazo/pensando.webp) ![Michi con un trofeo](/otros/lenguazo/trofeo.webp)

## El contenido se revisa antes de usarse

Cada ejercicio tiene un estado: **borrador** (escrito con IA, ya se usa), **pendiente** (generado, no se usa hasta aprobarlo), **aprobado** o **descartado**. Un panel de revisión protegido con PIN permite a los adultos aprobar, descartar o editar.

Los ejercicios nuevos los genera Claude si hay una clave de API, o una plantilla local a partir de una lista de palabras si no la hay. La app funciona igual sin cuenta de IA.

## Decisiones técnicas

Elegí yo la base y acepté las recomendaciones de Claude para el resto.

- **Next.js 15, React 19 y Tailwind 4:** la elegí yo, y es la misma base que después usé en Golmática.
- **Postgres con Drizzle:** lo decidió Claude. Descartó Prisma porque su CLI descarga motores binarios que el entorno de desarrollo no podía bajar. Drizzle es JavaScript puro y sus migraciones son SQL plano.
- **Auth.js** con usuario y contraseña y sesión JWT: lo eligió Claude.
- **Supabase y Vercel**, gratis para este uso: Claude me los recomendó y yo acepté. Un despertador diario evita que Supabase pause el proyecto por inactividad.

## Qué quedó fuera de la primera versión

Audio y reconocimiento de voz, notificaciones, amigos y chat, ligas con ascenso y descenso, tienda y monedas, y un panel de padres con estadísticas. Tampoco hay todavía una mascota 3D animada: hoy son imágenes 2D.
