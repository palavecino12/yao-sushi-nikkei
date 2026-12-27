<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# YAO Sushi Nikkei — guía del proyecto

## Visión

YAO Sushi Nikkei es una tienda de sushi y cocina nikkei (fusión japonesa-peruana) con **tres
sucursales** y una **marca definida, visual y cercana**. La app funciona como la vidriera
digital del local: tiene que transmitir la misma identidad que el menú impreso —artesanal,
colorida, divertida y apetitosa— y permitir que el cliente encuentre rápido lo que quiere
pedir.

El público es **amplio, para todo tipo de cliente**, aunque apunta principalmente a
**jóvenes**: el tono es **descontracturado**, fresco y cercano, sin sonar formal ni
corporativo.

La experiencia principal es **fluida e inmersiva**: el cliente recorre la carta con gestos
naturales (scroll, swipe), cada apartado se siente como una pantalla propia y los movimientos
tienen animaciones cuidadas pero livianas. El objetivo por ahora es mostrar la carta y los
canales de pedido (WhatsApp/Instagram cuando estén cargados), sin fricción y pensada primero
para celular.

**Prioridad mobile**: este es un proyecto principalmente mobile. La carta de un restaurante
se consulta mayormente desde el teléfono, así que las decisiones de diseño, tamaños, gestos y
animaciones se piensan primero para celular y después se adaptan a pantallas grandes.

A futuro la app va a sumar un **carrito dinámico** que reutilice los componentes y datos de la
carta; el pedido armado por el cliente se va a traducir en un **mensaje de WhatsApp** con todo
lo que eligió.

### Identidad de marca

- **Estilo visual**: ilustraciones de pagodas y nubes, textura de papel, títulos tipo sticker
  con borde grueso, ondas que separan secciones y fotos de producto con protagonismo.
- **Paleta** (definida en `@theme` de `src/app/globals.css`):
  - Bordó: `#800000` (`bordo`) — color principal de marca y fondos.
  - Sol: `#e32227` (`sol`) — acento y foco.
  - Papel: `#f1f1f0` (`paper`) — fondo general con textura.
  - Blush: `#f4dfe0` (`blush`) — fondo suave de secciones.
  - Tinta: `#120d0c` (`ink`) — texto y bordes oscuros.
  - Colores de las historias de Instagram, usados en `/sucursales`: Fuego `#ff3131` (`fuego`,
    tarjetas), Granate `#a30606` (`granate`, cintas claras del remolino), Vino `#570006`
    (`vino`, fondo de la intro) y Oro `#8a4a10` (`oro`, estrellitas).
- **Tipografías** (`src/fonts/`, servidas con `next/font/local`):
  - **Lilita One** para títulos y números (`font-display`).
  - **Poppins** para textos e interfaz (`font-sans`).
- **Jerarquía** (clases en `globals.css`): `SectionTitle` / `.section-title` para el título de
  cada pantalla (único con borde sticker), `.section-subtitle` para la bajada y
  `.menu-product-name(-dark)` para nombres de producto (Lilita sin borde). Los
  selectores de modo usan `ui/ModeSwitch.tsx`.
  - Las categorías de la carta usan `ui/SectionLabel` (sello sólido). `SectionTitle` queda para
    los títulos de portada, cierre y sucursales. Los precios van en número liso, sin pastilla.
  - **Escritorio**: variante `desk:` (≥64rem de ancho y ≥36rem de alto; `desklow:` para poco
    alto) y `lib/useIsDesk.ts`. Las flechas (`ui/CarouselArrows`) solo existen ahí.
  - El nombre en la portada y en el header usa las letras del logo como SVG
    (`src/components/ui/Wordmark.tsx`), no una fuente.
- **Tono**: español rioplatense, **descontracturado**, juvenil, cercano, directo y apetitoso.
  Evitar un registro formal o corporativo. Los textos y comentarios del proyecto van en
  español.

## Tecnologías

- **Next.js 16.5.1** con App Router y Turbopack.
- **React 19.3.1** y **TypeScript 5**.
- **Tailwind CSS 4.3.3**: sin `tailwind.config`; los tokens de color y fuentes se declaran en
  `@theme inline` dentro de `src/app/globals.css`.
- **Motion 15.0.2** (`motion/react`) para animaciones e interacciones; `motion/react-client`
  se usa en `src/app/template.tsx`.
- **next/image**, **next/font/local** y **next/link**.
- **ESLint 10** con `eslint-config-next`.
- **sharp** para optimizar imágenes con `npm run optimize:images`
  (`scripts/optimize-images.mjs`).

## Estructura del proyecto

```
src/
  app/
    layout.tsx          molde de todas las páginas: <html>, fuentes, header y providers
    page.tsx            portada "/": hero + la carta completa, una pantalla por apartado (snap)
    sucursales/page.tsx sucursales "/sucursales": una pantalla por sucursal con scroll-snap
    template.tsx        animación de entrada al navegar
    globals.css         tokens de marca, estilos base, animaciones y utilidades
  components/
    layout/             SiteHeader (marca + botón Sucursales o Menú), SiteFooter,
                        DesktopNav
    motion/             MotionProvider (MotionConfig montado en layout) y Reveal (entrada al verse)
    sections/           una carpeta por apartado:
      hero/             Hero (logo, título, botones, nubes y paisaje)
      tables/           Tables, TablesExperience, TablesCarousel, TableCard
      rolls/
      poke/
      starters/
      branches/         Branches, BranchesIntro, BranchScene, BranchActions, BranchesOutro
      contact/
    ui/                 piezas reutilizables: Wave, Cloud, Landscape, LandscapeBackdrop,
                        SectionTitle, PriceList, Screen, Swirl, Sparkles, LogoBadge, Icons
  data/                 contenido y precios (branches, tables, rolls, poke, starters, site, navigation)
  lib/                  utilidades sin interfaz (formatPrice, whatsappUrl)
  fonts/                Lilita One y Poppins (licencia OFL)
public/                 imágenes y recursos estáticos servidos tal cual
docs/GUIA.md            guía corta de conceptos y tareas frecuentes
```

- El alias `@/*` apunta a `src/*`.
- Las secciones viven en `src/components/sections/<apartado>/` y pueden tener varios
  componentes propios (por ejemplo `tables/`).
- El contenido **no se hardcodea en los componentes**: vive en `src/data/` y los componentes
  lo consumen con props o imports. Los precios se formatean con `formatPrice` (ARS, `es-AR`).
- El footer se renderiza en cada página que lo necesita (`/`, `/sucursales`), no en el
  layout.

## Estado actual: dos rutas

1. **`/` — Portada y carta**: una sola página con scroll-snap, una pantalla por apartado:
   1. `Hero` — logo, título y paisaje al pie con las nubes cerca, más una indicación sutil
      (“Deslizá y mirá el menú” con chevron) que lleva a `#tablas`.
   2. `Nuestro menú` — `id="menu"`: índice visual de las categorías.
   3. `Entradas` — `id="entradas"`.
   4. `Rolls` — `id="rolls"`: pestañas **Rolls** / **Hot Rolls** con el carrusel o el showcase según
      el modo.
   5. `Tablas` — `id="tablas"`: selector **Combinada** / **Para armar**, carrusel compartido y
      armado inline de la tabla.
   6. `Yao Poke` — `id="poke"`.
   7. `Salsas adicionales` — `id="salsas"` (sección visual final, fuera del índice).
   8. `Contacto / Pedidos` — `id="contacto"` (cierre con CTA a sucursales).
   `/menu` ya no es una página: `next.config.ts` la redirige a `/`.
2. **`/sucursales` — Sucursales**: pantallas de alto completo con el look de las historias de
   Instagram (fondo remolino, estrellitas doradas, tarjetas rojas con el gato a caballo del
   borde), en este orden:
   1. Intro `id="sucursales"` — “¿Dónde encontrarnos?” con la barra negra de direcciones, que
      es un índice: cada columna enlaza al `id` de su sucursal (`#juan-b-justo`, etc.).
   2. Una pantalla por sucursal, con `id` = `slug` de `data/branches.ts` y en el orden de ese
      archivo: título, dirección, localidad, servicios y botones de acción dentro de la tarjeta.
      No mostrar etiquetas promocionales de sucursal como “Nuevo local” en esta pantalla.
      El mapa interactivo se abre dentro del recuadro de la tarjeta y abajo muestra
      “Ver en Google Maps”; al hacer scroll vertical se cierra para liberar el iframe.
   3. Cierre con CTA a `/#tablas` (la carta) y una ola bordó que se une con el footer.

Header:

- `SiteHeader` muestra siempre la marca (link a `/`). En la **portada** agrega el botón
  **Sucursales** (con pin, siempre visible, también en mobile) que lleva a `/sucursales`; en
  desktop suma el link `Menú` (`/#tablas`). En **`/sucursales`** el botón pasa a ser **Menú**
  (`/#tablas`) y el link de desktop no se repite. Los dos botones comparten el estilo sticker
  (`.sticker-button`: Lilita, borde bordó y sombra dura).

Reglas de esta etapa:

- No agregar rutas nuevas salvo que se pida explícitamente. Si se agrega una, sigue la
  convención de `src/app/<ruta>/page.tsx`.
- Los `id` de las secciones del menú deben coincidir con `menuSections` en
  `src/data/navigation.ts` y con `src/app/page.tsx` (orden incluido).
- El header sticky mide `4rem`; las secciones descuentan ese alto con
  `calc(100dvh - 4rem)`.
- La portada centra el bloque principal (logo, título e indicación de scroll). Inicio, `MenuIntro`
  y `Contact` comparten el mismo fondo (`LandscapeBackdrop`): el paisaje anclado al pie, detrás
  del contenido, con `opacity-60` y el mismo tamaño (`143vw` mobile, `110vw` tablet, `80vw`
  desktop), recortado por la pantalla. Cada pantalla pone sus propias nubes dentro de esa capa,
  cerca del paisaje, y se mecen despacio en su lugar (`.hero-cloud`, solo con movimiento activo).
- El scroll vertical con snap aplica **a la carta y a `/sucursales`**:
  `html:has(.menu-snap, .sucursales-snap)` (y `.page-scroll` en táctil) activa `scroll-snap-type: y mandatory` y
  `.menu-snap > section` / `.sucursales-snap > section` definen `scroll-snap-align: start` /
  `scroll-snap-stop: always`. Un gesto vertical debe llevar a la siguiente pantalla completa;
  no cambiar `mandatory` por `proximity` ni quitar `scroll-snap-stop: always` sin que se pida
  explícitamente. Por eso las secciones deben ser hijas directas del `<main>`
  (`Branches` devuelve un fragmento). La portada (`/`) usa `.menu-snap` y arranca con el hero.
- En `/sucursales` las pantallas usan la variante `short:` (alto máximo 44rem, definida en
  `globals.css`) para compactarse en celulares bajitos y evitar scroll interno.
- Las secciones más altas que una pantalla usan `.screen-section` / `.screen-scroll` para
  tener scroll interno sin mostrar barra; las secciones cortas se centran y no scrollean.
- El apartado de Tablas agrupa los dos modos en una sola pantalla (`#tablas`) y elige entre
  **Combinada** y **Para armar** con un selector animado; el carrusel es full-bleed (ocupa todo
  el ancho), conserva la tabla activa al cambiar de modo y usa scroll nativo con `scroll-snap` y
  Motion para suavizar escala/opacidad/giro; la información de la tabla activa se anima aparte.
  Las olas quedan fijas y el contenido central usa `.screen-scroll` como respaldo para pantallas
  bajitas y para el armado. Al tocar la tabla activa en modo Para armar se abre el armado
  inline; al confirmar o cancelar se vuelve a la misma tabla con la animación de retorno.
- El apartado de Rolls mantiene el fondo papel: título, selector **Clásicos** / **Hot** con foto
  (`ModeSwitch`) y el contenido entra y sale con un fade/desplazamiento direccional. Las salsas
  adicionales tienen una sección visual propia al final de la carta y fuera del índice.
- Yao Poke muestra el bowl de arroz al centro y los ingredientes en ronda (`PokeBowl`); al tocar
  uno se resalta y aparece su nombre. No usa scroll interno.

## Dirección del carrito y pedidos

- La identidad visual de YAO se mantiene firme en toda nueva interfaz: paleta de marca,
  Lilita One para títulos y precios, Poppins para textos, stickers, ondas, sombras duras,
  textura de papel y tono cercano rioplatense.
- La experiencia es **mobile-first**: el carrito, los controles y la confirmación deben ser
  cómodos para usar con una mano, sin romper la navegación por scroll-snap ni agregar scroll
  horizontal accidental.
- Por ahora solo se pueden agregar al pedido productos que tengan precio cargado en `src/data/`.
  Los productos sin precio son contenido visual y no muestran botón de agregar. No interpretar
  un precio faltante como precio cero.
- Las salsas adicionales forman una sección visual separada al final de la carta, fuera del
  índice inicial de `Nuestro MENÚ`. Permanecen no seleccionables hasta cargar sus precios.
- Hay dos entradas al flujo de pedido:
  1. Desde una sucursal, el botón **Hacer pedido** lleva a `/#tablas` con esa sucursal
     preseleccionada.
  2. Desde la carta, el botón de la bolsa en el header abre el carrito (así no tapa platos ni
     botones); si no hay sucursal elegida, se debe pedir que la seleccione antes de confirmar.
- El carrito debe permitir revisar productos, cantidades, configuración de tablas para armar
  y total antes de enviar. La acción final se llama **Aceptar y enviar por WhatsApp** y abre
  el WhatsApp propio de la sucursal seleccionada con el pedido completo en el mensaje.
- La sucursal seleccionada debe conservarse al navegar entre `/sucursales` y `/`. Reutilizar
  el número de WhatsApp de `src/data/branches.ts`; no duplicar números en componentes.
- Los componentes del carrito son interactivos y pueden ser client components, pero el límite
  `"use client"` debe mantenerse lo más abajo posible. El contenido, precios y disponibilidad
  siguen viviendo en `src/data/`, no hardcodeados en la interfaz.

## Reglas de rendimiento

- La navegación vertical de la carta y `/sucursales` es parte de la experiencia: mantener
  `scroll-snap-type: y mandatory`, `scroll-snap-stop: always` y el comportamiento
  “un gesto vertical = siguiente pantalla”. No reemplazarlo por `proximity` ni eliminar
  `scroll-snap-stop` para resolver problemas de rendimiento.
- Evitar scrolls verticales anidados en las pantallas de `/sucursales`: el scroll principal
  debe ser el dueño del gesto. Usar `.screen-scroll` solo cuando el contenido realmente
  necesite desplazamiento interno.
- Los carruseles táctiles usan scroll nativo. No agregar `useSpring` sobre el `scrollX` o
  `scrollY` que mueve visualmente las tarjetas: el retraso artificial hace que el dedo, el
  snap y la escena queden desincronizados.
- En táctil el scroll vertical vive en `.page-scroll` (no en el documento) para que la barra
  del navegador no cambie el alto a mitad del gesto. El footer va adentro. Para escuchar el
  scroll de la página usar `lib/onPageScroll`, no `window`.
- Los carruseles no recentran mientras hay un dedo apoyado ni ante cambios solo de alto.
- Todo carrusel horizontal lleva `overflow-y-hidden`. Con `overflow-x-auto`, `overflow-y:
  visible` se computa como `auto`: el carrusel pasa a scrollear en vertical y se queda con el
  gesto que debía pasar de pantalla. No restringir `touch-action` (bloquea el zoom).
- Una pantalla con `.screen-scroll` / `.screen-section` no debe sobrar por unos pocos píxeles:
  ese sobrante también se come el primer gesto. Ajustar el aire antes que dejar scroll interno.
- Lo que gira o escala al deslizar un carrusel lleva la clase `moving-layer` y su contenedor
  usa `lib/useMovingLayers`: tiene capa propia solo mientras se mueve (sin eso Android repinta
  las fotos en cada cuadro; con la capa fija se ven algo suavizadas en reposo).
- Cuando hay muchos elementos animados a la vez (vaciar una tabla de 100), dibujarlos a su
  tamaño en pantalla y no sumar `will-change`: cada uno es una capa y la memoria se dispara.
- Las animaciones de vuelo reutilizan el archivo ya cargado (`currentSrc`) en un `<img>`;
  pedir otra variante con `next/image` hace que la imagen llegue tarde.
- No usar `scroll-behavior: smooth` de forma global ni `background-attachment: fixed` en la
  textura del papel: ambos pueden forzar recomposición durante el gesto en teléfonos. El
  scroll animado de los índices (`SmoothHashScroll`) usa `scrollIntoView` nativo por click,
  no `scroll-behavior` global.
- Las imágenes nuevas de la carta deben preferir WebP o AVIF. Si se incorpora un PNG/JPG,
  convertirlo antes de referenciarlo en `src/data/` y usar `next/image` con `sizes` correcto.
  Después de actualizar todas las referencias, retirar los originales no utilizados para que
  no viajen en el deploy.
- En escenas animadas mobile-first, reducir o eliminar filtros, blur y sombras grandes en
  pantallas chicas usando una clase responsive; conservar la composición, el movimiento y
  los efectos completos en desktop salvo que se pida un cambio visual.
- Los mapas de sucursales no deben cargar iframes de Google Maps al render inicial. El botón
  “Ver mapa” abre el recuadro inline de `BranchMap`, que carga el iframe bajo interacción,
  muestra abajo “Ver en Google Maps” y lo cierra al detectar scroll vertical. Usa `mapsUrl`
  de `src/data/branches.ts`; no duplicar URLs de Maps en componentes ni agregar iframes
  visibles en cada pantalla.
- Antes de terminar cambios de rendimiento, verificar siempre `npm run lint`, `npm run build`
  y `git diff --check`, y probar el gesto vertical y los carruseles en un teléfono real.

## Animaciones y experiencia

La app debe sentirse **fluida**. Criterios al animar o agregar interacción:

- **Todo movimiento o interacción lleva animación si no resulta pesada**: entradas de
  secciones, scroll, carruseles, hover/focus, cambios de información. Si una animación cuesta
  rendimiento (filtros grandes, blur, 3D complejo), simplificarla o descartarla.
- Preferir propiedades baratas: `transform` (scale, rotate, translate), `opacity`; evitar
  animar layout (`width`, `height`, `top`, etc.).
- Usar **Motion** (`motion/react`) con `MotionValue`s/`useTransform`/`useSpring` para
  animaciones ligadas al scroll, y CSS nativo (`scroll-snap`, keyframes chicos) cuando
  alcance. El scroll horizontal y vertical debe seguir siendo scroll nativo para conservar la
  fluidez del touch.
- Respetar siempre `prefers-reduced-motion`: usar `useReducedMotion()` y/o
  `<MotionConfig reducedMotion="user">` (`MotionProvider` ya está montado en `layout.tsx`).
  Sin movimiento reducido: evitar desplazamientos, escalas, giros y blur; dejar como mucho
  cambios de opacidad o estado instantáneo.
- Los componentes de servidor son el default: no agregar `"use client"` salvo que haga falta
  estado, efectos, eventos o APIs del navegador. Poner el límite cliente lo más abajo posible
  del árbol (como `SiteHeader` por `usePathname`, `TablesCarousel`, `TableCard`).
- En el carrusel de tablas mantener: vecinas visibles a los costados, inclinación/giro
  progresivo al centro, sin blur actualmente, sombra con padding suficiente para no cortarse,
  navegación por teclado (`←`, `→`, `Home`, `End`) y clic en una tabla vecina para centrarla.
- Accesibilidad: imágenes con `alt` descriptivo (o `alt=""` si son decorativas), `aria-label`
  en regiones y controles, `:focus-visible` visible (definido en `globals.css`).

### Animaciones de las tablas (carrusel, armado y retorno)

Contrato de lo que hoy funciona en el apartado de Tablas; no romperlo al tocar animaciones.
Duraciones, curva y timers viven en `src/components/sections/tables/tableMotion.ts`
(`TABLE_MOTION` y `TABLE_TIMERS`). Si cambia una duración, ajustar primero `TABLE_MOTION`: los
timers de React (`TablesExperience`, `CustomTableBuilder`) se derivan de ahí y tienen que
superar siempre a la animación que acompañan. No repartir números mágicos nuevos por los
componentes.

**Carrusel y gesto (`TablesCarousel.tsx`, `useSwipeSteps.ts`)**

- El scroll horizontal es nativo: el navegador decide el eje sin cancelarle el `touchmove`.
  `useSwipeSteps` solo decide a qué tabla acomodarse al soltar (umbral de 24 px o flick de
  0,35 px/ms desde la tabla de origen), apaga `scroll-snap` mientras hace un único
  `scrollTo({ behavior: "smooth" })`, ancla el destino durante la inercia y devuelve el imán
  con `scrollend` más un respaldo de 700 ms. No volver a escribir `scrollLeft` cuadro por
  cuadro ni a usar un spring sobre el scroll: el dedo, el snap y la escena se desincronizan.
  En Android, además, pone `overflow-x: hidden` mientras dura el viaje para cortar la inercia
  del dedo (si no, la tabla tiembla al centrarse). El viaje en Android lo anima
  `ANDROID_TRAVEL` con duración propia, porque el scroll suave de Chrome es muy corto.
- Un gesto vertical scrollea la página y no toca el carrusel. Dos gestos cortos seguidos
  avanzan dos tablas; tocar durante un viaje completa el salto en curso y arranca desde esa
  tabla. El gesto de una sola tabla, el tope en las puntas y el bloqueo de `touch-pan-y` solo
  para movimiento reducido (o durante el retorno de cancelar) son parte del contrato.
- Las posiciones se miden con los subpíxeles reales del layout (ancho calculado, márgenes y
  `gap`), no con `offsetLeft`/`offsetWidth`/`clientWidth` redondeados: ese redondeo dejaba la
  tabla activa a fracciones de píxel del centro y apenas inclinada. Mantener
  `overflow-y-hidden`, las vecinas visibles, el clic en una vecina para centrarla, las flechas
  y el teclado (`←`, `→`, `Home`, `End`). No recentrar mientras hay un dedo apoyado ni ante
  cambios que solo modifican el alto; al cambiar el ancho se mantiene centrada la misma tabla.
  Al montar, `centerOn` usa salto instantáneo y sincroniza `scrollX` con `jump` para que la
  activa no arranque inclinada.
- Con `prefers-reduced-motion` el swipe salta a la tabla vecina sin viaje animado, sin giros
  ni escalas, y el carrusel queda con `touch-pan-y`.

**Abrir el armado**

- `handleSelectTable` está guardado por `isBusy` (`isOpening || isReturning`), el modo
  `custom` y `selectedPieces`. Primero salen el encabezado y las vecinas
  (`TABLE_TIMERS.openDelayMs`, 280 ms) y recién después se monta `CustomTableBuilder`.
- La tarjeta activa del carrusel y el tablero del armado comparten
  `layoutId="custom-table-${pieces}"` dentro del `LayoutGroup`. El tablero entra girando
  0° → 90° (`TABLE_MOTION.openBoardS`, 550 ms) mientras el morph compartido lo lleva a su
  lugar; título, controles y `RollsPicker` entran con sus delays. Mientras el armado está
  abierto, el selector de modo (`ModeSwitch`) sigue deshabilitado por `isBusy`.

**Volver al carrusel (cancelar)**

- Al tocar **Volver**, la UI del armado (título, controles y picker) se va con fade y
  desplazamiento en `TABLE_MOTION.cancelExitS` (150 ms). El tablero **no** se desvanece ni se
  mueve: queda visible, acostado a 90° y con opacidad 1, para entregar su pose al retorno.
- A los 150 ms se desmonta el armado y se monta el carrusel con `returnMode="cancel"` y la
  misma tabla activa ya centrada. El marco activo vuelve a tomar el `layoutId` compartido y
  `returnFromHorizontal`: Motion hace el morph inverso desde la pose del tablero hasta la
  tarjeta del carrusel mientras `returnRotate` gira 90° → 0° en `cancelMorphS` (550 ms) con
  la curva compartida. Las vecinas y el encabezado vuelven con su fade/desplazamiento y los
  delays de `neighborEnterDelayS` / `headerReturnDelayS`.
- `returnRotate` se reinicia a 0 cuando termina el retorno, cuando se limpia el efecto y
  cuando `returnFromHorizontal` deja de estar activo. No sacar esos cleanups: son los que
  garantizan que ninguna interrupción deje una tabla torcida. No volver a una rotación
  propia de 90°→0° con `layoutId` desactivado ni a extender el scroller con paddings
  gigantes.
- Durante el retorno de cancelar `lockHorizontal` bloquea solo el cambio horizontal: no se
  enganchan los handlers de `useSwipeSteps`, `goTo` ignora flechas/teclado/clics, la rueda
  horizontal de trackpad se frena con un listener `passive: false` y el scroller queda con
  `touch-pan-y`. La rueda y el gesto verticales siguen scrolleando la página normalmente.
  `returnMode` se mantiene `cancelReturnMs` (700 ms desde que se monta el carrusel; ~850 ms
  desde el clic) y recién ahí se libera el bloqueo, se restaura el `snap` y se habilita el
  selector. Los taps durante el retorno no pueden reabrir el armado.
- Con movimiento reducido el cancelar es inmediato: sin giro, sin morph y sin bloqueo
  horizontal; la tabla vuelve derecha y el selector queda habilitado al instante.

**Confirmar y sumar al pedido**

- Al confirmar, el tablero gira 90° → 0° en `TABLE_MOTION.confirmTurnS` (300 ms); recién
  cuando termina ese giro sale el vuelo al carrito (`FlyingTable`). El armado espera a que
  aterrice y recién entonces llama a `handleConfirm`. Mantener los vuelos de piezas
  (`FlyingPieceLayer`: agregar, quitar y subir al limpiar) y el `onAnimationComplete` que
  dispara el vuelo de la tabla.
- El carrusel vuelve con `returnMode="added"` durante `TABLE_TIMERS.addedReturnMs` (450 ms):
  la tabla activa entra derecha desde abajo con fade y escala (0,4 s + 0,05 s), las vecinas
  entran desde los costados y el encabezado vuelve con su delay. No se comparte `layoutId` en
  este retorno y no se gira nada; el selector se habilita al terminar el tiempo.
- `isBusy` sigue bloqueando reabrir el armado o cambiar de modo durante todo el retorno, y
  las acciones del armado (`handleCancel`, `handleConfirm`, `handleAdd`, `handleRemove`,
  `handleClear`) están guardadas por `isClosing`.

## Convenciones de código

- Comentarios y textos de interfaz en español; mantener el estilo y los nombres existentes.
- Server Components por defecto; `"use client"` solo donde se necesita.
- Tailwind para estilos, usando los tokens de marca (`bg-bordo`, `text-sol`, `font-display`,
  etc.) en lugar de colores sueltos. Para colores/fuentes nuevos, editar `@theme inline` en
  `globals.css`.
- `next/image`: siempre con `width`/`height` o `fill`, `sizes` adecuado y sin recortes
  inesperados; las imágenes originales de `public/` no se modifican desde el componente.
- No editar ni borrar los bloques `BEGIN:nextjs-agent-rules` / `BEGIN:nextjs-agent-upgrade`
  de este archivo: los mantiene `next dev` y se re-agregan solos.
- Verificar siempre antes de dar por terminado: `npm run build` (incluye chequeo de tipos) y
  `npm run lint`. Para desarrollo: `npm run dev`.

## Tareas frecuentes

| Quiero... | Toco... |
| --- | --- |
| Cambiar precios, productos o textos de carta | `src/data/` |
| Cambiar promos del día o sushi libre (la promo de hoy, hora de Mendoza, es el precio que va al pedido) | `src/data/promos.ts` |
| Cambiar direcciones, WhatsApp o links de Maps de sucursales | `src/data/branches.ts` |
| Cargar Instagram | `src/data/site.ts` |
| Cambiar un color de marca | `@theme inline` en `src/app/globals.css` |
| Cambiar la tipografía de títulos | bloque `displayFont` en `src/app/layout.tsx` |
| Cambiar el fondo, las estrellitas o el gato de las pantallas de sucursales | `src/components/ui/Swirl.tsx`, `Sparkles.tsx` y `LogoBadge.tsx` |
| Cambiar el tamaño del paisaje compartido o las nubes de cada pantalla | `src/components/ui/LandscapeBackdrop.tsx`, `Hero.tsx`, `MenuIntro.tsx`, `Contact.tsx` y `.hero-cloud` en `globals.css` |
| Agregar o reordenar un apartado del menú | carpeta en `src/components/sections/`, `src/app/page.tsx` y `menuSections` en `src/data/navigation.ts` |
| Cambiar una animación del carrusel | `src/components/sections/tables/TablesCarousel.tsx` y `TableCard.tsx` |
| Ajustar la mesa/platos de Entradas por dispositivo | presets `MOBILE_SCENE` / `DESKTOP_SCENE` en `src/components/sections/starters/turntableGeometry.ts` |
| Optimizar imágenes nuevas | `npm run optimize:images` (`scripts/optimize-images.mjs`) |

## Roadmap

- **Carrito y pedido por WhatsApp**: implementar el flujo definido en `Dirección del carrito
  y pedidos`, sin pasarela de pago en este alcance. Los precios faltantes de Rolls, Hot Rolls,
  Poke y Salsas deben cargarse antes de habilitar esos productos para el pedido.
- **Sucursales**: sumar horarios, fotos y (si hace falta) una página por sucursal.

## Pendientes conocidos

- Sucursales: horarios reales y confirmar el mapeo de cada link de Maps con su sucursal.
- Instagram: URL vacía en `src/data/site.ts`.
- Confirmar qué roll del menú corresponde a cada foto de `public/rolls/roll-*.png`.
