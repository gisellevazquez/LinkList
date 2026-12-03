# Modding y documentación

Proyectos de modding y documentación de 2021 a 2023.

<h2 id="dixon-crossbows">Dixon Crossbows: mod de armas para Cyberpunk 2077</h2>

**Rol:** diseño de producto, investigación técnica, desarrollo de assets para juegos, configuración en YAML e ingeniería inversa.

![Dixon Crossbows: portada](/otros/dixon-crossbows/slide-16-9-18.webp)

Este proyecto es un proceso de diseño y desarrollo de punta a punta de un nuevo mod funcional de armas para Cyberpunk 2077. Más allá de mi rol habitual como diseñadora de producto, usé varios sombreros: combiné diseño visual, de interacción y narrativo con una ejecución técnica profunda.

### Qué hice

- **Diseño del arma y de la experiencia de juego:** diseñé mecánicas pensadas para distintos estilos de juego (táctico, sigilo y supervivencia), cuidando el equilibrio y la inmersión.
- **Investigación técnica e ingeniería inversa:** analicé los sistemas del juego para crear nuevas entidades de arma y proyectil, e integré comportamientos que el juego no trae, como proyectiles recuperables (similares a los cuchillos arrojadizos).
- **Configuración YAML avanzada:** desarrollé configuraciones propias para ítems nuevos, ampliando las capacidades originales del juego.
- **Integración de assets 3D:** adapté y optimicé mallas externas para el pipeline del juego, resolviendo los problemas que implicaba que las ballestas no formaran parte de la biblioteca original.
- **Pruebas con la comunidad e iteración:** publiqué versiones tempranas en Nexus Mods, recogí feedback de jugadores e iteré para mejorar la jugabilidad y el rendimiento técnico.

### Resultado

Un mod totalmente funcional que respeta el lore de Cyberpunk y ofrece una opción realista y táctica para quienes prefieren una experiencia nómade y analógica, sin perder la estética futurista de Night City.

![Dixon Crossbows, imagen 1](/otros/dixon-crossbows/slide-16-9-19.webp)

![Dixon Crossbows, imagen 2](/otros/dixon-crossbows/slide-16-9-20.webp)

![Dixon Crossbows, imagen 3](/otros/dixon-crossbows/slide-16-9-21.webp)

![Dixon Crossbows, imagen 4](/otros/dixon-crossbows/slide-16-9-22.webp)

![Dixon Crossbows, imagen 5](/otros/dixon-crossbows/slide-16-9-23.webp)

![Dixon Crossbows, imagen 6](/otros/dixon-crossbows/slide-16-9-24.webp)

![Dixon Crossbows, imagen 7](/otros/dixon-crossbows/slide-16-9-25.webp)

![Dixon Crossbows, imagen 8](/otros/dixon-crossbows/slide-16-9-26.webp)

![Dixon Crossbows, imagen 9](/otros/dixon-crossbows/slide-16-9-27.webp)

![Dixon Crossbows, imagen 10](/otros/dixon-crossbows/slide-16-9-28.webp)

![Dixon Crossbows, imagen 11](/otros/dixon-crossbows/slide-16-9-29.webp)

![Dixon Crossbows, imagen 12](/otros/dixon-crossbows/slide-16-9-30.webp)

### Para nerds

<details>
<summary>Ver el detalle técnico</summary>

**Stack**

- **WolvenKit:** proyecto, empaquetado y recursos del juego.
- **TweakXL:** registros en YAML (`r6/tweaks`).
- **ArchiveXL:** alta de la factory y de los textos (`.archive.xl`).
- **Blender:** mallas y animaciones en glTF.

**Armas**

| | Dixon Smart | Dixon Sovereign |
|---|---|---|
| Registro base | `Items.Base_Zhuo` | `Items.Preset_Igla_Default` |
| Proyectil | `arrow_projectile`, guiado | `sovereign_arrow`, entidad y malla propias |
| Sonido reasignado | `w_cyb_mantis` | `wea_set_special_plasma_cutter` |
| Malla principal | 70.911 triángulos | 24.023 triángulos |

**Cadena de disparo**

El arma apunta a un paquete de ataque propio, que reemplaza la bala por un proyectil:

`rangedAttacks → RangedAttackPackage → RangedAttack → Attack_Projectile → projectileTemplateName`

**Balance de la Smart**

- Velocidad y gravedad del proyectil en 2, alcance 200.
- Modificadores propios: +80 de DPS y +0,5 al multiplicador de daño a la cabeza.

**Sovereign**

- Semiautomática, calidad legendaria, recarga base de 0,9 s.
- `itemType: Wea_ShotgunDual`, que define cómo la sostiene el personaje.
- Receptor, cañón y cargador como ítems separados, cada uno en su slot.
- Silenciador integrado: etiqueta `Silenced` y modificador de -10 a `WeaponNoise`.

**Flechas**

Parten de la lógica de los cuchillos arrojadizos (`KnifeAttacks`), pensada para lanzamientos desde la mano, adaptada para que las dispare un arma. Se clavan en el piso y se pueden recuperar. La recuperación es de rol: tener la flecha no suma ni resta munición al arma.

El proyectil es un registro nuevo en el juego.

**Rig, animación e interfaz**

- Rig de la Smart: 25 huesos en la malla.
- 8 clips adaptados de las animaciones del juego: recarga, recarga en vacío, primer equipamiento y retroceso.
- Iconos de inventario y HUD empaquetados como `.inkatlas` y `.xbm`.

**Iteración**

Fueron meses de pruebas y mejoras entre versiones. El proyecto está finalizado.

**Bug conocido**

En el DLC, el proyectil parece salir también de las armas de enemigos que no disparan con esa entidad. No llegué a depurarlo.

**Modelos**

Adaptados. La malla original de la ballesta es de Adipriatna, en Sketchfab.

</details>

### Habilidades clave

Diseño de armas, modding de juegos, ingeniería inversa, diseño técnico, desarrollo en YAML, UX para juegos, mecánicas de gameplay, diseño de sistemas, integración de assets 3D y feedback de la comunidad con iteración.

<h2 id="cyberpunk-wiki">Cyberpunk 2077: wiki de diseño y UI kit</h2>

En este proyecto creé dos recursos: una wiki de diseño y un UI kit de Cyberpunk 2077.

**[Explorar la wiki ↗](https://game-design-research.gitbook.io/cyberpunk-2077-design-wiki)**

**[Abrir el UI kit en Figma ↗](https://www.figma.com/community/file/1319682612115800202/ui-kit-cp2077)**

![Cyberpunk 2077: portada de la wiki](/otros/cyberpunk-wiki/image.webp)

Disfruto de jugar y de entender cómo está diseñado lo que juego. Armé esta wiki y un UI kit después de pasar incontables horas explorando el mundo de Cyberpunk 2077.

### Mi objetivo

- **Reunir recursos de diseño:** una wiki sobre cómo se diseñó Cyberpunk 2077, solo con fuentes oficiales.
- **Aportar a la comunidad:** darles a quienes hacen mods una fuente confiable para entender las decisiones de diseño.

### Mi proceso

- **Investigación profunda:** reuní información de fuentes oficiales, como entrevistas a desarrolladores, notas de parche y artbooks.
- **Curaduría y redacción:** organicé y resumí el material, desde la creación del mundo hasta el diseño de niveles.

![Estructura de la wiki: una categoría principal, categorías por tema, publicaciones y recursos relacionados](/otros/cyberpunk-wiki/estructura.svg)

### Qué hay en la wiki

Está escrita en inglés y reúne fuentes oficiales sobre diseño de juego, de niveles y narrativo. No cubre programación.

- **Diseño de juegos en general:** preproducción, escritura de la historia y bases de diseño de misiones y niveles.
- **Diseño de misiones:** charlas y entrevistas, como la de Paweł Sasko en GDC 2023 y el caso de la misión Sinnerman.
- **Diseño de niveles:** la charla de Miles Tost en GDC 2023, el trabajo de Max Pears y UX aplicada a niveles.
- **Phantom Liberty:** material de Natalia Tiurina y Max Pears, y un documental.
- **Mundo y estilo:** los cuatro estilos de Night City (Kitsch, Entropism, Neo Militarism y Neo Kitsch).
- **Cómo editarla:** arquitectura de la información, UI y criterios de citas y créditos.
- **Recursos:** wikis de lore y enlaces de la comunidad de modding.

### Aporte con un UI kit

Creé un UI kit que replica la interfaz del juego y lo compartí en Figma Community. Ya tiene 1,4 mil usuarios.

## Documentación en comunidad

Formé parte de [CDPR-Modding-Documentation](https://github.com/CDPR-Modding-Documentation), una organización de GitHub con tutoriales y documentación de modding.
