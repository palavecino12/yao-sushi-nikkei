# Guía para entender el proyecto

## Mapa de carpetas

    src/
      app/                 Rutas (App Router)
        layout.tsx         Lo que se repite en todas las páginas: <html>, fuentes, header y providers
        page.tsx           Portada "/": hero + intro del menú + carta, una pantalla por apartado (scroll-snap)
        sucursales/page.tsx Sucursales "/sucursales": una pantalla por sucursal con scroll-snap
        template.tsx       Animación de entrada al cambiar de página
        globals.css        Colores de marca, estilos base y animaciones
      components/
        layout/            Header (marca + botón Sucursales o Menú), nav, footer
        motion/            Configuración global de Motion (montada en layout) y Reveal
        sections/          Una carpeta por apartado:
          hero/            Hero (logo, título, botones, nubes y paisaje)
          menu/            MenuIntro: portada de la carta con el índice de apartados
          tables/          Tables.tsx, TablesExperience.tsx, TablesCarousel.tsx, TableCard.tsx
          rolls/
          poke/
          starters/
          branches/        Branches, BranchesIntro, BranchScene, BranchActions, BranchesOutro
          contact/
        ui/                Piezas reutilizables: título, onda, nube, paisaje, lista de precios,
                           remolino, estrellitas, gato con aro e íconos
      data/                Contenido: productos, precios, sucursales, enlaces
      lib/                 Funciones sin interfaz (formatear precios, links de WhatsApp)
      fonts/               Tipografías (Lilita One y Poppins, licencia OFL)

## Orden de lectura sugerido

1. `app/layout.tsx`, `app/page.tsx` y `app/sucursales/page.tsx`
2. `components/sections/hero/Hero.tsx` y `components/layout/SiteHeader.tsx`
3. `data/branches.ts` y `components/sections/branches/BranchActions.tsx`
4. `data/tables.ts` y `components/ui/PriceList.tsx`
5. `components/sections/tables/Tables.tsx`, `TablesExperience.tsx` y `TablesCarousel.tsx`
6. `components/layout/DesktopNav.tsx`

## Conceptos

### App Router
Las carpetas dentro de `app/` definen las URLs. `page.tsx` es el contenido de una ruta y
`layout.tsx` la envuelve. Hoy hay dos rutas: `/` (hero + carta) y `/sucursales`. El header se
comparte desde el layout; el footer se incluye en las páginas que lo necesitan. La vieja
`/menu` se redirige a `/` desde `next.config.ts` (`redirects`), para que los links ya
compartidos no se rompan.

`SiteHeader` muestra siempre la marca (link a `/`). En `/` suma el botón `Sucursales` (siempre
visible, también en mobile; en desktop se agrega el link `Menú`); en `/sucursales` el botón
pasa a ser `Menú` (`/#menu`) y el link de desktop no se repite. Ambos botones comparten el
estilo sticker (`.sticker-button`).

### Server Components y Client Components
En `app/`, todo componente es de servidor salvo que se indique lo contrario. Se convierte en
HTML antes de llegar al navegador y su código no se envía como JavaScript.

`"use client"` hace falta cuando hay estado (`useState`), efectos (`useEffect`), eventos
(`onClick`) o APIs del navegador. Pasa, por ejemplo, en `SiteHeader` (usa `usePathname`) y
los carruseles. Los límites cliente se ponen lo más abajo posible del árbol.

### Renderizado estático
Como las páginas no dependen de cada visitante, `npm run build` las genera una sola vez
(aparece con el símbolo ○). Si cambiás un precio o una sucursal, hay que volver a desplegar.

### Scroll por pantallas
La portada con la carta (`/`) y las sucursales (`/sucursales`) usan `scroll-snap-type: y mandatory`. Se
activa con `html:has(.menu-snap, .sucursales-snap)` y las secciones hijas de
`<main className="menu-snap">` o `<main className="sucursales-snap">` llevan
`scroll-snap-align: start`. La primera pantalla de `/` es el hero.

Los índices (la barra de `MenuIntro` y la de `BranchesIntro`) son `<a href="#id">` y
`SmoothHashScroll` (montado en `layout.tsx`) les anima el scroll al tocarlos con
`scrollIntoView` nativo. Es solo por click: no hay `scroll-behavior: smooth` global, para no
competir con el gesto del dedo. Mientras viaja se apaga el snap con `html.snap-off` y se
vuelve a prender al llegar; con “reducir movimiento” salta directo.

### next/image
- Genera tamaños más livianos según el dispositivo. Los PNG originales no se modifican.
- `width` y `height` (o `fill`) reservan el espacio y evitan saltos de la página.
- `sizes` le dice al navegador qué ancho va a ocupar la imagen.
- `preload` adelanta la carga de lo que se ve primero (el hero).
- `alt=""` marca una imagen como decorativa.

### next/link
`<Link>` navega sin recargar la página. Para sitios externos (WhatsApp, Google Maps) se usa
`<a>`. El atributo `data-scroll-behavior="smooth"` en `<html>` le avisa a Next 16 que usamos
desplazamiento suave.

### Portada (hero)
`Hero` centra logo, título y botones en el espacio libre. El paisaje (`Landscape`) es el fondo:
va anclado al pie, detrás del contenido, y se sale por los costados (`143vw` en mobile,
`110vw` en tablet y `80vw` en desktop), recortado por la sección. `LandscapeBackdrop` junta esa
capa (paisaje al `60%` de opacidad) y la comparten el inicio, “Nuestro menú” y “Te esperamos”;
cada pantalla le pasa sus propias nubes. Las nubes van en la misma capa de fondo, cerca de las
pagodas, y usan `.hero-cloud` para mecerse despacio en su lugar (solo con movimiento activo).

### Pantallas de sucursales
`/sucursales` copia el look de las historias de Instagram: una intro “¿Dónde encontrarnos?”,
una pantalla por sucursal y un cierre hacia el menú.

- La barra negra de la intro es un índice: cada columna es un `<a href="#slug">` que lleva a la
  `<section id="slug">` de esa sucursal (el `slug` sale de `data/branches.ts`). Es un ancla de
  la misma página, por eso se usa `<a>` y no `<Link>`.
- Cada pantalla muestra el título, la dirección, los servicios y un iframe de Google Maps con
  `output=embed` (carga diferida con `loading="lazy"`), y al final las acciones: WhatsApp y
  “Ver en Maps”, que abre el enlace propio de cada sucursal en una pestaña nueva.
- El orden de las pantallas es el orden del arreglo en `data/branches.ts`.
- `Swirl` (fondo) y `Sparkles` (estrellitas) son componentes de servidor: solo dibujan SVG y
  el titilar es CSS puro (`.twinkle`). `Reveal` es el único Client Component nuevo: usa Motion
  para que cada tarjeta suba y aparezca al verse.
- `short:` es una variante propia de Tailwind (ver `@custom-variant` en `globals.css`): aplica
  estilos solo en pantallas de menos de 44rem de alto, para que todo entre sin scroll interno.

### next/font
`next/font/local` sirve las tipografías desde el propio proyecto y crea una variable CSS.
`globals.css` la convierte en las clases `font-display` y `font-sans`.

### Tailwind 4
No hay `tailwind.config`: los colores se declaran en `@theme` dentro de `globals.css`.
`--color-bordo` habilita `bg-bordo`, `text-bordo`, `border-bordo`.

## Tareas frecuentes

| Quiero... | Toco... |
| --- | --- |
| Cambiar un precio o un roll | `data/` |
| Cambiar dirección, WhatsApp o link de Maps de una sucursal | `data/branches.ts` |
| Cargar Instagram | `data/site.ts` |
| Cambiar el fondo, las estrellitas o el gato de las pantallas de sucursales | `components/ui/Swirl.tsx`, `Sparkles.tsx` y `LogoBadge.tsx` |
| Cambiar la fuente de títulos | el bloque `displayFont` en `app/layout.tsx` |
| Cambiar un color de marca | `@theme` en `app/globals.css` |
| Cambiar el tamaño del paisaje o el movimiento de las nubes del hero | `components/sections/hero/Hero.tsx` y `.hero-cloud` en `app/globals.css` |
| Agregar una sección al menú | crear su carpeta en `components/sections/`, sumarla en `app/page.tsx` y en `data/navigation.ts` |

## Ejercicio para practicar
Agregá una salsa nueva en `data/rolls.ts` y mirá cómo aparece sin tocar ningún componente.

## Imágenes generadas para la web
- `public/images/backgrounds/paisaje.webp`: versión liviana del SVG de las pagodas (1,3 MB → 250 KB).
- Papel del fondo y del header claro: mosaico `public/images/backgrounds/papel.webp` (`--paper-texture` y `--paper-size` en `src/app/globals.css`, clases `.paper-bg` y `.paper-wave`).

## Pendiente
- Sucursales: horarios y confirmar el mapeo de links de Maps.
- Instagram.
- Saber qué roll del menú muestra cada foto de `public/rolls/roll-*.png`.
- Carrito y flujo de pedido por WhatsApp reutilizando el menú.
