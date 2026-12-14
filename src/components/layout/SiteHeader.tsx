import Image from "next/image";
import Link from "next/link";
import { sections } from "@/data/navigation";
import { MobileMenu } from "./MobileMenu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 bg-bordo text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-display text-3xl">
          <span className="grid size-12 place-items-center rounded-full bg-white">
            <Image src="/images/brand/logo-vtracer-color.svg" alt="" width={44} height={34} />
          </span>
          YAO
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex gap-1">
            {sections.map((section) => (
              <li key={section.id}>
                <Link
                  href={`/#${section.id}`}
                  className="block rounded-full px-4 py-2 text-sm font-medium hover:bg-white hover:text-bordo"
                >
                  {section.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <MobileMenu />
      </div>
    </header>
  );
}
