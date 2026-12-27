import { PriceList } from "@/components/ui/PriceList";
import { promos, type Promo, type Weekday } from "@/data/promos";

/** La promo de hoy va arriba de todo, así se ve sin scrollear. */
function sortTodayFirst(schedule: Promo["schedule"], day: Weekday | null) {
  if (day === null) return schedule;
  return [...schedule].sort(
    (first, second) => Number(second.days.includes(day)) - Number(first.days.includes(day)),
  );
}

/** Todas las promos cargadas en `data/promos.ts`, con la de hoy resaltada. */
export function PromoList({ day }: { day: Weekday | null }) {
  return (
    <div className="space-y-6">
      {promos.map((promo) => (
        <section key={promo.id} aria-label={promo.name}>
          <h3 className="menu-product-name text-2xl">{promo.name}</h3>
          <ul className="mt-2 space-y-3">
            {sortTodayFirst(promo.schedule, day).map((group) => {
              const isToday = day !== null && group.days.includes(day);
              return (
                <li
                  key={group.label}
                  className={`relative rounded-2xl border-2 bg-white px-3 py-2.5 ${
                    isToday ? "border-ink shadow-[4px_4px_0_0_var(--color-sol)]" : "border-bordo/30"
                  }`}
                >
                  {isToday && (
                    <span className="absolute right-3 top-2 rounded-full bg-sol px-2.5 py-0.5 font-display text-base text-white">
                      Hoy
                    </span>
                  )}
                  <PriceList
                    title={group.label}
                    items={group.items.map((item) => ({ label: item.label, price: item.price }))}
                  />
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-center text-xs font-medium text-ink/70">{promo.conditions}</p>
        </section>
      ))}
    </div>
  );
}
