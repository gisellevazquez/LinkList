# Cyphire: ciberware de ojos para Cyberpunk 2077

![Cyphire](/otros/cyphire/logo.svg)

Un mod de Cyberpunk 2077 con marca propia. Cyphire es una vieja marca del lore de Cyberpunk 2020, el juego de rol, y la retomé con un ojo para francotiradores, pensado como una versión "pro" de los Kiroshi. Si fuera una cámara, sería la GoPro de quienes saltan en paracaídas.

**[Abrir en Nexus Mods ↗](https://www.nexusmods.com/cyberpunk2077/mods/14345)**

![Lámina de productos de Cyphire: SniperVision, Eyewear y Cyphire Sniper](/otros/cyphire/productos.webp)

## Pensado desde la mira

El diseño de los ojos parte del punto de vista de quien juega como francotirador. Hasta el HUD se parece al apuntado de un arma.

Cada mejora responde a algo de esa forma de jugar:

- **Daño a la cabeza y crítico:** son la base para disparar de lejos.
- **Velocidad de recarga:** las armas de largo alcance suelen ser más lentas para recargar.
- **Te ven menos:** a quienes juegan con francotirador les suele costar ocultarse de cerca.

## Cómo lo ideé

Yo ideé cómo funcionan los ojos. Antes de programar, armé un tablero con lo que quería sumar y de dónde tomar referencia. Y fui más allá del juego original: el zoom llega a 13x, mientras que los mejores ojos del juego llegan a 10x.

<div class="cy-board">
<p class="cy-bar"><span>Cyphire // Ideación</span><span>Objetivos: UI propia y más zoom</span></p>
<ul>
<li><p class="cy-ref">Referencia: Kiroshi Clairvoyant</p><p class="cy-name">Resaltar enemigos</p><dl><div><dt>Idea</dt><dd>9 a 15 m, durante 30 s</dd></div><div class="cy-final"><dt>En el mod</dt><dd>8 a 18 m</dd></div></dl><code>KiroshiHighlightEffector</code></li>
<li><p class="cy-ref">Referencia: Kiroshi básicas</p><p class="cy-name">Zoom al escanear</p><dl><div><dt>Idea</dt><dd>6x a 12x</dd></div><div class="cy-final"><dt>En el mod</dt><dd>3x a 13x</dd></div></dl><code>BaseStats.KiroshiMaxZoomLevel</code></li>
<li><p class="cy-ref">Referencia: Kiroshi Doomsayer</p><p class="cy-name">Resaltar explosivos y trampas</p><dl><div><dt>Idea</dt><dd>Cerca de la mira, 4 a 12 m</dd></div><div class="cy-final"><dt>En el mod</dt><dd>Cerca de la mira, 8 a 18 m</dd></div></dl></li>
<li><p class="cy-ref">Referencia: Kiroshi básicas</p><p class="cy-name">Menor detección de cámaras</p><dl><div><dt>Idea</dt><dd>10 a 20 % más lenta</dd></div><div class="cy-final"><dt>En el mod</dt><dd>5 a 20 % más lenta</dd></div></dl><code>BaseStats.CameraDetectionSpeedReduction</code></li>
<li><p class="cy-ref">Atributo Cool</p><p class="cy-name">Daño crítico</p><dl><div class="cy-final"><dt>Idea y mod</dt><dd>Cool Attuned</dd></div></dl></li>
</ul>
</div>

## Cyphire Sniper

El resultado: variantes de Tier 1 a Tier 5++ Iconic.

![Lámina de Cyphire Sniper: render del ojo, funciones y sus cinco variantes](/otros/cyphire/sniper.webp)

## SniperVision

Dos versiones del escáner. Se instala una sola.

- **Sniper:** HUD minimalista y tinte NoirVision.
- **Precision:** HUD pensado para apuntar y tinte azul.

### El HUD

![Diseño del HUD Sniper Division: mira con retícula, logo de Cyphire y elementos de interfaz](/otros/cyphire/hud-sniper.svg)

![Diseño del HUD Precision Division: mira circular, logo de Cyphire y elementos de interfaz](/otros/cyphire/hud-precision.svg)

### En el juego

![Lámina de SniperVision: capturas de los dos escáneres dentro del juego y una publicidad de la marca](/otros/cyphire/snipervision.webp)

## Sin publicar

Dos cosas que hice y nunca publiqué.

La primera es **Eyewear**: 39 diseños en las líneas Glow, Band y Hexa.

![Cuatro diseños de Eyewear en primer plano: celeste, naranja con hexágonos, ámbar y rojo](/otros/cyphire/eyewear.webp)

La segunda es una **versión neón** de esos diseños, que hice en 2026.

![Ojos de neón turquesa](/otros/cyphire/neon-2.webp) ![Ojos de neón rosa con líneas geométricas](/otros/cyphire/neon-3.webp) ![Ojos de neón ámbar](/otros/cyphire/neon-4.webp) ![Ojos de neón violeta](/otros/cyphire/neon-6.webp) ![Ojos de neón rojo](/otros/cyphire/neon-8.webp)

## Para nerds

Todo el YAML lo escribí sin IA. El ícono del atlas, el ojo amarillo y blanco, lo generé con IA. Fue mi primer mod de este tipo, y me enseñó un colega de Chile.

<details>
<summary>Cómo está hecho</summary>

Herramientas: WolvenKit, TweakXL y ArchiveXL.

### Un molde, once niveles

El ojo es un solo registro de TweakXL con plantilla. Una lista de once niveles, de `Common` a `LegendaryPlusPlus`, define alcance, zoom, detección, duración, costo de humanidad y próxima mejora. Esa lista se declara una vez con un ancla de YAML (`&CyphireAllLogic`) y la reutilizan los efectos.

| Nivel | Alcance | Zoom | Detección de cámaras | Humanidad |
|---|---|---|---|---|
| Tier 1 | 8 m | 3x | -5 % | 8 |
| Tier 2 | 10 m | 4x | -10 % | 8 |
| Tier 3 | 12 m | 6x | -12 % | 9 |
| Tier 4 | 14 m | 8x | -15 % | 10 |
| Tier 5 | 16 m | 10x | -18 % | 12 |
| Tier 5++ | 18 m | 13x | -20 % | 15 |

### La cadena del resaltado

Al equipar el ojo se aplica un efecto de estado que activa `KiroshiHighlightEffector`. Solo se dispara si se cumplen dos condiciones: estar escaneando y que no haya un enfriamiento activo.

- **Enemigos:** busca en todo el campo de visión.
- **Dispositivos y explosivos:** busca lo visible, cerca de la mira.

### Integrado al juego

- Se vende en seis ripperdocs, según el nivel de quien juega.
- El precio sale de las curvas de ciberware del juego.
- La versión Tier 5++ es icónica y suma daño a la cabeza según el atributo Cool.
- Nombre y descripción en inglés, alemán, español de España y español de México.
- Ícono propio en su atlas.

### Los escáneres

Reemplazan archivos del juego: el color del modo escaneo (`focus_mode.envparam`) y el HUD (`scanner_hud`). Las dos versiones tocan los mismos archivos, así que se instala una sola.

### De reemplazar a sumar

Los primeros diseños de ojos reemplazaban texturas del juego. La versión neón de 2026 los agrega como opciones nuevas del creador de personajes, con ArchiveXL, una malla emisiva y materiales propios.

</details>

## Lo que más me enorgullece

Era algo que quería hacer de verdad y me salió bien.
