"use client";

import { discountPercent, effectivePrice, formatPrice, isOnSale } from "@/lib/format";
import { useI18n } from "@/components/providers/i18n-provider";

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
  const { t } = useI18n();
  const sale = isOnSale({ price, salePrice });
  const current = effectivePrice({ price, salePrice });
  const text = size === "lg" ? "text-lg md:text-xl" : "text-[0.8125rem]";
  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 ${text}`}>
      <span className={sale ? "text-sale" : ""}>
        {sale && <span className="sr-only">{t.product.currentPrice}</span>}
        {formatPrice(current)}
      </span>
      {sale && (
        <>
          <s className="text-stone-500">
            <span className="sr-only">{t.product.previousPrice}</span>
            {formatPrice(price)}
          </s>
          {showPercent && <span className="text-xs text-sale">-{discountPercent({ price, salePrice })}%</span>}
        </>
      )}
    </div>
  );
}
