<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# YAO Sushi Nikkei — guía para agentes

Carta web de un restaurante de sushi y cocina nikkei de Mendoza con tres sucursales. El
cliente recorre la carta, arma un pedido y lo envía por WhatsApp a la sucursal elegida (sin
pagos ni backend). Público joven, uso mayormente desde el celular (Android e iPhone).

- **Mobile primero.** Escritorio es una composición aparte (`desk:`), no un estirado.
- **La identidad manda**: no quitar ni simplificar animaciones o efectos para ganar
  rendimiento, ni rediseñar lo que no se pidió.
- Textos y comentarios en español rioplatense, cercano e informal.
- El dueño está aprendiendo Next.js: código simple, y al explicar una decisión decir qué,
  por qué y qué archivos mirar.
- No inventar precios, productos, direcciones ni horarios.

## Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript estricto, Tailwind 4 (sin
`tailwind.config`: tokens en `@theme inline` de `src/app/globals.css`), Motion
(`motion/react`, única librería de animación). Todo se genera estático.

## Estructura

```
src/app/            "/" (hero + carta) y "/sucursales"; globals.css (tokens, clases, keyframes)
src/components/
  layout/           SiteHeader (decide color según sección y muestra la bolsa), DesktopNav, SiteFooter
  motion/           MotionProvider, Reveal, SmoothHashScroll
  order/            OrderProvider (estado global), AddToOrder, OrderCart, vuelos al carrito
  promos/           pastilla y tarjeta de promos del día
  sections/<x>/     una carpeta por apartado
  ui/               piezas compartidas (Sheet, ModeSwitch, CarouselArrows, Wave, SectionLabel...)
src/data/           productos, precios, promos, sucursales, apartados
src/lib/            hooks y funciones sin interfaz
```

`@/*` apunta a `src/*`. `/menu` redirige a `/` (`next.config.ts`).

Orden de la portada (`app/page.tsx`): Hero, `menu`, `sushi-libre`, `entradas`, `rolls`,
`tablas`, `poke`, `salsas`, `contacto`. Los `id` y su orden deben coincidir con
`menuSections` (`data/navigation.ts`): de ahí salen el índice, la nav de escritorio, el color
del header y entre qué secciones se ve la bolsa.

## Convenciones

- Server Components por defecto; `"use client"` lo más abajo posible.
- Contenido y precios en `src/data/`, nunca en componentes. Precios con `formatPrice`.
- Colores y fuentes por token (`bg-bordo`, `text-sol`, `font-display`). Lilita One para
  títulos y precios, Poppins para el resto. `SectionLabel` para categorías de la carta;
  `SectionTitle` para portada, cierre y sucursales.
- Variantes propias: `desk:` (≥64rem de ancho y ≥36rem de alto; en JS `useIsDesk`, que debe
  usar la misma condición), `desklow:`, `short:`, `snug:`. Las flechas de carrusel solo
  existen en escritorio.
- Las cuentas de carrusel (tarjeta cercana, índice fraccional, teclas) están en
  `lib/carousel.ts`. No duplicarlas.
- El header mide `4rem`: las pantallas usan `calc(100dvh - 4rem)`.
- No editar los bloques `BEGIN:nextjs-*` de este archivo (los mantiene `next dev`).

## Decisiones delicadas (no cambiar sin pedido explícito)

### Scroll vertical por pantallas
- `scroll-snap-type: y mandatory` + `scroll-snap-stop: always`: un gesto, una pantalla. Por
  eso cada `<section>` es hija directa de `<main>` (`Branches` devuelve un fragmento).
- En táctil **no scrollea el documento sino `.page-scroll`**, para que la barra del navegador
  no cambie el alto a mitad del gesto. El footer va adentro. Para escuchar ese scroll usar
  `lib/onPageScroll`, nunca `window.onscroll`.
- Sin `scroll-behavior: smooth` global ni `background-attachment: fixed`.
  `SmoothHashScroll` anima los `<a href="#id">` apagando el snap mientras viaja.
- Una pantalla no debe sobrar por pocos píxeles (`.screen-section` / `.screen-scroll`): ese
  sobrante se come el primer gesto.

### Carruseles
- El arrastre horizontal es scroll nativo. Nada de `useSpring` sobre `scrollX` ni de escribir
  `scrollLeft` en cada cuadro durante el gesto.
- Siempre `overflow-y-hidden` junto a `overflow-x-auto` (si no, atrapan el gesto vertical) y
  no restringir `touch-action` (excepciones ya presentes: movimiento reducido y retorno).
- Recentrar solo si cambia el **ancho** y nunca con un dedo apoyado.
- Tablas: `useSwipeSteps` avanza de a una (24 px o flick de 0,35 px/ms). En Android anima el
  viaje a mano y corta la inercia con `overflow-x: hidden`; en el resto usa `scrollTo` suave
  con `scrollend` y respaldo. Las posiciones se miden con subpíxeles.
- Entradas: carrusel infinito (5 copias de paradas) que recentra al quedar quieto; la mesa y
  los platos giran juntos. La geometría sale de `turntableGeometry.ts`.

### Armado de tablas (`sections/tables/`)
- Duraciones y timers solo en `tableMotion.ts`; los timers deben superar a su animación.
- **Abrir**: salen encabezado y vecinas, después se monta el armado; tarjeta y tablero
  comparten `layoutId="custom-table-N"` y el tablero gira 0° → 90°.
- **Volver**: la UI se desvanece y `TableReturnOverlay` (capa fija en `TablesExperience`)
  lleva una copia del tablero girando 90° → 0° hasta la tarjeta, que queda oculta mientras
  tanto. En ese retorno no hay `layoutId` y el carrusel bloquea solo el eje horizontal.
- **Confirmar**: el tablero gira a 0° y recién ahí vuela a la bolsa (`FlyingTable`); el
  carrusel vuelve con `returnMode="added"`.
- `isBusy` / `isClosing` evitan reabrir o repetir acciones durante las transiciones.
- Los borradores por tamaño se conservan al volver.

### Imágenes y rendimiento (Android sobre todo)
- WebP, con `next/image` y `sizes` acorde al ancho real dibujado.
- Los vuelos usan `<img>` con `currentSrc` (el archivo ya descargado) a propósito.
- `moving-layer` + `useMovingLayers`: capa propia solo mientras el carrusel se mueve. No
  sumar `will-change` a elementos numerosos (100 piezas agotan la memoria de video).
- `.mobile-light-photo` quita filtros en celular. Animaciones infinitas costosas se frenan
  fuera de pantalla (`useInView`). Los mapas cargan el iframe solo al tocar “Ver mapa”.
- `usePreloadImages` adelanta las fotos de Rolls y Tablas; su lista debe ser constante y
  usar los mismos `sizes`/`quality` que el componente.
- La caché de imágenes dura un año: **para reemplazar una foto de `public/`, cambiarle el
  nombre** y actualizar `src/data/`.

### Accesibilidad y movimiento
Respetar `prefers-reduced-motion` (`useReducedMotion`; en CSS, dentro de
`no-preference`), mantener teclado en carruseles, `aria-label` en controles y foco visible.

### Sucursales
`?modo=reserva` se lee solo en `BranchesByMode`, bajo un `<Suspense>` cuyo `fallback` es la
página normal. No mover `useSearchParams` más arriba ni usar `fallback={null}`: el HTML
estático vuelve a salir vacío y se rompen los links a `#sucursal`.

## Pedido, reserva y promos

- Solo se pueden agregar productos con precio en `src/data/`. Sin precio no es precio cero.
- El carrito vive en memoria (`OrderProvider`, en el layout): sobrevive al navegar, no al
  recargar. La reserva a medio hacer sí se guarda en `localStorage`.
- La promo del día (`data/promos.ts`, hora de Mendoza) es el precio que va al pedido. El día
  es `null` en el servidor.
- Los números de WhatsApp salen de `data/branches.ts`.

### Sumar precio y carrito a más productos (rolls, hot rolls, poke, salsas)
No hace falta tocar el carrito:
1. Agregar el precio al dato en `src/data/`.
2. Renderizar `<AddToOrder item={{ id, name, price, image }} />`.
3. `id` estable y único con prefijo (`roll-`, `sauce-`...). El prefijo `table-` está
   reservado: cambia cómo se dibuja en el carrito y el vuelo.
4. Para que el vuelo salga de la foto, poner `data-product-image={id}` en el contenedor de la
   imagen visible.

## Antes de terminar un cambio

```bash
npm run typecheck   # genera los tipos de Next y corre tsc
npm run lint
npm run build
git diff --check
```

No hay tests automáticos. Probar a mano en ancho de celular y de escritorio: snap vertical,
deslizar cada carrusel, armar / volver / confirmar una tabla, agregar al pedido, elegir
sucursal y reservar. Los gestos solo se confirman en un teléfono real. No hacer commit ni
push sin autorización.

## Pendientes conocidos

- Horarios de sucursales y confirmar que cada link de Maps es de su sucursal.
- `site.instagramUrl` vacío.
- Qué roll muestra cada `public/rolls/roll-*.webp` (hoy se reparten en ciclo).
