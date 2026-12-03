# All-RX Pharma: un mod de drogas para Cyberpunk 2077

<p class="rx-warning"><strong>Advertencia +18.</strong> Este mod incluye referencias a sustancias y experiencias con drogas. Su propósito es recreativo y narrativo dentro del universo de Cyberpunk 2077: no busca promover, alentar ni glorificar el consumo en la vida real. Los elementos son ficticios.</p>

![All-RX Pharma, desde 2020](/otros/all-rx/logo.webp)

Drogas con marca y tienda propias. Todo lo bueno se paga. All-RX nace de Cyberpunk 2020, el juego de rol: había poco escrito sobre la marca, pero con el nombre me bastó para armarle un universo. Los nombres son todos a propósito.

## La idea

Todo empezó con esta nota: *"una droga que te cure 100% pero a los pocos segundos te meta en estado alcohólico"*. Y que ese estado durara tanto que hubiera que sacarlo con otra droga, aunque te arruinara la visión.

<div class="cy-board">
<p class="cy-bar"><span>All-RX // Ideación</span><span>Referencias del juego</span></p>
<ul>
<li><p class="cy-ref">Droga de combate</p><p class="cy-name">BlackLace</p><p>Más armadura, daño y crítico. Resta 50 % de la vida máxima. 300 s.</p></li>
<li><p class="cy-ref">Inhalador</p><p class="cy-name">MaxDoc</p><p>Cura al instante.</p><code>FirstAidWhiffV0 · V1 · V2</code></li>
<li><p class="cy-ref">Inyector</p><p class="cy-name">Bounce Back</p><p>Cura al instante y sigue regenerando.</p></li>
<li><p class="cy-ref">Alcohol</p><p class="cy-name">Donaghy's</p><p>Resta 20 % de velocidad y 50 % de precisión. 30 s.</p><code>GoodQualityAlcohol1</code></li>
</ul>
</div>

## Lo que da y lo que cobra

<div class="rx-products">
<div class="rx-product rx-soma">
<img src="/otros/all-rx/soma.webp" alt="Inhalador All-RX Soma">
<h3>All-RX Soma</h3>
<p>Inhalador · En combate</p>
<p class="rx-name"><strong>El nombre:</strong> bebida ritual de la tradición védica y, en <em>Un mundo feliz</em>, de Aldous Huxley, la droga de la euforia y el conformismo.</p>
<dl><dt>Da</dt><dd>Restaura 200 de vida al instante, sigue regenerando 20 s y suma 60 de armadura por 120 s.</dd><dt>Además</dt><dd>Quita los efectos secundarios de las otras sustancias.</dd><dt>Cobra</dt><dd>Mareo, alucinaciones y manejo de armas más lento.</dd></dl>
<p class="rx-video"><a href="https://youtu.be/_qLIgpzYcbQ" target="_blank" rel="noopener noreferrer" aria-label="Video de All-RX Soma en YouTube"><span aria-hidden="true">▶</span> Video en YouTube ↗</a></p>
</div>
<div class="rx-product rx-endo">
<img src="/otros/all-rx/endorph.webp" alt="Dosificador de Synth Endorphin">
<h3>Synth Endorphin</h3>
<p>Antes del combate · 100 s</p>
<p class="rx-name"><strong>El nombre:</strong> las endorfinas son sustancias que produce el cuerpo, sobre todo en el cerebro y el sistema nervioso, para aliviar el dolor y generar bienestar.</p>
<dl><dt>Da</dt><dd>Más velocidad, daño, armadura y vida.</dd><dt>Cobra</dt><dd>Sobrecarga sensorial. Se quita con All-RX Soma.</dd></dl>
<p class="rx-video"><a href="https://www.youtube.com/watch?v=BcwbP36in3c" target="_blank" rel="noopener noreferrer" aria-label="Video de Synth Endorphin en YouTube"><span aria-hidden="true">▶</span> Video en YouTube ↗</a></p>
</div>
<div class="rx-product rx-scn">
<img src="/otros/all-rx/blocker.webp" alt="Caja de cápsulas SCN11A Blocker">
<h3>SCN11A Blocker</h3>
<p>En zona segura · 120 s</p>
<p class="rx-name"><strong>El nombre:</strong> SCN11A es un gen real, relacionado con la percepción del dolor.</p>
<dl><dt>Da</dt><dd>Invulnerabilidad temporal y más velocidad.</dd><dt>Cobra</dt><dd>Resta 80 % de la vida máxima, con glitches visuales, chispas y una percepción bastante molesta. Se quita con All-RX Soma.</dd></dl>
<div class="rx-tip"><p class="rx-tip-title">Pro tip: god mode</p><p>No te pueden matar, aunque pierdas el 80 % de la vida: sos una esponja de balas. <strong>Ojo:</strong> si el efecto se termina mientras te disparan, podés morir. La vida y la armadura tardan unos segundos en volver.</p></div>
<p class="rx-video"><a href="https://youtu.be/z_xPagS3soU" target="_blank" rel="noopener noreferrer" aria-label="Video de SCN11A Blocker en YouTube"><span aria-hidden="true">▶</span> Video en YouTube ↗</a></p>
</div>
</div>

![Lámina original de All-RX, en inglés, con los tres productos](/otros/all-rx/lamina.webp)

## La tienda

All-RX tiene su local virtual dentro del juego, hecho para Virtual Atelier. Para entrar, hay que tenerlo instalado. Las tres drogas también se consiguen en tiendas del juego.

![Banner de la tienda virtual de All-RX: logo, productos y el lema "57 years serving Night City"](/otros/all-rx/tienda.webp)

## Para nerds

Lo nuevo para mí fue aplicar efectos reales al personaje: ningún ítem del juego lo hacía. Las ilustraciones del atlas las generé con IA; el resto, no. Al inhalador de curación del juego le cambié los materiales, así que además tiene neón.

<details>
<summary>Cómo está hecho</summary>

Herramientas: WolvenKit, TweakXL, ArchiveXL y redscript.

### Efectos sobre el personaje

- El Soma encadena los estados de borrachera, drogado y envenenado del juego a la curación.
- Cada droga tiene sus efectos visuales: `soulkiller` en el Soma, `perk_edgerunner` en el Endorph y `status_electrocuted` en el SCN11A.

### Armadura en dos paquetes

Para que el Soma sumara 60 de armadura, un solo modificador no alcanzaba: cambiar el valor o duplicar la línea no funcionaba. La solución fue armar dos paquetes lógicos de 30.

### Invulnerabilidad

El SCN11A Blocker combina `IsInvulnerable`, el doble de velocidad máxima y 80 % menos de vida.

### Dónde se consigue

El Synth Endorphin se vende en farmacias, tiendas de chatarra, el mercado negro y un dealer. La tienda virtual está programada en redscript.

</details>
