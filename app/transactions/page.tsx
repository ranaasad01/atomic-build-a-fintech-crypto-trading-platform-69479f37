"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, Download, ArrowUpRight, ArrowDownLeft, Clock, CheckCircle, XCircle, ChevronDown, ChevronRight, ArrowUp, ArrowDown, Calendar, Activity, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { staggerContainer, fadeInUp, tableRowVariant } from "@/lib/motion";
import { useTranslations } from "next-intl";

// ─── Types ───────────────────────────────────────────────────────────────────

type TxStatus = "completed" | "pending" | "cancelled";
type TxType = "buy" | "sell" | "deposit" | "withdrawal";

interface Transaction {
  id: string;
  type: TxType;
  asset: string;
  assetName: string;
  pair: string;
  amount: number;
  price: number;
  total: number;
  fee: number;
  status: TxStatus;
  date: string;
  txHash: string;
  network: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const TRANSACTIONS: Transaction[] = [
  {
    id: "tx-001",
    type: "buy",
    asset: "BTC",
    assetName: "Bitcoin",
    pair: "BTC/USDT",
    amount: 0.2541,
    price: 67_420.5,
    total: 17_132.49,
    fee: 17.13,
    status: "completed",
    date: "2024-06-12T14:32:00Z",
    txHash: "0x3a9f...d4c2",
    network: "Bitcoin",
  },
  {
    id: "tx-002",
    type: "sell",
    asset: "ETH",
    assetName: "Ethereum",
    pair: "ETH/USDT",
    amount: 3.75,
    price: 3_512.8,
    total: 13_173.0,
    fee: 13.17,
    status: "completed",
    date: "2024-06-11T09:15:00Z",
    txHash: "0x7b2e...a1f9",
    network: "Ethereum",
  },
  {
    id: "tx-003",
    type: "deposit",
    asset: "USDT",
    assetName: "Tether",
    pair: "USDT",
    amount: 5_000,
    price: 1,
    total: 5_000,
    fee: 2.5,
    status: "completed",
    date: "2024-06-10T18:44:00Z",
    txHash: "0x1c8d...b3e7",
    network: "Ethereum",
  },
  {
    id: "tx-004",
    type: "buy",
    asset: "SOL",
    assetName: "Solana",
    pair: "SOL/USDT",
    amount: 42.0,
    price: 172.34,
    total: 7_238.28,
    fee: 7.24,
    status: "completed",
    date: "2024-06-10T11:02:00Z",
    txHash: "0x9d4a...c5f1",
    network: "Solana",
  },
  {
    id: "tx-005",
    type: "sell",
    asset: "BNB",
    assetName: "BNB",
    pair: "BNB/USDT",
    amount: 12.5,
    price: 598.2,
    total: 7_477.5,
    fee: 7.48,
    status: "pending",
    date: "2024-06-09T22:10:00Z",
    txHash: "0x5f3b...e8d0",
    network: "BSC",
  },
  {
    id: "tx-006",
    type: "withdrawal",
    asset: "USDT",
    assetName: "Tether",
    pair: "USDT",
    amount: 2_500,
    price: 1,
    total: 2_500,
    fee: 1.25,
    status: "completed",
    date: "2024-06-09T16:55:00Z",
    txHash: "0x2e7c...f4a3",
    network: "Ethereum",
  },
  {
    id: "tx-007",
    type: "buy",
    asset: "AVAX",
    assetName: "Avalanche",
    pair: "AVAX/USDT",
    amount: 88.0,
    price: 38.92,
    total: 3_424.96,
    fee: 3.42,
    status: "cancelled",
    date: "2024-06-08T08:30:00Z",
    txHash: "0x4a1d...b9c6",
    network: "Avalanche",
  },
  {
    id: "tx-008",
    type: "buy",
    asset: "ETH",
    assetName: "Ethereum",
    pair: "ETH/USDT",
    amount: 1.5,
    price: 3_480.0,
    total: 5_220.0,
    fee: 5.22,
    status: "completed",
    date: "2024-06-07T13:20:00Z",
    txHash: "0x8c5e...d2b4",
    network: "Ethereum",
  },
  {
    id: "tx-009",
    type: "sell",
    asset: "SOL",
    assetName: "Solana",
    pair: "SOL/USDT",
    amount: 20.0,
    price: 168.5,
    total: 3_370.0,
    fee: 3.37,
    status: "completed",
    date: "2024-06-06T17:45:00Z",
    txHash: "0x6b3f...a7e5",
    network: "Solana",
  },
  {
    id: "tx-010",
    type: "deposit",
    asset: "BTC",
    assetName: "Bitcoin",
    pair: "BTC",
    amount: 0.1,
    price: 65_800.0,
    total: 6_580.0,
    fee: 0,
    status: "completed",
    date: "2024-06-05T10:00:00Z",
    txHash: "0x0f9a...c1d8",
    network: "Bitcoin",
  },
  {
    id: "tx-011",
    type: "buy",
    asset: "LINK",
    assetName: "Chainlink",
    pair: "LINK/USDT",
    amount: 250.0,
    price: 17.84,
    total: 4_460.0,
    fee: 4.46,
    status: "completed",
    date: "2024-06-04T15:30:00Z",
    txHash: "0xd2c7...e3f0",
    network: "Ethereum",
  },
  {
    id: "tx-012",
    type: "sell",
    asset: "ADA",
    assetName: "Cardano",
    pair: "ADA/USDT",
    amount: 5_000.0,
    price: 0.4812,
    total: 2_406.0,
    fee: 2.41,
    status: "pending",
    date: "2024-06-03T09:05:00Z",
    txHash: "0xa8e4...b6c9",
    network: "Cardano",
  },
];

const ASSET_COLORS: Record<string, string> = {
  BTC: "#F7931A",
  ETH: "#627EEA",
  SOL: "#9945FF",
  BNB: "#F3BA2F",
  XRP: "#00AAE4",
  ADA: "#0033AD",
  AVAX: "#E84142",
  DOT: "#E6007A",
  MATIC: "#8247E5",
  LINK: "#2A5ADA",
  USDT: "#26A17B",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCurrency(value: number): string {
  return (value ?? 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatAmount(value: number, decimals = 4): string {
  return (value ?? 0).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<TxType, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  buy: { label: "Buy", icon: ArrowDownLeft, color: "#00D4AA", bg: "rgba(0,212,170,0.12)" },
  sell: { label: "Sell", icon: ArrowUpRight, color: "#F87171", bg: "rgba(248,113,113,0.12)" },
  deposit: { label: "Deposit", icon: ArrowDownLeft, color: "#60A5FA", bg: "rgba(96,165,250,0.12)" },
  withdrawal: { label: "Withdrawal", icon: ArrowUpRight, color: "#FBBF24", bg: "rgba(251,191,36,0.12)" },
};

const STATUS_CONFIG: Record<TxStatus, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  completed: { label: "Completed", icon: CheckCircle, color: "#00D4AA", bg: "rgba(0,212,170,0.1)" },
  pending: { label: "Pending", icon: Clock, color: "#FBBF24", bg: "rgba(251,191,36,0.1)" },
  cancelled: { label: "Cancelled", icon: XCircle, color: "#F87171", bg: "rgba(248,113,113,0.1)" },
};

function TypeBadge({ type }: { type: TxType }) {
  const cfg = TYPE_CONFIG[type];
  const Icon = cfg.icon;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ color: cfg.color, backgroundColor: cfg.bg }}
    >
      <Icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

function StatusBadge({ status }: { status: TxStatus }) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ color: cfg.color, backgroundColor: cfg.bg }}
    >
      <Icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

function AssetDot({ symbol }: { symbol: string }) {
  const color = ASSET_COLORS[symbol] ?? "#94A3B8";
  return (
    <span
      className="inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold text-white shrink-0"
      style={{ backgroundColor: color + "33", border: `1.5px solid ${color}55` }}
    >
      <span style={{ color }}>{(symbol ?? "?").charAt(0)}</span>
    </span>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  sub: string;
  icon: React.ElementType;
  accent: string;
  trend?: "up" | "down" | "neutral";
}

function StatCard({ label, value, sub, icon: Icon, accent, trend }: StatCardProps) {
  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="relative rounded-2xl border border-white/8 bg-[#0F1629]/80 p-5 overflow-hidden"
      style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.04),0 8px 24px -8px rgba(0,0,0,0.3)" }}
    >
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-20"
        style={{ background: accent }}
      />
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-[#64748B] uppercase tracking-wider">{label}</span>
        <span
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: accent + "22" }}
        >
          <Icon className="w-4 h-4" style={{ color: accent }} />
        </span>
      </div>
      <div className="text-2xl font-bold text-white tracking-tight mb-1">{value}</div>
      <div className="flex items-center gap-1 text-xs">
        {trend === "up" && <TrendingUp className="w-3 h-3 text-[#00D4AA]" />}
        {trend === "down" && <TrendingDown className="w-3 h-3 text-[#F87171]" />}
        <span className={trend === "up" ? "text-[#00D4AA]" : trend === "down" ? "text-[#F87171]" : "text-[#64748B]"}>
          {sub}
        </span>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

type SortKey = "date" | "total" | "amount" | "fee";
type SortDir = "asc" | "desc";

export default function TransactionsPage() {
  const t = useTranslations();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TxType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<TxStatus | "all">("all");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 8;

  // Derived stats (computed from static data — no Date.now() in render)
  const totalVolume = TRANSACTIONS.filter((tx) => tx.status === "completed").reduce(
    (acc, tx) => acc + tx.total,
    0
  );
  const totalFees = TRANSACTIONS.filter((tx) => tx.status === "completed").reduce(
    (acc, tx) => acc + tx.fee,
    0
  );
  const completedCount = TRANSACTIONS.filter((tx) => tx.status === "completed").length;
  const pendingCount = TRANSACTIONS.filter((tx) => tx.status === "pending").length;

  // Filter + sort
  const filtered = useMemo(() => {
    let rows = [...TRANSACTIONS];
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(
        (tx) =>
          tx.asset.toLowerCase().includes(q) ||
          tx.assetName.toLowerCase().includes(q) ||
          tx.pair.toLowerCase().includes(q) ||
          tx.txHash.toLowerCase().includes(q)
      );
    }
    if (typeFilter !== "all") rows = rows.filter((tx) => tx.type === typeFilter);
    if (statusFilter !== "all") rows = rows.filter((tx) => tx.status === statusFilter);

    rows.sort((a, b) => {
      let av: number, bv: number;
      if (sortKey === "date") {
        av = new Date(a.date).getTime();
        bv = new Date(b.date).getTime();
      } else if (sortKey === "total") {
        av = a.total;
        bv = b.total;
      } else if (sortKey === "amount") {
        av = a.amount;
        bv = b.amount;
      } else {
        av = a.fee;
        bv = b.fee;
      }
      return sortDir === "asc" ? av - bv : bv - av;
    });
    return rows;
  }, [search, typeFilter, statusFilter, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
    setPage(0);
  }

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <ArrowUp className="w-3 h-3 opacity-20" />;
    return sortDir === "asc" ? (
      <ArrowUp className="w-3 h-3 text-[#00D4AA]" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#00D4AA]" />
    );
  }

  return (
    <main className="min-h-screen bg-[#020617] pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1400px] mx-auto">

        {/* ── Header ── */}
        <Reveal>
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#00D4AA]/10 text-[#00D4AA] border border-[#00D4AA]/20">
                {t("transactions.badge")}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
                  {t("transactions.title")}
                </h1>
                <p className="mt-2 text-[#64748B] text-sm leading-relaxed">
                  {t("transactions.subtitle")}
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00D4AA]/10 border border-[#00D4AA]/25 text-[#00D4AA] text-sm font-semibold hover:bg-[#00D4AA]/20 transition-all duration-200 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                {t("transactions.export")}
              </motion.button>
            </div>
          </div>
        </Reveal>

        {/* ── Stat Cards ── */}
        <Reveal>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          >
            {[
              {
                label: t("transactions.stat.totalVolume"),
                value: formatCurrency(totalVolume),
                sub: t("transactions.stat.completedTrades", { count: completedCount }),
                icon: Activity,
                accent: "#00D4AA",
                trend: "up" as const,
              },
              {
                label: t("transactions.stat.totalFees"),
                value: formatCurrency(totalFees),
                sub: t("transactions.stat.feesNote"),
                icon: RefreshCw,
                accent: "#627EEA",
                trend: "neutral" as const,
              },
              {
                label: t("transactions.stat.pending"),
                value: String(pendingCount),
                sub: t("transactions.stat.pendingNote"),
                icon: Clock,
                accent: "#FBBF24",
                trend: "neutral" as const,
              },
              {
                label: t("transactions.stat.completed"),
                value: String(completedCount),
                sub: t("transactions.stat.completedNote"),
                icon: CheckCircle,
                accent: "#00D4AA",
                trend: "up" as const,
              },
            ].map((card, i) => (
              <motion.div key={card.label} variants={fadeInUp}>
                <StatCard {...card} />
              </motion.div>
            ))}
          </motion.div>
        </Reveal>

        {/* ── Filters ── */}
        <Reveal>
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            {/* Search */}
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                placeholder={t("transactions.searchPlaceholder")}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0F1629]/80 border border-white/8 text-white text-sm placeholder:text-[#64748B] focus:outline-none focus:border-[#00D4AA]/40 focus:ring-1 focus:ring-[#00D4AA]/20 transition-all duration-200"
              />
            </div>

            {/* Type filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none" />
              <select
                value={typeFilter}
                onChange={(e) => { setTypeFilter(e.target.value as TxType | "all"); setPage(0); }}
                className="pl-9 pr-8 py-2.5 rounded-xl bg-[#0F1629]/80 border border-white/8 text-white text-sm focus:outline-none focus:border-[#00D4AA]/40 appearance-none cursor-pointer transition-all duration-200"
              >
                <option value="all">{t("transactions.filter.allTypes")}</option>
                <option value="buy">{t("transactions.filter.buy")}</option>
                <option value="sell">{t("transactions.filter.sell")}</option>
                <option value="deposit">{t("transactions.filter.deposit")}</option>
                <option value="withdrawal">{t("transactions.filter.withdrawal")}</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none" />
            </div>

            {/* Status filter */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value as TxStatus | "all"); setPage(0); }}
                className="pl-4 pr-8 py-2.5 rounded-xl bg-[#0F1629]/80 border border-white/8 text-white text-sm focus:outline-none focus:border-[#00D4AA]/40 appearance-none cursor-pointer transition-all duration-200"
              >
                <option value="all">{t("transactions.filter.allStatuses")}</option>
                <option value="completed">{t("transactions.filter.completed")}</option>
                <option value="pending">{t("transactions.filter.pending")}</option>
                <option value="cancelled">{t("transactions.filter.cancelled")}</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] pointer-events-none" />
            </div>
          </div>
        </Reveal>

        {/* ── Table ── */}
        <Reveal>
          <div
            className="rounded-2xl border border-white/8 bg-[#0F1629]/60 overflow-hidden"
            style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.04),0 8px 32px -8px rgba(0,0,0,0.4)" }}
          >
            {/* Table header */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px]">
                <thead>
                  <tr className="border-b border-white/6">
                    <th className="text-left px-5 py-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                      {t("transactions.col.asset")}
                    </th>
                    <th className="text-left px-4 py-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                      {t("transactions.col.type")}
                    </th>
                    <th
                      className="text-right px-4 py-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider cursor-pointer hover:text-white transition-colors select-none"
                      onClick={() => toggleSort("amount")}
                    >
                      <span className="inline-flex items-center gap-1 justify-end">
                        {t("transactions.col.amount")}
                        <SortIcon col="amount" />
                      </span>
                    </th>
                    <th
                      className="text-right px-4 py-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider cursor-pointer hover:text-white transition-colors select-none"
                      onClick={() => toggleSort("total")}
                    >
                      <span className="inline-flex items-center gap-1 justify-end">
                        {t("transactions.col.total")}
                        <SortIcon col="total" />
                      </span>
                    </th>
                    <th
                      className="text-right px-4 py-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider cursor-pointer hover:text-white transition-colors select-none"
                      onClick={() => toggleSort("fee")}
                    >
                      <span className="inline-flex items-center gap-1 justify-end">
                        {t("transactions.col.fee")}
                        <SortIcon col="fee" />
                      </span>
                    </th>
                    <th className="text-center px-4 py-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                      {t("transactions.col.status")}
                    </th>
                    <th
                      className="text-right px-5 py-4 text-xs font-semibold text-[#64748B] uppercase tracking-wider cursor-pointer hover:text-white transition-colors select-none"
                      onClick={() => toggleSort("date")}
                    >
                      <span className="inline-flex items-center gap-1 justify-end">
                        {t("transactions.col.date")}
                        <SortIcon col="date" />
                      </span>
                    </th>
                    <th className="px-4 py-4 w-8" />
                  </tr>
                </thead>

                <motion.tbody
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                  key={`${typeFilter}-${statusFilter}-${search}-${sortKey}-${sortDir}-${page}`}
                >
                  <AnimatePresence mode="wait">
                    {paginated.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-20 text-center text-[#64748B] text-sm">
                          {t("transactions.empty")}
                        </td>
                      </tr>
                    ) : (
                      paginated.map((tx) => {
                        const isExpanded = expandedId === tx.id;
                        return (
                          <>
                            <motion.tr
                              key={tx.id}
                              variants={tableRowVariant}
                              className="border-b border-white/4 hover:bg-white/3 transition-colors duration-150 cursor-pointer group"
                              onClick={() => setExpandedId(isExpanded ? null : tx.id)}
                            >
                              {/* Asset */}
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <AssetDot symbol={tx.asset} />
                                  <div>
                                    <div className="text-sm font-semibold text-white">{tx.asset}</div>
                                    <div className="text-xs text-[#64748B]">{tx.assetName}</div>
                                  </div>
                                </div>
                              </td>

                              {/* Type */}
                              <td className="px-4 py-4">
                                <TypeBadge type={tx.type} />
                              </td>

                              {/* Amount */}
                              <td className="px-4 py-4 text-right">
                                <div className="text-sm font-medium text-white">
                                  {formatAmount(tx.amount)} {tx.asset}
                                </div>
                                <div className="text-xs text-[#64748B]">
                                  @ {formatCurrency(tx.price)}
                                </div>
                              </td>

                              {/* Total */}
                              <td className="px-4 py-4 text-right">
                                <span className="text-sm font-semibold text-white">
                                  {formatCurrency(tx.total)}
                                </span>
                              </td>

                              {/* Fee */}
                              <td className="px-4 py-4 text-right">
                                <span className="text-sm text-[#94A3B8]">
                                  {formatCurrency(tx.fee)}
                                </span>
                              </td>

                              {/* Status */}
                              <td className="px-4 py-4 text-center">
                                <StatusBadge status={tx.status} />
                              </td>

                              {/* Date */}
                              <td className="px-5 py-4 text-right">
                                <div className="text-sm text-white">{formatDate(tx.date)}</div>
                                <div className="text-xs text-[#64748B]">{formatTime(tx.date)}</div>
                              </td>

                              {/* Expand */}
                              <td className="px-4 py-4">
                                <motion.span
                                  animate={{ rotate: isExpanded ? 90 : 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="inline-flex"
                                >
                                  <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-white transition-colors" />
                                </motion.span>
                              </td>
                            </motion.tr>

                            {/* Expanded detail row */}
                            <AnimatePresence>
                              {isExpanded && (
                                <motion.tr
                                  key={`${tx.id}-detail`}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <td colSpan={8} className="px-5 pb-4 pt-0 bg-white/2">
                                    <div className="rounded-xl border border-white/6 bg-[#0A0F1E]/60 p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                                      <div>
                                        <div className="text-xs text-[#64748B] mb-1">{t("transactions.detail.pair")}</div>
                                        <div className="text-sm font-semibold text-white">{tx.pair}</div>
                                      </div>
                                      <div>
                                        <div className="text-xs text-[#64748B] mb-1">{t("transactions.detail.network")}</div>
                                        <div className="text-sm font-semibold text-white">{tx.network}</div>
                                      </div>
                                      <div>
                                        <div className="text-xs text-[#64748B] mb-1">{t("transactions.detail.txHash")}</div>
                                        <div className="text-sm font-mono text-[#00D4AA]">{tx.txHash}</div>
                                      </div>
                                      <div>
                                        <div className="text-xs text-[#64748B] mb-1">{t("transactions.detail.feeRate")}</div>
                                        <div className="text-sm font-semibold text-white">
                                          {tx.total > 0
                                            ? ((tx.fee / tx.total) * 100).toFixed(3)
                                            : "0.000"}
                                          %
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                </motion.tr>
                              )}
                            </AnimatePresence>
                          </>
                        );
                      })
                    )}
                  </AnimatePresence>
                </motion.tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-white/6">
                <span className="text-xs text-[#64748B]">
                  {t("transactions.pagination.showing", {
                    from: page * PAGE_SIZE + 1,
                    to: Math.min((page + 1) * PAGE_SIZE, filtered.length),
                    total: filtered.length,
                  })}
                </span>
                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-white/8 text-[#94A3B8] hover:text-white hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {t("transactions.pagination.prev")}
                  </motion.button>
                  {Array.from({ length: totalPages }, (_, i) => (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setPage(i)}
                      className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all duration-200 ${
                        page === i
                          ? "bg-[#00D4AA] text-[#020617]"
                          : "border border-white/8 text-[#94A3B8] hover:text-white hover:border-white/20"
                      }`}
                    >
                      {i + 1}
                    </motion.button>
                  ))}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium border border-white/8 text-[#94A3B8] hover:text-white hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {t("transactions.pagination.next")}
                  </motion.button>
                </div>
              </div>
            )}
          </div>
        </Reveal>

        {/* ── Summary strip ── */}
        <Reveal delay={0.1}>
          <div className="mt-6 rounded-2xl border border-white/6 bg-[#0F1629]/40 px-5 py-4 flex flex-wrap gap-6 items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <Calendar className="w-3.5 h-3.5" />
              <span>{t("transactions.summary.range")}</span>
            </div>
            <div className="flex flex-wrap gap-6">
              {[
                { label: t("transactions.summary.buys"), value: TRANSACTIONS.filter((tx) => tx.type === "buy").length, color: "#00D4AA" },
                { label: t("transactions.summary.sells"), value: TRANSACTIONS.filter((tx) => tx.type === "sell").length, color: "#F87171" },
                { label: t("transactions.summary.deposits"), value: TRANSACTIONS.filter((tx) => tx.type === "deposit").length, color: "#60A5FA" },
                { label: t("transactions.summary.withdrawals"), value: TRANSACTIONS.filter((tx) => tx.type === "withdrawal").length, color: "#FBBF24" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-[#94A3B8]">
                    {item.value} {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </main>
  );
}