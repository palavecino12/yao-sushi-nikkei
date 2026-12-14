import { formatPrice } from "@/lib/formatPrice";

type PriceListProps = {
  title: string;
  items: { label: string; price: number }[];
};

/** Lista con línea de puntos entre el producto y el precio, como en el menú. */
export function PriceList({ title, items }: PriceListProps) {
  return (
    <div>
      <h3 className="border-b-4 border-bordo pb-2 text-lg font-bold sm:text-xl">
        {title}
      </h3>
      <ul className="mt-4 space-y-2 text-base font-bold sm:text-lg">
        {items.map((item) => (
          <li key={item.label} className="flex items-baseline gap-2">
            <span>{item.label}</span>
            <span aria-hidden="true" className="flex-1 border-b-4 border-dotted border-ink/50" />
            <span className="tabular-nums">{formatPrice(item.price)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
