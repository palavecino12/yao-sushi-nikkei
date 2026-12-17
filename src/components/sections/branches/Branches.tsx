import Link from "next/link";
import { Cloud } from "@/components/ui/Cloud";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { branches } from "@/data/branches";
import { BranchCard } from "./BranchCard";

export function Branches() {
  return (
    <section
      id="sucursales"
      className="relative flex min-h-[calc(100dvh-4rem)] flex-col overflow-hidden px-4 pb-16 pt-10 sm:pt-14"
    >
      <Cloud variant={3} className="left-[-4rem] top-8 w-44 opacity-40 sm:w-64" />
      <Cloud variant={2} className="bottom-8 right-[-4rem] w-44 opacity-40 sm:w-64" />

      <div className="relative mx-auto w-full max-w-6xl">
        <div className="text-center">
          <SectionTitle>Sucursales</SectionTitle>
          <p className="mx-auto mt-4 max-w-lg text-base sm:text-lg">
            Elegí el local que más te quede cómodo para ver cómo llegar y hacer tu
            pedido por WhatsApp.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {branches.map((branch) => (
            <BranchCard key={branch.slug} branch={branch} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="title-sticker text-3xl sm:text-4xl">
            ¿Ya sabés qué querés?
          </p>
          <Link href="/menu" className="button-solid mt-4 inline-block">
            Mirá nuestro menú
          </Link>
        </div>
      </div>
    </section>
  );
}
