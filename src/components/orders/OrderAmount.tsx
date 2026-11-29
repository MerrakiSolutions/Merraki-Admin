import { formatCurrency } from "@/lib/utils";
import { Order } from "@/lib/api/orders";

export function OrderAmount({
  order,
}: {
  order: Pick<
    Order,
    "totalUsd" | "currencyCharged" | "amountCharged" | "exchangeRate"
  >;
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-foreground tabular-nums">
        {formatCurrency(order.totalUsd, "USD")}
      </p>
      {order.currencyCharged === "INR" && (
        <p className="text-xs text-muted-foreground tabular-nums">
          ₹{Number(order.amountCharged).toLocaleString("en-IN")} INR
        </p>
      )}
    </div>
  );
}
