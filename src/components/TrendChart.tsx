"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export function TrendChart({
  data,
}: {
  data: { date: string; score: number; habits?: number }[];
}) {
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke="#27272a" strokeDasharray="2 4" />
          <XAxis
            dataKey="date"
            stroke="#71717a"
            tick={{ fontSize: 10, fontFamily: "ui-monospace" }}
          />
          <YAxis
            domain={[0, 100]}
            stroke="#71717a"
            tick={{ fontSize: 10, fontFamily: "ui-monospace" }}
          />
          <Tooltip
            contentStyle={{
              background: "#0a0a0a",
              border: "1px solid #27272a",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: "#a1a1aa" }}
          />
          <Line type="monotone" dataKey="score" stroke="#dc2626" strokeWidth={2} dot={{ r: 3, fill: "#dc2626" }} />
          {data[0]?.habits != null && (
            <Line type="monotone" dataKey="habits" stroke="#22c55e" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
