"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Activity, DollarSign, BarChart2, Zap, Eye, Clock, ChevronRight, Star } from 'lucide-react';
import { MOCK_USER, ASSET_COLORS } from "@/lib/data";
import { fadeInUp, staggerContainer, staggerContainerFast, tableRowVariant } from "@/lib/motion";
import { Reveal } from "@/components/Reveal";
import { useTranslations } from "next-intl";

// ─── Mock Data ────────────────────────────────────────────────────────────────

const PORTFOLIO_HISTORY = [
  { date: "Jun 1", value: 61200 },
  { date: "Jun 3", value: 63400 },
  { date: "Jun 5", value: 60800 },
  { date: "Jun 7", value: 65200 },
  { date: "Jun 9", value: 67800 },
  { date: "Jun 11", value: 64300 },
  { date: "Jun 13", value: 69100 },
  { date: "Jun 15", value: 71500 },
  { date: "Jun 17", value: 68900 },
  { date: "Jun 19", value: 73200 },
  { date: "Jun 21", value: 75600 },
  { date: "Jun 23", value: 72100 },
  { date: "Jun 25", value: 78400 },
  { date: "Jun 27", value: 80200 },
  { date: "Jun 29", value: 77800 },
  { date: "Jul 1", value: 84320 },
];

const KPI_DATA = [
  {
    label: "BTC Dominance",
    value: "52.4%",
    change: "+1.2%",
    positive: true,
    icon: Activity,
    color: "#F7931A",
  },
  {
    label: "Fear & Greed",
    value: "68",
    sublabel: "Greed",
    change: "+5 pts",
    positive: true,
    icon: Zap,
    color: "#00D4AA",
  },
  {
    label: "Total Market Cap",
    value: "$2.41T",
    change: "+3.8%",
    positive: true,
    icon: DollarSign,
    color: "#627EEA",
  },
  {
    label: "24h Volume",
    value: "$94.7B",
    change: "-2.1%",
    positive: false,
    icon: BarChart2,
    color: "#9945FF",
  },
];

const TOP_GAINERS = [
  { symbol: "SOL", name: "Solana", price: 182.45, change: 12.34, color: "#9945FF" },
  { symbol: "AVAX", name: "Avalanche", price: 38.92, change: 9.87, color: "#E84142" },
  { symbol: "MATIC", name: "Polygon", price: 0.892, change: 7.21, color: "#8247E5" },
  { symbol: "LINK", name: "Chainlink", price: 18.34, change: 5.63, color: "#2A5ADA" },
];

const TOP_LOSERS = [
  { symbol: "XRP", name: "Ripple", price: 0.5821, change: -6.42, color: "#00AAE4" },
  { symbol: "ADA", name: "Cardano", price: 0.4312, change: -4.88, color: "#0033AD" },
  { symbol: "DOT", name: "Polkadot", price: 7.23, change: -3.21, color: "#E6007A" },
  { symbol: "BNB", name: "BNB", price: 412.80, change: -1.94, color: "#F3BA2F" },
];

const WATCHLIST = [
  {
    symbol: "BTC",
    name: "Bitcoin",
    price: 67420.5,
    change: 2.34,
    color: "#F7931A",
    sparkline: [62000, 63500, 61800, 65200, 64800, 66100, 67420],
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    price: 3842.1,
    change: 1.87,
    color: "#627EEA",
    sparkline: [3600, 3720, 3680, 3790, 3750, 3810, 3842],
  },
  {
    symbol: "SOL",
    name: "Solana",
    price: 182.45,
    change: 12.34,
    color: "#9945FF",
    sparkline: [155, 162, 158, 170, 168, 178, 182],
  },
  {
    symbol: "BNB",
    name: "BNB",
    price: 412.8,
    change: -1.94,
    color: "#F3BA2F",
    sparkline: [425, 420, 418, 415, 413, 414, 412],
  },
  {
    symbol: "AVAX",
    name: "Avalanche",
    price: 38.92,
    change: 9.87,
    color: "#E84142",
    sparkline: [33, 34, 35, 36, 37, 38, 38.9],
  },
];

const RECENT_TRADES = [
  {
    id: "t1",
    pair: "BTC/USDT",
    side: "buy" as const,
    price: 67210.0,
    amount: 0.145,
    total: 9745.45,
    status: "completed" as const,
    time: "2 min ago",
    color: "#F7931A",
  },
  {
    id: "t2",
    pair: "ETH/USDT",
    side: "sell" as const,
    price: 3821.5,
    amount: 1.2,
    total: 4585.8,
    status: "completed" as const,
    time: "14 min ago",
    color: "#627EEA",
  },
  {
    id: "t3",
    pair: "SOL/USDT",
    side: "buy" as const,
    price: 178.3,
    amount: 12.0,
    total: 2139.6,
    status: "completed" as const,
    time: "31 min ago",
    color: "#9945FF",
  },
  {
    id: "t4",
    pair: "AVAX/USDT",
    side: "buy" as const,
    price: 36.72,
    amount: 50.0,
    total: 1836.0,
    status: "pending" as const,
    time: "1 hr ago",
    color: "#E84142",
  },
  {
    id: "t5",
    pair: "MATIC/USDT",
    side: "sell" as const,
    price: 0.881,
    amount: 2000.0,
    total: 1762.0,
    status: "completed" as const,
    time: "2 hr ago",
    color: "#8247E5",
  },
];

// ─── Animated Counter ─────────────────────────────────────────────────────────

function useAnimatedCounter(target: number, duration = 1200, decimals = 2) {
  const [current, setCurrent] = useState(0);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    startRef.current = null;
    const animate = (timestamp: number) => {
      if (startRef.current === null) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(parseFloat((eased * target).toFixed(decimals)));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration, decimals]);

  return current;
}

// ─── Sparkline SVG ────────────────────────────────────────────────────────────

function Sparkline({
  data,
  color,
  positive,
}: {
  data: number[];
  color: string;
  positive: boolean;
}) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 32;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");
  const fillPoints = `0,${h} ${points} ${w},${h}`;
  const strokeColor = positive ? "#00D4AA" : "#F43F5E";
  const fillColor = positive ? "rgba(0,212,170,0.12)" : "rgba(244,63,94,0.12)";

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
      <polyline
        points={fillPoints}
        fill={fillColor}
      />
      <polyline
        points={points}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload || payload.length === 0) return null;
  const value = payload[0]?.value ?? 0;
  return (
    <div className="glass border border-white/10 rounded-xl px-4 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
      <p className="text-xs text-[#94A3B8] mb-1">{label}</p>
      <p className="text-sm font-bold text-white">
        ${value.toLocaleString("en-US", { minimumFractionDigits: 0 })}
      </p>
    </div>
  );
}

// ─── Flash Badge ──────────────────────────────────────────────────────────────

const flashVariants: Variants = {
  initial: { opacity: 1 },
  flash: {
    opacity: [1, 0.3, 1],
    transition: { duration: 0.6, ease: "easeInOut" },
  },
};

function FlashBadge({ positive, value }: { positive: boolean; value: string }) {
  const [key, setKey] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setKey((k) => k + 1), 3000 + Math.random() * 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.span
      key={key}
      initial={{ opacity: 1 }}
      animate={{ opacity: [1, 0.4, 1] }}
      transition={{ duration: 0.5 }}
      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
        positive
          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
          : "bg-rose-500/15 text-rose-400 border border-rose-500/20"
      }`}
    >
      {positive ? "+" : ""}
      {value}%
    </motion.span>
  );
}

// ─── Live Pulse ───────────────────────────────────────────────────────────────

function LivePulse() {
  return (
    <span className="relative flex h-2 w-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D4AA] opacity-75" />
      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00D4AA]" />
    </span>
  );
}

// ─── Balance Summary Widget ───────────────────────────────────────────────────

function BalanceSummary() {
  const t = useTranslations();
  const totalEquity = useAnimatedCounter(MOCK_USER.totalBalance, 1400, 2);
  const availableBalance = useAnimatedCounter(MOCK_USER.availableBalance, 1200, 2);
  const unrealizedPnL = useAnimatedCounter(MOCK_USER.totalPnL, 1300, 2);
  const pnlPercent = useAnimatedCounter(MOCK_USER.totalPnLPercent, 1100, 2);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Total Equity */}
      <div className="sm:col-span-1 glass border border-white/8 rounded-2xl p-6 relative overflow-hidden group hover:border-[#00D4AA]/30 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#00D4AA]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <p className="text-xs font-medium text-[#94A3B8] uppercase tracking-widest mb-2">
          {t("dashboard.totalEquity")}
        </p>
        <p className="text-3xl font-bold text-white tracking-tight">
          ${totalEquity.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <div className="flex items-center gap-2 mt-3">
          <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
            <TrendingUp className="w-3 h-3" />
            {t("dashboard.allTime")}
          </span>
          <span className="text-xs text-[#94A3B8]">{t("dashboard.sinceInception")}</span>
        </div>
        <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-[#00D4AA]/10 flex items-center justify-center">
          <DollarSign className="w-5 h-5 text-[#00D4AA]" />
        </div>
      </div>

      {/* Available Balance */}
      <div className="glass border border-white/8 rounded-2xl p-6 relative overflow-hidden group hover:border-[#627EEA]/30 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#627EEA]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <p className="text-xs font-medium text-[#94A3B8] uppercase tracking-widest mb-2">
          {t("dashboard.availableBalance")}
        </p>
        <p className="text-3xl font-bold text-white tracking-tight">
          ${availableBalance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs text-[#94A3B8]">{t("dashboard.readyToDeploy")}</span>
        </div>
        <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-[#627EEA]/10 flex items-center justify-center">
          <Activity className="w-5 h-5 text-[#627EEA]" />
        </div>
      </div>

      {/* Unrealized P&L */}
      <div className="glass border border-white/8 rounded-2xl p-6 relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <p className="text-xs font-medium text-[#94A3B8] uppercase tracking-widest mb-2">
          {t("dashboard.unrealizedPnL")}
        </p>
        <p className="text-3xl font-bold text-emerald-400 tracking-tight">
          +${unrealizedPnL.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <div className="flex items-center gap-2 mt-3">
          <span className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
            <ArrowUpRight className="w-3 h-3" />
            +{pnlPercent.toFixed(2)}%
          </span>
          <span className="text-xs text-[#94A3B8]">{t("dashboard.vsAvgCost")}</span>
        </div>
        <div className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
        </div>
      </div>
    </div>
  );
}

// ─── Portfolio Chart ──────────────────────────────────────────────────────────

function PortfolioChart() {
  const t = useTranslations();
  const [range, setRange] = useState<"7d" | "14d" | "30d">("30d");

  const sliceMap = { "7d": 7, "14d": 10, "30d": 16 };
  const sliced = PORTFOLIO_HISTORY.slice(-sliceMap[range]);

  return (
    <div className="glass border border-white/8 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-base font-semibold text-white">{t("dashboard.portfolioValue")}</h2>
          <p className="text-xs text-[#94A3B8] mt-0.5">{t("dashboard.portfolioSubtitle")}</p>
        </div>
        <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
          {(["7d", "14d", "30d"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-200 ${
                range === r
                  ? "bg-[#00D4AA] text-[#020617] shadow-[0_0_12px_rgba(0,212,170,0.3)]"
                  : "text-[#94A3B8] hover:text-white"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={sliced} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="portfolioGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00D4AA" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#00D4AA" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: "#64748B", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            dy={8}
          />
          <YAxis
            tick={{ fill: "#64748B", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
            width={48}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#00D4AA"
            strokeWidth={2}
            fill="url(#portfolioGradient)"
            dot={false}
            activeDot={{ r: 4, fill: "#00D4AA", stroke: "#020617", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── KPI Strip ────────────────────────────────────────────────────────────────

function KpiStrip() {
  const t = useTranslations();
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {KPI_DATA.map((kpi, i) => {
        const Icon = kpi.icon;
        return (
          <Reveal key={kpi.label} delay={i * 0.08}>
            <div className="glass border border-white/8 rounded-2xl p-5 relative overflow-hidden group hover:border-white/15 transition-all duration-300 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
              <div
                className="absolute top-0 right-0 w-20 h-20 rounded-full blur-2xl opacity-10"
                style={{ background: kpi.color }}
              />
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-[#94A3B8]">{kpi.label}</p>
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${kpi.color}18` }}
                >
                  <Icon className="w-4 h-4" style={{ color: kpi.color }} />
                </div>
              </div>
              <p className="text-2xl font-bold text-white tracking-tight">{kpi.value}</p>
              {kpi.sublabel && (
                <p className="text-xs text-[#94A3B8] mt-0.5">{kpi.sublabel}</p>
              )}
              <div className="flex items-center gap-1 mt-2">
                {kpi.positive ? (
                  <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                ) : (
                  <ArrowDownRight className="w-3 h-3 text-rose-400" />
                )}
                <span
                  className={`text-xs font-medium ${
                    kpi.positive ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {kpi.change}
                </span>
                <span className="text-xs text-[#64748B]">{t("dashboard.vs24h")}</span>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

// ─── Gainers & Losers ─────────────────────────────────────────────────────────

function GainersLosers() {
  const t = useTranslations();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Gainers */}
      <div className="glass border border-white/8 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <h3 className="text-sm font-semibold text-white">{t("dashboard.topGainers")}</h3>
          <span className="ml-auto text-xs text-[#64748B]">{t("dashboard.24hChange")}</span>
        </div>
        <motion.ul
          variants={staggerContainerFast}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {TOP_GAINERS.map((asset) => (
            <motion.li
              key={asset.symbol}
              variants={tableRowVariant}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/4 transition-colors duration-200 cursor-pointer group"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{ background: `${asset.color}30`, border: `1px solid ${asset.color}40` }}
              >
                {asset.symbol.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{asset.symbol}</p>
                <p className="text-xs text-[#64748B] truncate">{asset.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-white">
                  ${asset.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                </p>
                <FlashBadge positive={true} value={asset.change.toFixed(2)} />
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </div>

      {/* Losers */}
      <div className="glass border border-white/8 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-lg bg-rose-500/15 flex items-center justify-center">
            <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <h3 className="text-sm font-semibold text-white">{t("dashboard.topLosers")}</h3>
          <span className="ml-auto text-xs text-[#64748B]">{t("dashboard.24hChange")}</span>
        </div>
        <motion.ul
          variants={staggerContainerFast}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {TOP_LOSERS.map((asset) => (
            <motion.li
              key={asset.symbol}
              variants={tableRowVariant}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/4 transition-colors duration-200 cursor-pointer group"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{ background: `${asset.color}30`, border: `1px solid ${asset.color}40` }}
              >
                {asset.symbol.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{asset.symbol}</p>
                <p className="text-xs text-[#64748B] truncate">{asset.name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-white">
                  ${asset.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                </p>
                <FlashBadge positive={false} value={Math.abs(asset.change).toFixed(2)} />
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </div>
  );
}

// ─── Watchlist ────────────────────────────────────────────────────────────────

function WatchlistPanel() {
  const t = useTranslations();
  return (
    <div className="glass border border-white/8 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-[#00D4AA]" />
          <h3 className="text-sm font-semibold text-white">{t("dashboard.watchlist")}</h3>
        </div>
        <Link
          href="/markets"
          className="flex items-center gap-1 text-xs text-[#00D4AA] hover:text-[#00A882] transition-colors duration-200"
        >
          {t("dashboard.viewAll")}
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-2"
      >
        {WATCHLIST.map((asset, i) => {
          const positive = asset.change >= 0;
          return (
            <motion.li
              key={asset.symbol}
              variants={fadeInUp}
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/4 transition-colors duration-200 cursor-pointer"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{ background: `${asset.color}25`, border: `1px solid ${asset.color}35` }}
              >
                {asset.symbol.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{asset.symbol}</p>
                <p className="text-xs text-[#64748B]">{asset.name}</p>
              </div>
              <div className="flex-shrink-0">
                <Sparkline data={asset.sparkline} color={asset.color} positive={positive} />
              </div>
              <div className="text-right flex-shrink-0 min-w-[80px]">
                <p className="text-sm font-semibold text-white">
                  ${asset.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p
                  className={`text-xs font-medium ${
                    positive ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {positive ? "+" : ""}
                  {asset.change.toFixed(2)}%
                </p>
              </div>
            </motion.li>
          );
        })}
      </motion.ul>
    </div>
  );
}

// ─── Recent Trades Feed ───────────────────────────────────────────────────────

function RecentTradesFeed() {
  const t = useTranslations();
  const [pulseId, setPulseId] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const randomTrade = RECENT_TRADES[Math.floor(RECENT_TRADES.length * 0.5)];
      setPulseId(randomTrade?.id ?? null);
      setTimeout(() => setPulseId(null), 800);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass border border-white/8 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-8px_rgba(0,0,0,0.3)]">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <LivePulse />
          <h3 className="text-sm font-semibold text-white">{t("dashboard.recentTrades")}</h3>
        </div>
        <Link
          href="/transactions"
          className="flex items-center gap-1 text-xs text-[#00D4AA] hover:text-[#00A882] transition-colors duration-200"
        >
          {t("dashboard.viewAll")}
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Table header */}
      <div className="grid grid-cols-5 gap-2 px-3 mb-2">
        {[t("dashboard.colPair"), t("dashboard.colSide"), t("dashboard.colPrice"), t("dashboard.colAmount"), t("dashboard.colStatus")].map((col) => (
          <p key={col} className="text-xs font-medium text-[#64748B] uppercase tracking-wider">
            {col}
          </p>
        ))}
      </div>

      <motion.ul
        variants={staggerContainerFast}
        initial="hidden"
        animate="visible"
        className="space-y-1"
      >
        {RECENT_TRADES.map((trade) => (
          <motion.li
            key={trade.id}
            variants={tableRowVariant}
            animate={
              pulseId === trade.id
                ? { backgroundColor: ["rgba(0,212,170,0)", "rgba(0,212,170,0.08)", "rgba(0,212,170,0)"] }
                : {}
            }
            transition={{ duration: 0.8 }}
            className="grid grid-cols-5 gap-2 items-center px-3 py-2.5 rounded-xl hover:bg-white/4 transition-colors duration-200 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                style={{ background: `${trade.color}30` }}
              >
                {trade.pair.charAt(0)}
              </div>
              <span className="text-xs font-semibold text-white truncate">{trade.pair}</span>
            </div>
            <span
              className={`text-xs font-semibold uppercase ${
                trade.side === "buy" ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {trade.side === "buy" ? t("dashboard.buy") : t("dashboard.sell")}
            </span>
            <span className="text-xs text-white font-medium">
              ${trade.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-[#94A3B8]">
              {trade.amount.toFixed(3)}
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  trade.status === "completed"
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                    : trade.status === "pending"
                    ? "bg-amber-500/15 text-amber-400 border border-amber-500/20"
                    : "bg-rose-500/15 text-rose-400 border border-rose-500/20"
                }`}
              >
                {trade.status === "completed"
                  ? t("dashboard.statusCompleted")
                  : trade.status === "pending"
                  ? t("dashboard.statusPending")
                  : t("dashboard.statusCancelled")}
              </span>
            </div>
          </motion.li>
        ))}
      </motion.ul>

      <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
          <Clock className="w-3 h-3" />
          <span>{t("dashboard.lastUpdated")}</span>
        </div>
        <Link
          href="/trade"
          className="flex items-center gap-1.5 text-xs font-semibold text-white bg-[#00D4AA] hover:bg-[#00A882] px-3 py-1.5 rounded-lg transition-all duration-200 shadow-[0_0_12px_rgba(0,212,170,0.25)]"
        >
          <Zap className="w-3 h-3" />
          {t("dashboard.newTrade")}
        </Link>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const t = useTranslations();

  return (
    <main className="min-h-screen bg-[#020617] pt-20 pb-16">
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[400px] bg-[#00D4AA]/4 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[300px] bg-[#627EEA]/4 rounded-full blur-[100px]" />
      </div>

      <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Page Header */}
        <Reveal>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                {t("dashboard.greeting", { name: MOCK_USER.name.split(" ")[0] ?? "Trader" })}
              </h1>
              <p className="text-sm text-[#94A3B8] mt-1">{t("dashboard.subtitle")}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 glass border border-white/8 rounded-lg">
                <LivePulse />
                <span className="text-xs font-medium text-[#94A3B8]">{t("dashboard.liveMarket")}</span>
              </div>
              <Link
                href="/trade"
                className="flex items-center gap-2 px-4 py-2 bg-[#00D4AA] hover:bg-[#00A882] text-[#020617] text-sm font-semibold rounded-xl transition-all duration-200 shadow-[0_0_20px_rgba(0,212,170,0.3)] hover:shadow-[0_0_28px_rgba(0,212,170,0.45)]"
              >
                <Zap className="w-4 h-4" />
                {t("dashboard.tradeNow")}
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Balance Summary */}
        <Reveal delay={0.05}>
          <BalanceSummary />
        </Reveal>

        {/* Portfolio Chart */}
        <Reveal delay={0.1}>
          <PortfolioChart />
        </Reveal>

        {/* KPI Strip */}
        <KpiStrip />

        {/* Gainers & Losers + Watchlist */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Reveal className="xl:col-span-2" delay={0.05}>
            <GainersLosers />
          </Reveal>
          <Reveal delay={0.1}>
            <WatchlistPanel />
          </Reveal>
        </div>

        {/* Recent Trades */}
        <Reveal delay={0.05}>
          <RecentTradesFeed />
        </Reveal>
      </div>
    </main>
  );
}