# Guía para entender el proyecto

## Mapa de carpetas

    src/
      app/                 Rutas (App Router)
        layout.tsx         Lo que se repite en todas las páginas: <html>, fuentes, header, footer
        page.tsx           La ruta "/": solo ordena las secciones
        template.tsx       Animación de entrada al cambiar de página
        globals.css        Colores de marca, estilos base y animaciones
      components/
        layout/            Header, menú móvil, footer
        motion/            Configuración global de Motion
        sections/          Una carpeta por apartado de la home:
          hero/
          tables/          Tables.tsx, CustomTables.tsx, TablesCarousel.tsx, TableCard.tsx
          rolls/
          poke/
          starters/
          branches/
          contact/
        ui/                Piezas reutilizables: título, onda, nube, paisaje, lista de precios
      data/                Contenido: productos, precios, enlaces
      lib/                 Funciones sin interfaz (formatear precios)
      fonts/               Tipografías (Lilita One y Poppins, licencia OFL)

## Orden de lectura sugerido

1. `app/page.tsx` y `app/layout.tsx`
2. `data/tables.ts` y `components/ui/PriceList.tsx`
3. `components/sections/tables/Tables.tsx` y `TablesCarousel.tsx`
4. `components/layout/MobileMenu.tsx`

## Conceptos

### App Router
Las carpetas dentro de `app/` definen las URLs. `page.tsx` es el contenido de una ruta y
`layout.tsx` la envuelve. Si algún día creás `app/menu/page.tsx`, existe `/menu`, con el
mismo header y footer, sin configurar nada.

### Server Components y Client Components
En `app/`, todo componente es de servidor salvo que se indique lo contrario. Se convierte en
HTML antes de llegar al navegador y su código no se envía como JavaScript.

`"use client"` hace falta cuando hay estado (`useState`), efectos (`useEffect`), eventos
(`onClick`) o APIs del navegador. Acá solo pasa en `MobileMenu.tsx`. `SiteHeader` sigue
siendo de servidor aunque lo use: la marca "cliente" se pone lo más abajo posible del árbol.

### Renderizado estático
Como la home no depende de cada visitante, `npm run build` la genera una sola vez
(aparece con el símbolo ○). Si cambiás un precio, hay que volver a desplegar.

### next/image
- Genera tamaños más livianos según el dispositivo. Los PNG originales no se modifican.
- `width` y `height` (o `fill`) reservan el espacio y evitan saltos de la página.
- `sizes` le dice al navegador qué ancho va a ocupar la imagen.
- `preload` adelanta la carga de lo que se ve primero (el hero).
- `alt=""` marca una imagen como decorativa.

### next/link
`<Link>` navega sin recargar la página. Para sitios externos (WhatsApp) se usa `<a>`.
El atributo `data-scroll-behavior="smooth"` en `<html>` le avisa a Next 16 que usamos
desplazamiento suave.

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
| Cargar WhatsApp o Instagram | `data/site.ts` |
| Cambiar la fuente de títulos | el bloque `displayFont` en `app/layout.tsx` |
| Cambiar un color de marca | `@theme` en `app/globals.css` |
| Agregar una sección | crear su carpeta en `components/sections/`, sumarla en `page.tsx` y en `data/navigation.ts` |

## Ejercicio para practicar
Agregá una salsa nueva en `data/rolls.ts` y mirá cómo aparece sin tocar ningún componente.

## Imágenes generadas para la web
- `public/images/backgrounds/paisaje.webp`: versión liviana del SVG de las pagodas (1,3 MB → 250 KB).
- `public/images/textures/papel.webp`: textura de papel extraída del PDF del menú, aclarada.

## Pendiente
- Sucursales: direcciones y horarios.
- WhatsApp e Instagram.
- Saber qué roll del menú muestra cada foto de `public/rolls/roll-*.png`.
- Armado de tablas (etapa posterior).
