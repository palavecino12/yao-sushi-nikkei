"use client";

// Client Component: la mesa gira siguiendo un scroll horizontal nativo con
// scroll-snap (un freno por plato). Motion traduce ese scroll a rotación y
// anima el plato que queda en el foco; el gesto táctil sigue siendo del browser.
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import type { Starter } from "@/data/starters";
import { formatPrice } from "@/lib/formatPrice";
import { StarterPlate } from "./StarterPlate";

/*
 * Ajustes de la mesa en mobile. Para moverla o cambiarle el tamaño, tocá
 * estos valores: `size` es el diámetro, `x` el centro horizontal respecto del
 * borde izquierdo de la sección y `y` el centro vertical dentro de su visor.
 * En escritorio la geometría está en las clases `lg:` del contenedor de la mesa.
 */
const MESA_MOBILE = {
  size: "min(94vw, 60svh)",
  x: "10vw",
  y: "50%",
};

export function StartersTurntable({ starters }: { starters: Starter[] }) {
  const reduceMotion = useReducedMotion();
  const total = starters.length;
  const degreesPerStep = 360 / total;

  const scrollerRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  // Ancho de cada parada (una pantalla del scroller): se mide en el cliente.
  const stepPx = useMotionValue(1);

  const { scrollX } = useScroll({ container: scrollerRef });
  // La mesa acompaña el gesto con un leve retardo y se asienta suave.
  const smoothScrollX = useSpring(scrollX, {
    stiffness: 120,
    damping: 20,
    mass: 0.6,
  });
  const trackedScrollX = reduceMotion ? scrollX : smoothScrollX;

  const progress = useTransform(() => {
    const step = stepPx.get();
    if (step <= 0) return 0;
    const value = trackedScrollX.get() / step;
    return Math.min(total - 1, Math.max(0, value));
  });

  // Cada parada gira la mesa 72° y deja el plato siguiente en el foco.
  const rotation = useTransform(progress, (value) => value * degreesPerStep);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    function measure() {
      const width = scroller!.clientWidth;
      if (width <= 0) return;

      stepPx.set(width);
      // Al cambiar el tamaño se mantiene el mismo plato en el foco.
      scroller!.scrollTo({
        left: activeIndexRef.current * width,
        behavior: "instant",
      });
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);

    return () => observer.disconnect();
  }, [stepPx]);

  useMotionValueEvent(scrollX, "change", (x) => {
    const step = stepPx.get();
    if (step <= 0) return;

    const index = Math.min(total - 1, Math.max(0, Math.round(x / step)));
    activeIndexRef.current = index;
    setActiveIndex((previous) => (previous === index ? previous : index));
  });

  function goTo(index: number) {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const width = scroller.clientWidth;
    if (width <= 0) return;

    const target = Math.min(total - 1, Math.max(0, index));
    scroller.scrollTo({
      left: target * width,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const moves: Record<string, number> = {
      ArrowLeft: activeIndexRef.current - 1,
      ArrowRight: activeIndexRef.current + 1,
      Home: 0,
      End: total - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      goTo(moves[event.key]);
    }
  }

  // El scroller invisible tapa la mesa para capturar el arrastre. Si fue un
  // clic, busca el plato que está en esa dirección y lo gira hasta el foco.
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const table = tableRef.current;
    if (!table) return;

    const rect = table.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy);
    // Ignoramos el centro de la mesa, los clics fuera de ella y los que caen en el borde.
    if (distance < rect.width * 0.06 || distance > rect.width / 2) return;

    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const raw = activeIndexRef.current - angle / degreesPerStep;
    const index = ((Math.round(raw) % total) + total) % total;
    goTo(index);
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col lg:block">
      {/* En escritorio el visor recorta la mesa gigante; en mobile entra entera. */}
      <div
        style={
          {
            "--mesa-size": MESA_MOBILE.size,
            "--mesa-x": MESA_MOBILE.x,
            "--mesa-y": MESA_MOBILE.y,
          } as CSSProperties
        }
        className="relative h-[calc(var(--mesa-size)+1rem)] w-full shrink-0 overflow-hidden lg:absolute lg:inset-0 lg:h-full"
      >
        <div
          ref={tableRef}
          className="absolute top-[var(--mesa-y)] left-[var(--mesa-x)] size-[var(--mesa-size)] -translate-x-1/2 -translate-y-1/2 lg:top-1/2 lg:left-[calc(58vw-min(108vw,180svh))] lg:size-[min(108vw,180svh)] lg:translate-x-0"
        >
          {/* Mesa y platos giran juntos; es una capa visual, la navegación está en el scroller. */}
          <motion.div aria-hidden="true" style={{ rotate: rotation }} className="absolute inset-0">
            <Image
              src="/table/mesa.png"
              alt=""
              fill
              sizes="(min-width: 1024px) 108vw, 120vw"
              draggable={false}
              className="pointer-events-none select-none object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.42)]"
            />
            {starters.map((starter, index) => (
              <StarterPlate
                key={starter.name}
                starter={starter}
                index={index}
                total={total}
                progress={progress}
              />
            ))}
          </motion.div>
        </div>

        <div
          ref={scrollerRef}
          role="region"
          aria-roledescription="carrusel"
          aria-label="Entradas"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onClick={handleClick}
          className="absolute inset-0 z-20 snap-x snap-mandatory cursor-pointer overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex h-full" style={{ width: `${total * 100}%` }}>
            {starters.map((starter) => (
              <li
                key={starter.name}
                className="h-full shrink-0 snap-start"
                style={{ width: `${100 / total}%` }}
              >
                <span className="sr-only">
                  {`${starter.name}, ${formatPrice(starter.price)}`}
                </span>
              </li>
            ))}
          </ul>
        </div>

      </div>

      <StarterInfo starters={starters} activeIndex={activeIndex} />
    </div>
  );
}

type StarterInfoProps = {
  starters: Starter[];
  activeIndex: number;
};

/** Nombre y precio de la entrada activa, con la misma entrada animada que las tablas. */
function StarterInfo({ starters, activeIndex }: StarterInfoProps) {
  const reduceMotion = useReducedMotion();
  const starter = starters[activeIndex];

  return (
    <div className="relative z-30 flex w-full flex-1 flex-col items-center justify-center px-4 pb-2 pt-3 text-center lg:absolute lg:left-[61%] lg:top-1/2 lg:w-[35%] lg:max-w-md lg:-translate-y-1/2 lg:items-start lg:px-0 lg:py-0 lg:text-left">
      <div
        aria-live="polite"
        aria-atomic="true"
        className="flex min-h-[7.5rem] items-center justify-center lg:min-h-[13rem] lg:justify-start"
      >
        <motion.div
          key={starter.name}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.45,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex flex-col items-center lg:items-start"
        >
          <h3 className="title-sticker title-sticker-light text-[1.75rem] leading-[1.08] sm:text-4xl lg:text-5xl">
            {starter.name}
          </h3>
          <p className="mt-3 rounded-full bg-white px-5 py-1 font-display text-2xl leading-tight text-bordo sm:text-3xl">
            {formatPrice(starter.price)}
          </p>
        </motion.div>
      </div>

      <p className="text-xs text-white/70">Deslizá la mesa para girar</p>
    </div>
  );
}
