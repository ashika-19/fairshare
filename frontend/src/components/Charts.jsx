import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "../utils/money";

const COLORS = [
  "#f0c14b",
  "#b8860b",
  "#f8dc86",
  "#8a6508",
  "#d9a62e",
  "#a8a293",
  "#6b5b2a",
  "#e7d7a7",
];

const tooltipStyle = {
  contentStyle: {
    background: "var(--surface)",
    border: "1px solid var(--line)",
    borderRadius: 10,
  },
  itemStyle: { color: "var(--ink)" },
  labelStyle: { color: "var(--muted)" },
};

const titleCase = (text) => text.charAt(0) + text.slice(1).toLowerCase();

const monthLabel = (month) => {
  const [year, m] = month.split("-").map(Number);
  return new Date(year, m - 1, 1).toLocaleString("en-IN", { month: "short" });
};

export function CategoryPie({ data }) {
  const rows = data.map((d) => ({
    name: titleCase(d.category),
    value: d.amountPaise,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={rows}
          dataKey="value"
          nameKey="name"
          innerRadius={60}
          outerRadius={95}
          paddingAngle={2}
        >
          {rows.map((row, i) => (
            <Cell
              key={row.name}
              fill={COLORS[i % COLORS.length]}
              stroke="none"
            />
          ))}
        </Pie>
        <Tooltip formatter={(value) => formatMoney(value)} {...tooltipStyle} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function MonthlyBar({ data }) {
  const rows = data.map((d) => ({
    name: monthLabel(d.month),
    amount: d.amountPaise,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={rows}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis
          dataKey="name"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--muted)" }}
        />
        <YAxis
          width={56}
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--muted)", fontSize: 12 }}
          tickFormatter={(paise) =>
            `₹${(paise / 100).toLocaleString("en-IN", { notation: "compact" })}`
          }
        />
        <Tooltip
          formatter={(value) => [formatMoney(value), "Your share"]}
          cursor={{ fill: "var(--line)", opacity: 0.4 }}
          {...tooltipStyle}
        />
        <Bar dataKey="amount" fill="var(--brand)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
