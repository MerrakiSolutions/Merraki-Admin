"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { LeadBreakdownItem } from "@/lib/api/dashboard";

const COLORS = ["#f97316", "#fb923c", "#fdba74", "#fed7aa"];

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl shadow-warm-md px-4 py-3 text-sm">
      <p className="font-bold text-foreground">{payload[0]?.name}</p>
      <p className="text-muted-foreground text-xs mt-0.5">
        {payload[0]?.value} leads · {payload[0]?.payload?.percentage}%
      </p>
    </div>
  );
};

export function LeadBreakdownChart({ data }: { data: LeadBreakdownItem[] }) {
  if (!data.length)
    return (
      <p className="text-sm text-muted-foreground text-center py-8">
        No data yet
      </p>
    );

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <ResponsiveContainer width={140} height={140}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={42}
            outerRadius={65}
            dataKey="count"
            nameKey="resultType"
            paddingAngle={3}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      <div className="flex flex-col gap-2.5 flex-1 min-w-0">
        {data.map((item, i) => (
          <div key={item.resultType} className="flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ background: COLORS[i % COLORS.length] }}
            />
            <span className="text-sm text-foreground font-medium truncate flex-1">
              {item.resultType}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums shrink-0">
              {item.count} · {item.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
