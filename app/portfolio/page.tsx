"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import { TrendingUp, TrendingDown, Shield, Activity, BarChart2, AlertTriangle } from 'lucide-react';
import { MOCK_USER, ASSET_COLORS } from "@/lib/data";
import { staggerContainer, fadeInUp } from "@/lib/motion";
import { Reveal } from "@/components/Reveal";
import { useTranslations } from "next-intl";

// ─── Mock Holdings ────────────────────────────────────────────────────────────
const HOLDINGS = [
  {
    assetId: "bitcoin",
    symbol: "BTC",
    name: "Bitcoin",
    amount: 0.8412,
    avgBuyPrice: 38_200,
    currentPrice: 67_450,
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Bitcoin.svg/1280px-Bitcoin.svg.png",
    color: "#F7931A",
  },
  {
    assetId: "ethereum",
    symbol: "ETH",
    name: "Ethereum",
    amount: 6.24,
    avgBuyPrice: 2_100,
    currentPrice: 3_480,
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Bitcoin.svg/1280px-Bitcoin.svg.png",
    color: "#627EEA",
  },
  {
    assetId: "solana",
    symbol: "SOL",
    name: "Solana",
    amount: 42.5,
    avgBuyPrice: 88,
    currentPrice: 172,
    image: "https://s2.coinmarketcap.com/static/img/coins/200x200/1027.png",
    color: "#9945FF",
  },
  {
    assetId: "bnb",
    symbol: "BNB",
    name: "BNB",
    amount: 12.1,
    avgBuyPrice: 280,
    currentPrice: 598,
    image: "https://upload.wikimedia.org/wikipedia/en/b/b9/Solana_logo.png",
    color: "#F3BA2F",
  },
  {
    assetId: "xrp",
    symbol: "XRP",
    name: "XRP",
    amount: 4_200,
    avgBuyPrice: 0.42,
    currentPrice: 0.61,
    image: "https://upload.wikimedia.org/wikipedia/commons/1/1c/BNB%2C_native_cryptocurrency_for_the_Binance_Smart_Chain.svg",
    color: "#00AAE4",
  },
  {
    assetId: "avalanche",
    symbol: "AVAX",
    name: "Avalanche",
    amount: 28.3,
    avgBuyPrice: 22,
    currentPrice: 38.5,
    image: "https://image.coinpedia.org/wp-content/uploads/2026/07/07164153/xrp-price-eyes-breakout-as-etf-inflows-stay-strong-1.webp",
    color: "#E84142",
  },
];

// ─── Mock Performance Data ────────────────────────────────────────────────────
const PERF_DATA: Record<string, { date: string; portfolio: number; btc: number }[]> = {
  "1W": [
    { date: "Mon", portfolio: 78_200, btc: 62_100 },
    { date: "Tue", portfolio: 79_800, btc: 63_400 },
    { date: "Wed", portfolio: 78_900, btc: 61_800 },
    { date: "Thu", portfolio: 81_200, btc: 64_200 },
    { date: "Fri", portfolio: 82_500, btc: 65_800 },
    { date: "Sat", portfolio: 83_100, btc: 66_400 },
    { date: "Sun", portfolio: 84_320, btc: 67_450 },
  ],
  "1M": [
    { date: "Jan 1", portfolio: 68_000, btc: 52_000 },
    { date: "Jan 8", portfolio: 70_200, btc: 54_100 },
    { date: "Jan 15", portfolio: 72_800, btc: 57_300 },
    { date: "Jan 22", portfolio: 75_400, btc: 60_200 },
    { date: "Jan 29", portfolio: 78_100, btc: 63_800 },
    { date: "Feb 5", portfolio: 80_600, btc: 65_100 },
    { date: "Feb 12", portfolio: 84_320, btc: 67_450 },
  ],
  "3M": [
    { date: "Nov", portfolio: 55_000, btc: 38_000 },
    { date: "Nov 15", portfolio: 59_200, btc: 42_100 },
    { date: "Dec", portfolio: 62_800, btc: 46_300 },
    { date: "Dec 15", portfolio: 67_400, btc: 51_200 },
    { date: "Jan", portfolio: 71_100, btc: 55_800 },
    { date: "Jan 15", portfolio: 76_600, btc: 61_100 },
    { date: "Feb", portfolio: 84_320, btc: 67_450 },
  ],
  "1Y": [
    { date: "Mar '23", portfolio: 32_000, btc: 28_000 },
    { date: "Jun '23", portfolio: 41_200, btc: 30_100 },
    { date: "Sep '23", portfolio: 48_800, btc: 26_300 },
    { date: "Dec '23", portfolio: 57_400, btc: 42_200 },
    { date: "Mar '24", portfolio: 68_100, btc: 52_800 },
    { date: "Jun '24", portfolio: 76_600, btc: 61_100 },
    { date: "Feb '24", portfolio: 84_320, btc: 67_450 },
  ],
};

// ─── Risk Metrics ─────────────────────────────────────────────────────────────
const RISK_METRICS = [
  {
    key: "sharpe",
    labelKey: "portfolio.sharpeRatio",
    value: 2.14,
    unit: "",
    description: "portfolio.sharpeDesc",
    icon: Activity,
    color: "#00D4AA",
    min: 0,
    max: 3,
    good: true,
  },
  {
    key: "drawdown",
    labelKey: "portfolio.maxDrawdown",
    value: -18.4,
    unit: "%",
    description: "portfolio.drawdownDesc",
    icon: AlertTriangle,
    color: "#E84142",
    min: -50,
    max: 0,
    good: false,
  },
  {
    key: "beta",
    labelKey: "portfolio.beta",
    value: 0.87,
    unit: "",
    description: "portfolio.betaDesc",
    icon: BarChart2,
    color: "#627EEA",
    min: 0,
    max: 2,
    good: true,
  },
  {
    key: "volatility",
    labelKey: "portfolio.volatility",
    value: 24.6,
    unit: "%",
    description: "portfolio.volatilityDesc",
    icon: Shield,
    color: "#F3BA2F",
    min: 0,
    max: 60,
    good: false,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmt(n: number, decimals = 2) {
  return (n ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function fmtUSD(n: number) {
  return "$" + fmt(n, 2);
}

function pct(n: number) {
  const sign = n >= 0 ? "+" : "";
  return sign + fmt(n, 2) + "%";
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="glass border border-white/10 rounded-xl px-4 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
      <p className="text-xs text-[#94A3B8] mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 text-sm">
          <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-[#94A3B8]">{entry.name}:</span>
          <span className="text-white font-semibold">{fmtUSD(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Donut Center Label ───────────────────────────────────────────────────────
function DonutLabel({ total }: { total: number }) {
  return (
    <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
      <tspan x="50%" dy="-0.6em" fontSize="13" fill="#94A3B8">
        Total Value
      </tspan>
      <tspan x="50%" dy="1.5em" fontSize="18" fontWeight="700" fill="#ffffff">
        ${(total / 1000).toFixed(1)}K
      </tspan>
    </text>
  );
}

// ─── Gauge Bar ────────────────────────────────────────────────────────────────
function GaugeBar({
  value,
  min,
  max,
  color,
}: {
  value: number;
  min: number;
  max: number;
  color: string;
}) {
  const pctFill = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  return (
    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-3">
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        whileInView={{ width: `${pctFill}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
      />
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function PortfolioPage() {
  const t = useTranslations();
  const [timeRange, setTimeRange] = useState<"1W" | "1M" | "3M" | "1Y">("1M");

  const holdings = useMemo(() => {
    return HOLDINGS.map((h) => {
      const currentValue = h.amount * h.currentPrice;
      const costBasis = h.amount * h.avgBuyPrice;
      const pnlAbs = currentValue - costBasis;
      const pnlPct = ((currentValue - costBasis) / costBasis) * 100;
      return { ...h, currentValue, costBasis, pnlAbs, pnlPct };
    });
  }, []);

  const totalValue = useMemo(
    () => holdings.reduce((acc, h) => acc + h.currentValue, 0),
    [holdings]
  );

  const totalCost = useMemo(
    () => holdings.reduce((acc, h) => acc + h.costBasis, 0),
    [holdings]
  );

  const totalPnL = totalValue - totalCost;
  const totalPnLPct = ((totalValue - totalCost) / totalCost) * 100;

  const pieData = useMemo(
    () =>
      holdings.map((h) => ({
        name: h.symbol,
        value: h.currentValue,
        color: h.color,
      })),
    [holdings]
  );

  const perfData = PERF_DATA[timeRange] ?? PERF_DATA["1M"];

  const timeRanges: ("1W" | "1M" | "3M" | "1Y")[] = ["1W", "1M", "3M", "1Y"];

  return (
    <main className="min-h-screen bg-[#020617] pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1400px] mx-auto space-y-10">

        {/* ── Header ── */}
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#00D4AA] mb-2">
                {t("portfolio.eyebrow")}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {t("portfolio.title")}
              </h1>
              <p className="mt-2 text-[#94A3B8] text-sm leading-relaxed">
                {t("portfolio.subtitle")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="glass border border-white/8 rounded-xl px-5 py-3 text-right">
                <p className="text-xs text-[#94A3B8]">{t("portfolio.totalValue")}</p>
                <p className="text-2xl font-bold text-white tracking-tight">
                  {fmtUSD(totalValue)}
                </p>
                <p className={`text-xs font-semibold mt-0.5 ${totalPnL >= 0 ? "text-[#00D4AA]" : "text-[#E84142]"}`}>
                  {totalPnL >= 0 ? "+" : ""}{fmtUSD(totalPnL)} ({pct(totalPnLPct)})
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* ── Summary Stats ── */}
        <Reveal>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {[
              {
                label: t("portfolio.statPortfolioValue"),
                value: fmtUSD(totalValue),
                sub: pct(totalPnLPct),
                positive: totalPnL >= 0,
                icon: Activity,
              },
              {
                label: t("portfolio.statTotalCost"),
                value: fmtUSD(totalCost),
                sub: t("portfolio.statCostBasis"),
                positive: true,
                icon: BarChart2,
              },
              {
                label: t("portfolio.statUnrealizedPnL"),
                value: (totalPnL >= 0 ? "+" : "") + fmtUSD(totalPnL),
                sub: pct(totalPnLPct),
                positive: totalPnL >= 0,
                icon: TrendingUp,
              },
              {
                label: t("portfolio.statAssets"),
                value: String(holdings.length),
                sub: t("portfolio.statAssetsHeld"),
                positive: true,
                icon: Shield,
              },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                variants={fadeInUp}
                className="glass border border-white/8 rounded-2xl p-5 hover:border-[#00D4AA]/20 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]"
              >
                <div className="flex items-start justify-between mb-3">
                  <p className="text-xs text-[#94A3B8] font-medium">{stat.label}</p>
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                    <stat.icon className="w-4 h-4 text-[#00D4AA]" />
                  </div>
                </div>
                <p className={`text-xl font-bold tracking-tight ${stat.positive ? "text-white" : "text-[#E84142]"}`}>
                  {stat.value}
                </p>
                <p className={`text-xs mt-1 font-medium ${stat.positive ? "text-[#00D4AA]" : "text-[#E84142]"}`}>
                  {stat.sub}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </Reveal>

        {/* ── Allocation + Holdings ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Donut Chart */}
          <Reveal className="lg:col-span-2">
            <div className="glass border border-white/8 rounded-2xl p-6 h-full shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
              <h2 className="text-base font-semibold text-white mb-1">{t("portfolio.allocationTitle")}</h2>
              <p className="text-xs text-[#94A3B8] mb-6">{t("portfolio.allocationSubtitle")}</p>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={68}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                    <DonutLabel total={totalValue} />
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const d = payload[0];
                      const pctShare = (((d.value as number) / totalValue) * 100).toFixed(1);
                      return (
                        <div className="glass border border-white/10 rounded-xl px-4 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
                          <p className="text-sm font-semibold text-white">{d.name}</p>
                          <p className="text-xs text-[#94A3B8]">{fmtUSD(d.value as number)}</p>
                          <p className="text-xs text-[#00D4AA]">{pctShare}% of portfolio</p>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend */}
              <div className="mt-4 space-y-2">
                {pieData.map((entry) => {
                  const share = ((entry.value / totalValue) * 100).toFixed(1);
                  return (
                    <div key={entry.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: entry.color }} />
                        <span className="text-[#94A3B8]">{entry.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-white font-medium">{share}%</span>
                        <span className="text-[#64748B]">{fmtUSD(entry.value)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Holdings Table */}
          <Reveal className="lg:col-span-3">
            <div className="glass border border-white/8 rounded-2xl p-6 h-full shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
              <h2 className="text-base font-semibold text-white mb-1">{t("portfolio.holdingsTitle")}</h2>
              <p className="text-xs text-[#94A3B8] mb-5">{t("portfolio.holdingsSubtitle")}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {[
                        t("portfolio.colAsset"),
                        t("portfolio.colQty"),
                        t("portfolio.colAvgBuy"),
                        t("portfolio.colCurrent"),
                        t("portfolio.colPnL"),
                        t("portfolio.colValue"),
                      ].map((col) => (
                        <th
                          key={col}
                          className="pb-3 text-left text-xs font-medium text-[#64748B] uppercase tracking-wider first:pl-0 last:text-right"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {holdings.map((h, i) => (
                      <motion.tr
                        key={h.assetId}
                        initial={{ opacity: 0, x: -12 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.06, duration: 0.35, ease: "easeOut" }}
                        className="border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors duration-150"
                      >
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-2.5">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                              style={{ background: h.color + "33", border: `1px solid ${h.color}44` }}
                            >
                              {h.symbol.charAt(0)}
                            </div>
                            <div>
                              <p className="font-semibold text-white text-xs">{h.symbol}</p>
                              <p className="text-[10px] text-[#64748B]">{h.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 text-[#94A3B8] text-xs">
                          {h.amount < 1 ? h.amount.toFixed(4) : fmt(h.amount, h.amount < 100 ? 2 : 0)}
                        </td>
                        <td className="py-3.5 pr-4 text-[#94A3B8] text-xs">
                          {fmtUSD(h.avgBuyPrice)}
                        </td>
                        <td className="py-3.5 pr-4 text-white text-xs font-medium">
                          {fmtUSD(h.currentPrice)}
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className={`text-xs font-semibold ${h.pnlAbs >= 0 ? "text-[#00D4AA]" : "text-[#E84142]"}`}>
                            <div className="flex items-center gap-1">
                              {h.pnlAbs >= 0 ? (
                                <TrendingUp className="w-3 h-3" />
                              ) : (
                                <TrendingDown className="w-3 h-3" />
                              )}
                              {pct(h.pnlPct)}
                            </div>
                            <div className="text-[10px] font-normal opacity-80">
                              {h.pnlAbs >= 0 ? "+" : ""}{fmtUSD(h.pnlAbs)}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 text-right text-white text-xs font-semibold">
                          {fmtUSD(h.currentValue)}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ── Performance Chart ── */}
        <Reveal>
          <div className="glass border border-white/8 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-base font-semibold text-white">{t("portfolio.perfTitle")}</h2>
                <p className="text-xs text-[#94A3B8] mt-0.5">{t("portfolio.perfSubtitle")}</p>
              </div>
              <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1">
                {timeRanges.map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
                      timeRange === range
                        ? "bg-[#00D4AA] text-[#020617]"
                        : "text-[#94A3B8] hover:text-white"
                    }`}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={perfData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
                <defs>
                  <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D4AA" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#00D4AA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}K`}
                  width={52}
                />
                <Tooltip content={<ChartTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: "12px", color: "#94A3B8", paddingTop: "16px" }}
                />
                <Line
                  type="monotone"
                  dataKey="portfolio"
                  name="Portfolio"
                  stroke="#00D4AA"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: "#00D4AA", strokeWidth: 0 }}
                />
                <Line
                  type="monotone"
                  dataKey="btc"
                  name="BTC Benchmark"
                  stroke="#F7931A"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={false}
                  activeDot={{ r: 4, fill: "#F7931A", strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Reveal>

        {/* ── Risk Metrics ── */}
        <Reveal>
          <div>
            <h2 className="text-base font-semibold text-white mb-1">{t("portfolio.riskTitle")}</h2>
            <p className="text-xs text-[#94A3B8] mb-5">{t("portfolio.riskSubtitle")}</p>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {RISK_METRICS.map((metric) => {
                const absVal = Math.abs(metric.value);
                const displayVal =
                  metric.unit === "%"
                    ? `${metric.value > 0 ? "" : ""}${metric.value.toFixed(1)}${metric.unit}`
                    : `${metric.value.toFixed(2)}${metric.unit}`;
                return (
                  <motion.div
                    key={metric.key}
                    variants={fadeInUp}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    className="glass border border-white/8 rounded-2xl p-5 hover:border-white/15 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: metric.color + "20", border: `1px solid ${metric.color}30` }}
                      >
                        <metric.icon className="w-5 h-5" style={{ color: metric.color }} />
                      </div>
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          background: metric.color + "20",
                          color: metric.color,
                          border: `1px solid ${metric.color}30`,
                        }}
                      >
                        {metric.good ? t("portfolio.riskGood") : t("portfolio.riskMonitor")}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-white tracking-tight">{displayVal}</p>
                    <p className="text-xs text-[#94A3B8] mt-1 font-medium">{t(metric.labelKey)}</p>
                    <GaugeBar
                      value={metric.value}
                      min={metric.min}
                      max={metric.max}
                      color={metric.color}
                    />
                    <p className="text-[11px] text-[#64748B] mt-3 leading-relaxed">
                      {t(metric.description)}
                    </p>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </Reveal>

      </div>
    </main>
  );
}