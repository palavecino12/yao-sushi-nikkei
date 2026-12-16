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
- **Tipografías** (`src/fonts/`, servidas con `next/font/local`):
  - **Lilita One** para títulos y números (`font-display`).
  - **Poppins** para textos e interfaz (`font-sans`).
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
    layout.tsx          molde de todas las páginas: <html>, fuentes, header, footer
    page.tsx            única ruta "/": ordena las secciones de la home
    template.tsx        animación de entrada al navegar
    globals.css         tokens de marca, estilos base, animaciones y utilidades
  components/
    layout/             SiteHeader, SiteFooter, MobileMenu (DesktopNav sin usar por ahora)
    motion/             MotionProvider (configuración de Motion, sin montar por ahora)
    sections/           una carpeta por apartado:
      hero/
      tables/           Tables, CustomTables, TablesCarousel, TableCard
      rolls/
      poke/
      starters/
      branches/
      contact/
    ui/                 piezas reutilizables: Wave, Cloud, Landscape, SectionTitle,
                        PriceList, Screen
  data/                 contenido y precios (tables, rolls, poke, starters, site, navigation)
  lib/                  utilidades sin interfaz (formatPrice)
  fonts/                Lilita One y Poppins (licencia OFL)
public/                 imágenes y recursos estáticos servidos tal cual
docs/GUIA.md            guía corta de conceptos y tareas frecuentes
```

- El alias `@/*` apunta a `src/*`.
- Las secciones viven en `src/components/sections/<apartado>/` y pueden tener varios
  componentes propios (por ejemplo `tables/`).
- El contenido **no se hardcodea en los componentes**: vive en `src/data/` y los componentes
  lo consumen con props o imports. Los precios se formatean con `formatPrice` (ARS, `es-AR`).

## Estado actual: una sola página

Por el momento la app es **una única página** (`/`) con secciones de pantalla completa:

1. `Hero`
2. `Tablas` — `id="tablas"` (tablas combinadas del día, con carrusel)
3. `Tablas para armar` — `id="tablas-armadas"` (lista de precios)
4. `Rolls` — `id="rolls"`
5. `Yao Poke` — `id="poke"`
6. `Entradas` — `id="entradas"`
7. `Sucursales` — `id="sucursales"`
8. `Contacto / Pedidos` — `id="contacto"`

Reglas de esta etapa:

- No agregar rutas nuevas ni convertirlo en multipágina salvo que se pida explícitamente.
  Si en el futuro se agrega una ruta, sigue la convención de `src/app/<ruta>/page.tsx`.
- Los `id` de las secciones deben coincidir con `src/data/navigation.ts` (menú desktop y
  móvil) y con `src/app/page.tsx` debe incluir la sección en el orden correcto.
- El header sticky mide `4rem`; las secciones descuentan ese alto con
  `calc(100svh - 4rem)`.
- El scroll vertical usa `scroll-snap-type: y mandatory` en `html` y
  `scroll-snap-align: start` / `scroll-snap-stop: always` en cada sección hija de `main`,
  para que al scrollear se caiga derecho en cada apartado y no quede a la mitad.
- Las secciones más altas que una pantalla usan `.screen-section` / `.screen-scroll` para
  tener scroll interno sin mostrar barra; las secciones cortas se centran y no scrollean.
- La sección de Tablas combinadas no tiene scroll vertical y el carrusel es full-bleed (ocupa
  todo el ancho de la pantalla). El carrusel horizontal usa scroll nativo con
  `scroll-snap` y Motion para suavizar escala/opacidad/giro; la información de la tabla activa
  se anima aparte con una entrada simple.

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
  `<MotionConfig reducedMotion="user">` (`MotionProvider` ya está creado, falta montarlo en
  `layout.tsx` si se quiere aplicar globalmente). Sin movimiento reducido: evitar desplazamientos,
  escalas, giros y blur; dejar como mucho cambios de opacidad o estado instantáneo.
- Los componentes de servidor son el default: no agregar `"use client"` salvo que haga falta
  estado, efectos, eventos o APIs del navegador. Poner el límite cliente lo más abajo posible
  del árbol (como `MobileMenu`, `TablesCarousel`, `TableCard`).
- En el carrusel de tablas mantener: vecinas visibles a los costados, inclinación/giro
  progresivo al centro, sin blur actualmente, sombra con padding suficiente para no cortarse,
  navegación por teclado (`←`, `→`, `Home`, `End`) y clic en una tabla vecina para centrarla.
- Accesibilidad: imágenes con `alt` descriptivo (o `alt=""` si son decorativas), `aria-label`
  en regiones y controles, `:focus-visible` visible (definido en `globals.css`).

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
| Cargar WhatsApp o Instagram | `src/data/site.ts` |
| Cambiar un color de marca | `@theme inline` en `src/app/globals.css` |
| Cambiar la tipografía de títulos | bloque `displayFont` en `src/app/layout.tsx` |
| Agregar o reordenar un apartado | carpeta en `src/components/sections/`, `src/app/page.tsx` y `src/data/navigation.ts` |
| Cambiar una animación del carrusel | `src/components/sections/tables/TablesCarousel.tsx` y `TableCard.tsx` |
| Ajustar la mesa/platos de Entradas por dispositivo | presets `MOBILE_SCENE` / `DESKTOP_SCENE` en `src/components/sections/starters/turntableGeometry.ts` |
| Optimizar imágenes nuevas | `npm run optimize:images` (`scripts/optimize-images.mjs`) |

## Roadmap

- **Carrito y pedido por WhatsApp**: en una etapa futura, el cliente va a poder armar su
  pedido con un carrito dinámico que reutilice los componentes y datos de la carta. Al
  confirmar, la selección se transforma en un mensaje de WhatsApp con el detalle de lo
  elegido (sin pasarela de pago en este alcance).
- **Sucursales**: mostrar la información real de las 3 sucursales (direcciones, horarios y
  cómo llegar).
- **Armado interactivo de tablas**: hoy existe la lista de precios "Tablas para armar"; falta
  el armado/personalización interactiva como etapa posterior.

## Pendientes conocidos

- Sucursales: direcciones y horarios reales de las 3 sucursales.
- WhatsApp e Instagram: URLs vacías en `src/data/site.ts`.
- Confirmar qué roll del menú corresponde a cada foto de `public/rolls/roll-*.png`.
- `DesktopNav` y `MotionProvider` están creados pero todavía sin conectar.
