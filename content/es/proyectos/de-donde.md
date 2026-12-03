# ¿De dónde viene la energía en Argentina?

**2026 · Una web, en español e inglés, que explica en palabras simples de dónde viene la electricidad que se usa ahora en Argentina, con datos públicos de CAMMESA en vivo.**

**[Abrir la web →](https://gisellevazquez.github.io/where-argentina-energy-comes-from/)**

[Ver el código en GitHub](https://github.com/gisellevazquez/where-argentina-energy-comes-from)

![Pantalla principal de la web: de dónde sale la mayor parte de la electricidad en el momento de la captura, con una barra por fuente](/otros/de-donde/portada.webp)

## Cómo empezó

¿De dónde viene la electricidad que usamos en Argentina? ¿Cuánto se produce? ¿Dónde? ¿Qué pasa cuando aumenta el consumo?

Normalmente no haría algo así, jaja. Pero últimamente, por mi trabajo, me resulta bastante más familiar meterme a leer datos que antes probablemente hubiera pasado de largo.

Casi de casualidad, me encontré con el GitHub de un colega del mundo del modding. Había publicado un proyecto sobre de dónde viene la energía de su país. Me puse a explorarlo y terminé pensando: ¿por qué no hacer algo parecido para Argentina?

## Qué faltaba

Estuve mirando algunos proyectos locales que ya existen. Algunos están muy orientados a precios, otros tienen un enfoque bastante más técnico.

Y pensé que hay lugar para otra cosa. Algo para quienes simplemente tienen curiosidad y quieren entender de dónde viene la energía que consumimos, qué fuentes se utilizan, dónde se genera y cómo funciona todo esto, sin tener que navegar una catarata de datos.

Porque hay algo que siempre me llamó la atención: la lectura fácil sigue siendo un problema enorme cuando hablamos de información pública.

Y no, no es que seamos tontos ni que necesitemos que nos expliquen todo con peras y manzanas. Simplemente nuestro foco está en otro lado. No vivimos pensando en términos de megawatts, generación térmica o demanda energética. Pero eso no significa que no nos interese saber qué está pasando.

Muchas veces nos presentan la información como si todos tuviéramos que tener conocimientos técnicos para poder interpretarla. Y después nos preguntamos por qué nadie sabe nada.

## Qué hice

Me puse a experimentar y terminé construyendo esto, con ayuda de Claude y datos públicos de CAMMESA.

La idea fue trabajar en distintos niveles de lectura: explicaciones sencillas para entender qué estamos viendo, pero sin perder la información técnica para quien quiera profundizar.

También incorporé una versión en inglés, pensando en que estos datos pueden interesarle a personas fuera de Argentina, y una conversión a dólares basada en la cotización de referencia del BCRA.

![Gráfico de dona y tabla con lo que produce la electricidad, fuente por fuente](/otros/de-donde/fuentes.webp)

## Decisiones de diseño

- **Un dato que falta no es cero.** Se muestra como "sin dato". Un 0 que informa la fuente sí se muestra como 0.
- **Cada bloque responde una sola pregunta** y dice de qué fecha y hora es su dato. Todos los gráficos tienen su versión en texto o en tabla.
- **Decir lo que los datos no pueden decir.** "Renovables" junta solar, eólica y otras porque la fuente no las separa. Los tramos entre regiones no indican hacia dónde va la energía. El mapa usa los límites provinciales reales, pero la zona de GBA es aproximada.

Es un sitio sin dependencias, sin cookies y sin servidor propio: cada visitante pide los datos en vivo desde su navegador. Funciona primero para el celular, respeta la preferencia de movimiento reducido y tiene modo noche.

![Mapa de Argentina por regiones eléctricas, con los tramos entre ellas](/otros/de-donde/mapa.webp)

![Curva de electricidad usada a lo largo del día, comparada con días anteriores y con la previsión de CAMMESA](/otros/de-donde/demanda.webp)

## Proyecto independiente

No es oficial y no tiene vínculo con CAMMESA ni con el BCRA. Usa datos de CAMMESA (demanda, generación, regiones y costo de producir), la cotización de referencia del BCRA y los límites provinciales de Natural Earth.

Dieron ideas, sin copiar su código, diseño ni textos: [woher-kommt-der-strom](https://github.com/rfuzzo/woher-kommt-der-strom), [monitor-energia](https://github.com/ControlVegetal/monitor-energia) y [holadelej.hu](https://holadelej.hu/en/).

Es un proyecto personal, pero también una de esas cosas que me gusta hacer: encontrar información que ya existe y pensar cómo podríamos acercarla un poco más a las personas.
