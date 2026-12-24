import { getImageProps } from "next/image";
import { useEffect, useState, type RefObject } from "react";

export type PreloadImage = { src: string; sizes: string; quality?: number };

// Se guardan las referencias para que el navegador no descarte lo ya descargado.
const preloaded = new Map<string, HTMLImageElement>();

function preload({ src, sizes, quality }: PreloadImage) {
  const key = `${src}|${sizes}|${quality}`;
  if (preloaded.has(key)) return;
  // Mismo `srcset` que genera <Image fill>: así se pide exactamente el mismo archivo.
  const { props } = getImageProps({ src, sizes, quality, alt: "", fill: true });
  const image = new Image();
  image.sizes = sizes;
  if (props.srcSet) image.srcset = props.srcSet;
  image.src = props.src;
  preloaded.set(key, image);
}

/**
 * Descarga las fotos de un apartado cuando está a dos pantallas de verse, para que
 * al cambiar de modo o deslizar ya estén. Devuelve `true` a partir de ese momento.
 * `images` tiene que ser una constante definida fuera del componente.
 */
export function usePreloadImages(
  ref: RefObject<HTMLElement | null>,
  images: PreloadImage[],
) {
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // En táctil scrollea `.page-scroll` y no el documento: el margen de
    // anticipación solo funciona si se mide contra el contenedor que scrollea.
    const page = element.closest(".page-scroll");
    const root = page && getComputedStyle(page).overflowY === "auto" ? page : null;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        images.forEach(preload);
        setIsNear(true);
      },
      { root, rootMargin: "200% 0px" },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [images, ref]);

  return isNear;
}
