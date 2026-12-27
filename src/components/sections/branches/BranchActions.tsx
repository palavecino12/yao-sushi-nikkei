"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { CalendarIcon, PinIcon, TakeawayBagIcon } from "@/components/ui/Icons";
import type { Branch } from "@/data/branches";
import { sushiLibre } from "@/data/promos";
import { formatPrice } from "@/lib/formatPrice";
import { whatsappUrl } from "@/lib/whatsapp";
import { useOrder } from "@/components/order/OrderProvider";

type BranchActionsProps = {
  branch: Branch;
  onOpenMap: () => void;
  isMapLayoutOpen: boolean;
};

/** Ver mapa va primero y la acción de la sucursal queda en el segundo lugar. */
export function BranchActions({
  branch,
  onOpenMap,
  isMapLayoutOpen,
}: BranchActionsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    items,
    setBranchSlug,
    openCart,
    reservationDraft,
    saveReservationDraft,
    clearReservationDraft,
  } = useOrder();
  const isReserving = searchParams.get("modo") === "reserva";
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [people, setPeople] = useState(1);
  const peopleHelpId = useId();
  const pendingDraft =
    reservationDraft?.branchSlug === branch.slug ? reservationDraft : null;
  const total = sushiLibre.pricePerPerson * people;
  const reservationMessage = `${sushiLibre.reservationMessage}\nPersonas: ${people}\nTotal: ${formatPrice(total)}`;

  const chooseBranch = () => {
    setBranchSlug(branch.slug);
    // Si ya hay un pedido armado, volver a la carta con el carrito abierto.
    if (items.length > 0) openCart();
  };

  const openReservation = () => {
    setPeople(pendingDraft?.people ?? 1);
    setIsReservationOpen(true);
  };
  const dismissReservation = () => {
    saveReservationDraft({ branchSlug: branch.slug, people });
    setIsReservationOpen(false);
  };
  const discardReservation = () => {
    if (pendingDraft) clearReservationDraft();
    setIsReservationOpen(false);
    router.push("/");
  };
  const changeBranch = () => {
    if (pendingDraft) clearReservationDraft();
    setIsReservationOpen(false);
    document.getElementById("sucursales")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };
  const completeReservation = () => {
    if (reservationDraft?.branchSlug === branch.slug) clearReservationDraft();
    setIsReservationOpen(false);
    router.replace("/sucursales", { scroll: false });
  };

  return (
    <>
      <div className={`relative z-10 mt-5 flex flex-col items-center gap-3 px-2 md:col-span-2 md:flex-row md:justify-center ${isMapLayoutOpen ? "" : "desk:col-span-1 desk:mt-0 desk:flex-col desk:gap-5"}`}>
        {!isMapLayoutOpen && (
          <button
            type="button"
            onClick={onOpenMap}
            aria-controls={`map-${branch.slug}`}
            className="button-pill-ink w-full max-w-xs"
          >
            <PinIcon className="h-6 w-5 shrink-0 text-sol" />
            Ver mapa
          </button>
        )}
        <div className="flex w-full max-w-xs flex-col items-center gap-2">
          {isReserving ? (
            <>
              <button type="button" onClick={openReservation} className="button-pill w-full">
                <CalendarIcon className="size-6 shrink-0" />
                {pendingDraft ? "Continuar reserva" : "Reservar aquí"}
              </button>
            </>
          ) : (
            <Link href="/#menu" onClick={chooseBranch} className="button-pill w-full">
              <TakeawayBagIcon className="size-6 shrink-0" />
              Hacer pedido aquí
            </Link>
          )}
        </div>
      </div>
      {isReservationOpen && (
        <Sheet title="Reserva" onClose={dismissReservation} withHeaderWave variant="order">
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-3 pt-1 desk:px-8 desk:pb-6 desk:pt-3">
              <div className="rounded-2xl border-2 border-ink bg-white p-3 shadow-[3px_3px_0_0_var(--color-ink)] desk:p-4">
                <div className="flex gap-3 desk:gap-5">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-bordo desk:size-24">
                    <Image
                      src={sushiLibre.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 180px, 64px"
                      quality={90}
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold leading-tight desk:text-lg">Sushi libre</p>
                    <p className="mt-1 text-xs text-ink/60 desk:text-sm">{sushiLibre.paymentNote}</p>
                    <p className="mt-1 font-display text-xl leading-none text-bordo desk:mt-2 desk:text-3xl">
                      {formatPrice(sushiLibre.pricePerPerson)}
                    </p>
                  </div>
                  <div className="flex flex-col items-center gap-1 self-end">
                    <span className="text-[0.65rem] font-bold uppercase tracking-wide text-bordo">
                      Personas
                    </span>
                    <div
                      className="stepper"
                      role="group"
                      aria-label="Personas que van a comer sushi libre"
                      aria-describedby={peopleHelpId}
                    >
                      <button
                        type="button"
                        onClick={() => setPeople((current) => Math.max(1, current - 1))}
                        aria-label="Quitar una persona que va a comer sushi libre"
                      >
                        −
                      </button>
                      <span className="min-w-8 text-center font-display text-lg" aria-live="polite">
                        {people}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPeople((current) => current + 1)}
                        aria-label="Agregar una persona que va a comer sushi libre"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <p
                  id={peopleHelpId}
                  className="mt-3 border-t border-bordo/30 pt-2 text-xs font-medium text-ink/60 desk:text-sm"
                >
                  Contá solo a quienes van a comer sushi libre.
                </p>
              </div>
            </div>
            <div className="shrink-0 border-t-2 border-ink bg-white px-4 py-3 desk:px-8 desk:py-4">
              <div className="flex items-center justify-between gap-3">
                <p className="min-w-0">
                  <span className="block text-xs font-bold text-bordo">Reservás en</span>
                  <span className="block truncate font-display text-xl leading-tight text-bordo">
                    {branch.name}
                  </span>
                  <span className="block truncate text-xs font-medium text-ink/70">
                    {branch.address}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={changeBranch}
                  className="shrink-0 rounded-full border-2 border-bordo bg-white px-3 py-1.5 text-xs font-bold text-bordo shadow-[2px_2px_0_0_var(--color-ink)] active:translate-y-0.5"
                >
                  Cambiar
                </button>
              </div>
            </div>
            <div className="shrink-0 border-t-2 border-ink bg-blush px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 desk:px-8 desk:pb-6 desk:pt-5">
              <p className="mb-2 hidden justify-between text-sm font-medium desk:flex">
                <span>Personas que comen sushi libre</span>
                <span className="tabular-nums">{people}</span>
              </p>
              <div className="flex items-baseline justify-between font-display text-2xl text-bordo desk:border-t-4 desk:border-dotted desk:border-bordo/40 desk:pt-3 desk:text-3xl">
                <span>Total</span>
                <span className="tabular-nums desk:text-5xl">{formatPrice(total)}</span>
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={discardReservation}
                  className="button-outline min-w-0 flex-1 px-3"
                >
                  Cancelar
                </button>
                <a
                  href={whatsappUrl(branch.whatsapp, reservationMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={completeReservation}
                  className="add-button min-w-0 flex-1 px-3"
                >
                  Reservar
                </a>
              </div>
            </div>
          </div>
        </Sheet>
      )}
    </>
  );
}
