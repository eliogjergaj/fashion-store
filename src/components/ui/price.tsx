import { discountPercent, effectivePrice, formatPrice, isOnSale } from "@/lib/format";

export function Price({
  price,
  salePrice,
  size = "sm",
  showPercent = false,
}: {
  price: number;
  salePrice: number | null;
  size?: "sm" | "lg";
  showPercent?: boolean;
}) {
  const sale = isOnSale({ price, salePrice });
  const current = effectivePrice({ price, salePrice });
  const text = size === "lg" ? "text-lg md:text-xl" : "text-[0.8125rem]";
  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 ${text}`}>
      <span className={sale ? "text-sale" : ""}>
        {sale && <span className="sr-only">Çmimi aktual: </span>}
        {formatPrice(current)}
      </span>
      {sale && (
        <>
          <s className="text-stone-500">
            <span className="sr-only">Çmimi i mëparshëm: </span>
            {formatPrice(price)}
          </s>
          {showPercent && <span className="text-xs text-sale">-{discountPercent({ price, salePrice })}%</span>}
        </>
      )}
    </div>
  );
}
