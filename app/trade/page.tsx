"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { ChevronDown, Search, ArrowUp, ArrowDown, Check, X, AlertCircle, Activity, TrendingUp, TrendingDown } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { staggerContainer, fadeInUp, scaleIn } from "@/lib/motion";
import { ASSET_COLORS, SUPPORTED_PAIRS } from "@/lib/data";
import { useTranslations } from "next-intl";

// ─── Mock OHLCV Data ────────────────────────────────────────────────────────

function generateCandles(basePrice: number, count: number) {
  const candles = [];
  let price = basePrice;
  const now = Date.now();
  for (let i = count - 1; i >= 0; i--) {
    const open = price;
    const change = (Math.random() - 0.48) * price * 0.022;
    const close = open + change;
    const high = Math.max(open, close) + Math.random() * price * 0.008;
    const low = Math.min(open, close) - Math.random() * price * 0.008;
    const volume = 200 + Math.random() * 1800;
    const ts = new Date(now - i * 4 * 60 * 60 * 1000);
    const label = ts.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
    candles.push({ open, close, high, low, volume, label, bullish: close >= open });
    price = close;
  }
  return candles;
}

const ASSET_LIST = [
  { symbol: "BTC", name: "Bitcoin",  price: 67_420.5,  change: 2.34,  pair: "BTC/USDT" },
  { symbol: "ETH", name: "Ethereum", price: 3_512.8,   change: -1.12, pair: "ETH/USDT" },
  { symbol: "SOL", name: "Solana",   price: 178.44,    change: 5.67,  pair: "SOL/USDT" },
  { symbol: "BNB", name: "BNB",      price: 598.22,    change: 0.88,  pair: "BNB/USDT" },
  { symbol: "XRP", name: "XRP",      price: 0.6234,    change: -0.45, pair: "XRP/USDT" },
  { symbol: "ADA", name: "Cardano",  price: 0.4512,    change: 1.23,  pair: "ADA/USDT" },
  { symbol: "AVAX", name: "Avalanche", price: 38.91,   change: 3.11,  pair: "AVAX/USDT" },
  { symbol: "DOT", name: "Polkadot", price: 7.84,      change: -2.05, pair: "DOT/USDT" },
];

// ─── Order Book Mock ─────────────────────────────────────────────────────────

function generateOrderBook(midPrice: number) {
  const asks = [];
  const bids = [];
  for (let i = 0; i < 12; i++) {
    const askPrice = midPrice + (i + 1) * midPrice * 0.0003;
    const bidPrice = midPrice - (i + 1) * midPrice * 0.0003;
    const askSize = 0.1 + Math.random() * 3.5;
    const bidSize = 0.1 + Math.random() * 3.5;
    asks.push({ price: askPrice, size: askSize, total: askPrice * askSize });
    bids.push({ price: bidPrice, size: bidSize, total: bidPrice * bidSize });
  }
  const maxAsk = Math.max(...asks.map((a) => a.size));
  const maxBid = Math.max(...bids.map((b) => b.size));
  return {
    asks: asks.map((a) => ({ ...a, depth: (a.size / maxAsk) * 100 })),
    bids: bids.map((b) => ({ ...b, depth: (b.size / maxBid) * 100 })),
  };
}

// ─── Custom Candlestick Bar ──────────────────────────────────────────────────

interface CandlePayload {
  open: number;
  close: number;
  high: number;
  low: number;
  bullish: boolean;
}

function CandlestickBar(props: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: CandlePayload;
}) {
  const { x = 0, y = 0, width = 0, payload } = props;
  if (!payload) return null;
  const { open, close, high, low, bullish } = payload;
  const color = bullish ? "#00D4AA" : "#F43F5E";

  // We need to map price values to pixel coords via the chart's scale.
  // Since Recharts doesn't expose the scale directly to custom shapes,
  // we use the bar's y/height as a proxy for the close price position.
  // Instead, render a simplified visual candlestick using SVG.
  const barWidth = Math.max(width - 2, 2);
  const cx = x + width / 2;

  // Normalize within the bar's bounding box
  const priceRange = high - low || 1;
  const bodyTop = y + ((high - Math.max(open, close)) / priceRange) * (props.height ?? 40);
  const bodyBot = y + ((high - Math.min(open, close)) / priceRange) * (props.height ?? 40);
  const bodyH = Math.max(bodyBot - bodyTop, 1);
  const wickTop = y;
  const wickBot = y + (props.height ?? 40);

  return (
    <g>
      <line x1={cx} y1={wickTop} x2={cx} y2={wickBot} stroke={color} strokeWidth={1} opacity={0.6} />
      <rect x={cx - barWidth / 2} y={bodyTop} width={barWidth} height={bodyH} fill={color} rx={1} />
    </g>
  );
}

// ─── Tooltip ─────────────────────────────────────────────────────────────────

function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: CandlePayload & { label: string; volume: number } }> }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  const bullish = d.close >= d.open;
  return (
    <div className="glass border border-white/10 rounded-xl p-3 text-xs shadow-xl min-w-[160px]">
      <p className="text-[#94A3B8] mb-2">{d.label}</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
        <span className="text-[#94A3B8]">O</span><span className="text-white font-mono">{(d.open ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        <span className="text-[#94A3B8]">H</span><span className="text-white font-mono">{(d.high ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        <span className="text-[#94A3B8]">L</span><span className="text-white font-mono">{(d.low ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        <span className="text-[#94A3B8]">C</span><span className={`font-mono font-semibold ${bullish ? "text-[#00D4AA]" : "text-[#F43F5E]"}`}>{(d.close ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        <span className="text-[#94A3B8]">Vol</span><span className="text-white font-mono">{(d.volume ?? 0).toFixed(2)}</span>
      </div>
    </div>
  );
}

// ─── Order Confirmation Modal ─────────────────────────────────────────────────

const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.88, y: 20 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.35, ease: [0.34, 1.56, 0.64, 1] } },
  exit: { opacity: 0, scale: 0.92, y: 10, transition: { duration: 0.2, ease: "easeIn" } },
};

const checkVariants: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: { pathLength: 1, opacity: 1, transition: { duration: 0.5, delay: 0.2, ease: "easeOut" } },
};

interface ConfirmModalProps {
  order: { side: "buy" | "sell"; pair: string; type: string; amount: string; price: string; total: number; fee: number } | null;
  onClose: () => void;
}

function ConfirmModal({ order, onClose }: ConfirmModalProps) {
  const t = useTranslations();
  if (!order) return null;
  const isBuy = order.side === "buy";

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative glass border border-white/10 rounded-2xl p-8 w-full max-w-sm shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-[#94A3B8] hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>

        {/* Success icon */}
        <div className="flex flex-col items-center mb-6">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isBuy ? "bg-[#00D4AA]/15 border border-[#00D4AA]/30" : "bg-[#F43F5E]/15 border border-[#F43F5E]/30"}`}>
            <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8">
              <motion.path
                d="M5 13l4 4L19 7"
                stroke={isBuy ? "#00D4AA" : "#F43F5E"}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                variants={checkVariants}
                initial="hidden"
                animate="visible"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white">{t("trade.modal.orderPlaced")}</h3>
          <p className="text-sm text-[#94A3B8] mt-1">{t("trade.modal.orderSuccess")}</p>
        </div>

        <div className="space-y-3 bg-white/3 rounded-xl p-4 border border-white/5">
          {[
            { label: t("trade.modal.pair"), value: order.pair },
            { label: t("trade.modal.side"), value: isBuy ? t("trade.buy") : t("trade.sell"), color: isBuy ? "text-[#00D4AA]" : "text-[#F43F5E]" },
            { label: t("trade.modal.type"), value: order.type },
            { label: t("trade.modal.amount"), value: `${order.amount} ${order.pair.split("/")[0] ?? ""}` },
            { label: t("trade.modal.price"), value: `$${(parseFloat(order.price) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
            { label: t("trade.modal.total"), value: `$${(order.total ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
            { label: t("trade.modal.fee"), value: `$${(order.fee ?? 0).toFixed(4)}` },
          ].map(({ label, value, color }) => (
            <div key={label} className="flex justify-between text-sm">
              <span className="text-[#94A3B8]">{label}</span>
              <span className={`font-medium ${color ?? "text-white"}`}>{value}</span>
            </div>
          ))}
        </div>

        <motion.button
          onClick={onClose}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-5 w-full py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-[#00D4AA] to-[#00A882] text-[#020617] hover:shadow-[0_0_24px_rgba(0,212,170,0.4)] transition-all duration-300"
        >
          {t("trade.modal.done")}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function TradePage() {
  const t = useTranslations();

  // Asset selection
  const [selectedAsset, setSelectedAsset] = useState(ASSET_LIST[0]!);
  const [assetSearch, setAssetSearch] = useState("");
  const [assetDropOpen, setAssetDropOpen] = useState(false);

  // Chart data — generated once on mount to avoid hydration mismatch
  const [candles, setCandles] = useState<ReturnType<typeof generateCandles>>([]);
  const [orderBook, setOrderBook] = useState<ReturnType<typeof generateOrderBook>>({ asks: [], bids: [] });

  // Order form
  const [orderSide, setOrderSide] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState<"Market" | "Limit" | "Stop">("Market");
  const [amount, setAmount] = useState("0.01");
  const [limitPrice, setLimitPrice] = useState("");
  const [stopPrice, setStopPrice] = useState("");
  const [sliderPct, setSliderPct] = useState(10);

  // Modal
  const [confirmOrder, setConfirmOrder] = useState<ConfirmModalProps["order"]>(null);

  // Ticker animation
  const [tickerPrice, setTickerPrice] = useState(selectedAsset.price);
  const [priceDir, setPriceDir] = useState<"up" | "down" | "none">("none");
  const prevPriceRef = useRef(selectedAsset.price);

  // Init chart data on mount
  useEffect(() => {
    setCandles(generateCandles(selectedAsset.price, 48));
    setOrderBook(generateOrderBook(selectedAsset.price));
    setTickerPrice(selectedAsset.price);
    prevPriceRef.current = selectedAsset.price;
    setLimitPrice(selectedAsset.price.toFixed(2));
    setStopPrice((selectedAsset.price * 0.98).toFixed(2));
  }, [selectedAsset]);

  // Simulate live price ticks
  useEffect(() => {
    const interval = setInterval(() => {
      setTickerPrice((prev) => {
        const delta = (Math.random() - 0.49) * prev * 0.0008;
        const next = prev + delta;
        setPriceDir(next >= prevPriceRef.current ? "up" : "down");
        prevPriceRef.current = next;
        return next;
      });
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  // Refresh order book periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setOrderBook(generateOrderBook(tickerPrice));
    }, 3000);
    return () => clearInterval(interval);
  }, [tickerPrice]);

  const filteredAssets = ASSET_LIST.filter(
    (a) =>
      a.symbol.toLowerCase().includes(assetSearch.toLowerCase()) ||
      a.name.toLowerCase().includes(assetSearch.toLowerCase())
  );

  const feeRate = 0.001;
  const parsedAmount = parseFloat(amount) || 0;
  const parsedLimit = parseFloat(limitPrice) || tickerPrice;
  const execPrice = orderType === "Market" ? tickerPrice : parsedLimit;
  const estimatedTotal = parsedAmount * execPrice;
  const estimatedFee = estimatedTotal * feeRate;

  const handlePlaceOrder = useCallback(() => {
    setConfirmOrder({
      side: orderSide,
      pair: selectedAsset.pair,
      type: orderType,
      amount,
      price: execPrice.toFixed(2),
      total: estimatedTotal,
      fee: estimatedFee,
    });
  }, [orderSide, selectedAsset, orderType, amount, execPrice, estimatedTotal, estimatedFee]);

  const accentColor = ASSET_COLORS[selectedAsset.symbol] ?? "#00D4AA";

  return (
    <div className="min-h-screen bg-[#020617] pt-16">
      {/* ── Top Bar ── */}
      <Reveal>
        <div className="border-b border-white/5 bg-[#0A0F1E]/80 backdrop-blur-sm">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-6 h-14 overflow-x-auto scrollbar-none">
              {/* Asset Selector */}
              <div className="relative flex-shrink-0">
                <button
                  onClick={() => setAssetDropOpen((v) => !v)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass-light border border-white/8 hover:border-white/15 transition-all duration-200"
                >
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ backgroundColor: accentColor + "33", color: accentColor }}>
                    {selectedAsset.symbol.charAt(0)}
                  </span>
                  <span className="text-white font-semibold text-sm">{selectedAsset.pair}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-[#94A3B8] transition-transform duration-200 ${assetDropOpen ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                  {assetDropOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.18 }}
                      className="absolute top-full left-0 mt-2 w-64 glass border border-white/10 rounded-xl shadow-[0_16px_48px_rgba(0,0,0,0.5)] z-40 overflow-hidden"
                    >
                      <div className="p-2 border-b border-white/5">
                        <div className="flex items-center gap-2 px-2 py-1.5 bg-white/5 rounded-lg">
                          <Search className="w-3.5 h-3.5 text-[#94A3B8]" />
                          <input
                            value={assetSearch}
                            onChange={(e) => setAssetSearch(e.target.value)}
                            placeholder={t("trade.searchPairs")}
                            className="bg-transparent text-sm text-white placeholder-[#475569] outline-none flex-1"
                          />
                        </div>
                      </div>
                      <div className="max-h-56 overflow-y-auto py-1">
                        {filteredAssets.map((asset) => (
                          <button
                            key={asset.symbol}
                            onClick={() => { setSelectedAsset(asset); setAssetDropOpen(false); setAssetSearch(""); }}
                            className={`w-full flex items-center justify-between px-3 py-2 hover:bg-white/5 transition-colors text-left ${selectedAsset.symbol === asset.symbol ? "bg-white/5" : ""}`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ backgroundColor: (ASSET_COLORS[asset.symbol] ?? "#00D4AA") + "33", color: ASSET_COLORS[asset.symbol] ?? "#00D4AA" }}>
                                {asset.symbol.charAt(0)}
                              </span>
                              <div>
                                <p className="text-sm font-medium text-white">{asset.pair}</p>
                                <p className="text-[11px] text-[#94A3B8]">{asset.name}</p>
                              </div>
                            </div>
                            <span className={`text-xs font-medium ${asset.change >= 0 ? "text-[#00D4AA]" : "text-[#F43F5E]"}`}>
                              {asset.change >= 0 ? "+" : ""}{asset.change.toFixed(2)}%
                            </span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Live Price */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={Math.round(tickerPrice * 100)}
                    initial={{ opacity: 0, y: priceDir === "up" ? 6 : -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`text-xl font-bold font-mono ${priceDir === "up" ? "text-[#00D4AA]" : priceDir === "down" ? "text-[#F43F5E]" : "text-white"}`}
                  >
                    ${tickerPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </motion.span>
                </AnimatePresence>
                {priceDir === "up" ? <ArrowUp className="w-4 h-4 text-[#00D4AA]" /> : priceDir === "down" ? <ArrowDown className="w-4 h-4 text-[#F43F5E]" /> : null}
              </div>

              {/* Stats */}
              {[
                { label: t("trade.stats.24hChange"), value: `${selectedAsset.change >= 0 ? "+" : ""}${selectedAsset.change.toFixed(2)}%`, color: selectedAsset.change >= 0 ? "text-[#00D4AA]" : "text-[#F43F5E]" },
                { label: t("trade.stats.24hHigh"), value: `$${(selectedAsset.price * 1.032).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, color: "text-white" },
                { label: t("trade.stats.24hLow"), value: `$${(selectedAsset.price * 0.971).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, color: "text-white" },
                { label: t("trade.stats.24hVolume"), value: `$${(selectedAsset.price * 48_200).toLocaleString("en-US", { maximumFractionDigits: 0 })}`, color: "text-white" },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex-shrink-0 border-l border-white/5 pl-6">
                  <p className="text-[10px] text-[#475569] uppercase tracking-wider">{label}</p>
                  <p className={`text-sm font-semibold font-mono ${color}`}>{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {/* ── Main Grid ── */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px_320px] gap-4">

          {/* ── LEFT: Chart Panel ── */}
          <Reveal direction="left">
            <div className="glass border border-white/8 rounded-2xl overflow-hidden">
              {/* Chart header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#00D4AA]" />
                  <span className="text-sm font-semibold text-white">{t("trade.chart.title")}</span>
                  <span className="text-xs text-[#475569]">{t("trade.chart.interval4h")}</span>
                </div>
                <div className="flex items-center gap-1">
                  {["1H", "4H", "1D", "1W"].map((tf) => (
                    <button key={tf} className={`px-2.5 py-1 text-xs rounded-md transition-colors ${tf === "4H" ? "bg-[#00D4AA]/15 text-[#00D4AA] border border-[#00D4AA]/25" : "text-[#94A3B8] hover:text-white hover:bg-white/5"}`}>
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              {/* Candlestick Chart */}
              <div className="p-4">
                <ResponsiveContainer width="100%" height={280}>
                  <ComposedChart data={candles} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "#475569", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      interval={7}
                    />
                    <YAxis
                      domain={["auto", "auto"]}
                      tick={{ fill: "#475569", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}`}
                      width={72}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="high" shape={<CandlestickBar />} isAnimationActive={false}>
                      {candles.map((c, i) => (
                        <Cell key={i} fill={c.bullish ? "#00D4AA" : "#F43F5E"} />
                      ))}
                    </Bar>
                  </ComposedChart>
                </ResponsiveContainer>

                {/* Volume histogram */}
                <div className="mt-1">
                  <p className="text-[10px] text-[#475569] uppercase tracking-wider mb-1 px-1">{t("trade.chart.volume")}</p>
                  <ResponsiveContainer width="100%" height={60}>
                    <ComposedChart data={candles} margin={{ top: 0, right: 4, left: 0, bottom: 0 }}>
                      <XAxis dataKey="label" hide />
                      <YAxis hide />
                      <Bar dataKey="volume" radius={[2, 2, 0, 0]} isAnimationActive={false}>
                        {candles.map((c, i) => (
                          <Cell key={i} fill={c.bullish ? "rgba(0,212,170,0.35)" : "rgba(244,63,94,0.35)"} />
                        ))}
                      </Bar>
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent trades ticker */}
              <div className="border-t border-white/5 px-5 py-3">
                <p className="text-[10px] text-[#475569] uppercase tracking-wider mb-2">{t("trade.chart.recentTrades")}</p>
                <div className="space-y-1 max-h-28 overflow-hidden">
                  {candles.slice(-6).reverse().map((c, i) => (
                    <div key={i} className="flex items-center justify-between text-xs font-mono">
                      <span className={c.bullish ? "text-[#00D4AA]" : "text-[#F43F5E]"}>
                        {(c.close ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span className="text-[#475569]">{(c.volume ?? 0).toFixed(4)}</span>
                      <span className="text-[#334155]">{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          {/* ── CENTER: Order Book ── */}
          <Reveal direction="up" delay={0.08}>
            <div className="glass border border-white/8 rounded-2xl overflow-hidden flex flex-col h-full">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
                <span className="text-sm font-semibold text-white">{t("trade.orderBook.title")}</span>
                <span className="text-[10px] text-[#475569] uppercase tracking-wider">{t("trade.orderBook.depth")}</span>
              </div>

              {/* Column headers */}
              <div className="grid grid-cols-3 px-4 py-2 text-[10px] text-[#475569] uppercase tracking-wider border-b border-white/5">
                <span>{t("trade.orderBook.price")}</span>
                <span className="text-center">{t("trade.orderBook.size")}</span>
                <span className="text-right">{t("trade.orderBook.total")}</span>
              </div>

              {/* Asks */}
              <div className="flex-1 overflow-hidden">
                <div className="space-y-0.5 px-2 py-1">
                  {orderBook.asks.slice(0, 10).reverse().map((ask, i) => (
                    <motion.div
                      key={i}
                      layout
                      className="relative grid grid-cols-3 px-2 py-0.5 rounded text-xs font-mono group cursor-pointer hover:bg-white/3"
                    >
                      <div
                        className="absolute inset-y-0 right-0 rounded bg-[#F43F5E]/8"
                        style={{ width: `${ask.depth}%` }}
                      />
                      <span className="relative text-[#F43F5E]">{(ask.price ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      <span className="relative text-center text-[#94A3B8]">{(ask.size ?? 0).toFixed(4)}</span>
                      <span className="relative text-right text-[#475569]">{(ask.total ?? 0).toFixed(2)}</span>
                    </motion.div>
                  ))}
                </div>

                {/* Spread */}
                <div className="flex items-center justify-between px-4 py-2 bg-white/3 border-y border-white/5 my-1">
                  <span className="text-[10px] text-[#475569] uppercase tracking-wider">{t("trade.orderBook.spread")}</span>
                  <span className="text-xs font-mono text-[#00D4AA] font-semibold">
                    {orderBook.asks[0] && orderBook.bids[0]
                      ? `$${((orderBook.asks[0].price ?? 0) - (orderBook.bids[0].price ?? 0)).toFixed(2)}`
                      : "—"}
                  </span>
                  <span className="text-[10px] text-[#475569]">
                    {orderBook.asks[0] && orderBook.bids[0]
                      ? `${(((orderBook.asks[0].price ?? 0) - (orderBook.bids[0].price ?? 0)) / (orderBook.asks[0].price ?? 1) * 100).toFixed(3)}%`
                      : "—"}
                  </span>
                </div>

                <div className="space-y-0.5 px-2 py-1">
                  {orderBook.bids.slice(0, 10).map((bid, i) => (
                    <motion.div
                      key={i}
                      layout
                      className="relative grid grid-cols-3 px-2 py-0.5 rounded text-xs font-mono group cursor-pointer hover:bg-white/3"
                    >
                      <div
                        className="absolute inset-y-0 right-0 rounded bg-[#00D4AA]/8"
                        style={{ width: `${bid.depth}%` }}
                      />
                      <span className="relative text-[#00D4AA]">{(bid.price ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      <span className="relative text-center text-[#94A3B8]">{(bid.size ?? 0).toFixed(4)}</span>
                      <span className="relative text-right text-[#475569]">{(bid.total ?? 0).toFixed(2)}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          {/* ── RIGHT: Order Form ── */}
          <Reveal direction="right" delay={0.12}>
            <div className="glass border border-white/8 rounded-2xl overflow-hidden flex flex-col">
              {/* Buy / Sell tabs */}
              <div className="grid grid-cols-2 p-1 m-3 bg-white/3 rounded-xl border border-white/5">
                {(["buy", "sell"] as const).map((side) => (
                  <button
                    key={side}
                    onClick={() => setOrderSide(side)}
                    className={`py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      orderSide === side
                        ? side === "buy"
                          ? "bg-[#00D4AA] text-[#020617] shadow-[0_0_16px_rgba(0,212,170,0.35)]"
                          : "bg-[#F43F5E] text-white shadow-[0_0_16px_rgba(244,63,94,0.35)]"
                        : "text-[#94A3B8] hover:text-white"
                    }`}
                  >
                    {side === "buy" ? t("trade.buy") : t("trade.sell")}
                  </button>
                ))}
              </div>

              <div className="px-4 pb-4 space-y-4 flex-1">
                {/* Order type tabs */}
                <div className="flex gap-1 bg-white/3 rounded-lg p-0.5 border border-white/5">
                  {(["Market", "Limit", "Stop"] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setOrderType(type)}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all duration-200 ${
                        orderType === type
                          ? "bg-white/10 text-white border border-white/10"
                          : "text-[#475569] hover:text-[#94A3B8]"
                      }`}
                    >
                      {t(`trade.orderType.${type.toLowerCase()}`)}
                    </button>
                  ))}
                </div>

                {/* Available balance */}
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#475569]">{t("trade.form.available")}</span>
                  <span className="text-white font-mono font-medium">
                    {orderSide === "buy" ? "$12,450.80 USDT" : `0.4821 ${selectedAsset.symbol}`}
                  </span>
                </div>

                {/* Price input (Limit / Stop) */}
                {orderType !== "Market" && (
                  <div>
                    <label className="block text-xs text-[#475569] mb-1.5">
                      {orderType === "Stop" ? t("trade.form.stopPrice") : t("trade.form.limitPrice")}
                    </label>
                    <div className="flex items-center gap-2 bg-white/5 border border-white/8 rounded-xl px-3 py-2.5 focus-within:border-[#00D4AA]/40 transition-colors">
                      <input
                        type="number"
                        value={orderType === "Stop" ? stopPrice : limitPrice}
                        onChange={(e) => orderType === "Stop" ? setStopPrice(e.target.value) : setLimitPrice(e.target.value)}
                        className="flex-1 bg-transparent text-sm font-mono text-white outline-none min-w-0"
                        placeholder="0.00"
                      />
                      <span className="text-xs text-[#475569] flex-shrink-0">USDT</span>
                    </div>
                  </div>
                )}

                {/* Amount input */}
                <div>
                  <label className="block text-xs text-[#475569] mb-1.5">{t("trade.form.amount")}</label>
                  <div className="flex items-center gap-2 bg-white/5 border border-white/8 rounded-xl px-3 py-2.5 focus-within:border-[#00D4AA]/40 transition-colors">
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="flex-1 bg-transparent text-sm font-mono text-white outline-none min-w-0"
                      placeholder="0.00"
                      min="0"
                      step="0.0001"
                    />
                    <span className="text-xs text-[#475569] flex-shrink-0">{selectedAsset.symbol}</span>
                  </div>
                </div>

                {/* Slider */}
                <div>
                  <div className="flex justify-between text-[10px] text-[#475569] mb-1.5">
                    {[0, 25, 50, 75, 100].map((pct) => (
                      <button
                        key={pct}
                        onClick={() => {
                          setSliderPct(pct);
                          const maxAmt = orderSide === "buy" ? 12450.8 / execPrice : 0.4821;
                          setAmount(((maxAmt * pct) / 100).toFixed(4));
                        }}
                        className={`px-1.5 py-0.5 rounded text-[10px] transition-colors ${sliderPct === pct ? "text-[#00D4AA]" : "hover:text-white"}`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                  <div className="relative h-1.5 bg-white/8 rounded-full">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#00D4AA] to-[#00A882] transition-all duration-200"
                      style={{ width: `${sliderPct}%` }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sliderPct}
                      onChange={(e) => {
                        const pct = parseInt(e.target.value, 10);
                        setSliderPct(pct);
                        const maxAmt = orderSide === "buy" ? 12450.8 / execPrice : 0.4821;
                        setAmount(((maxAmt * pct) / 100).toFixed(4));
                      }}
                      className="absolute inset-0 w-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-white/3 rounded-xl p-3 border border-white/5 space-y-2">
                  {[
                    { label: t("trade.form.execPrice"), value: `$${execPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
                    { label: t("trade.form.estimatedTotal"), value: `$${estimatedTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
                    { label: t("trade.form.fee"), value: `$${estimatedFee.toFixed(4)} (0.10%)` },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between text-xs">
                      <span className="text-[#475569]">{label}</span>
                      <span className="text-white font-mono">{value}</span>
                    </div>
                  ))}
                </div>

                {/* Place order button */}
                <motion.button
                  onClick={handlePlaceOrder}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={parsedAmount <= 0}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed ${
                    orderSide === "buy"
                      ? "bg-gradient-to-r from-[#00D4AA] to-[#00A882] text-[#020617] hover:shadow-[0_0_24px_rgba(0,212,170,0.45)]"
                      : "bg-gradient-to-r from-[#F43F5E] to-[#E11D48] text-white hover:shadow-[0_0_24px_rgba(244,63,94,0.45)]"
                  }`}
                >
                  {orderSide === "buy"
                    ? t("trade.form.buyButton", { symbol: selectedAsset.symbol })
                    : t("trade.form.sellButton", { symbol: selectedAsset.symbol })}
                </motion.button>

                {/* Disclaimer */}
                <div className="flex items-start gap-2 text-[10px] text-[#334155] leading-relaxed">
                  <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                  <span>{t("trade.form.disclaimer")}</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ── Bottom: Open Orders ── */}
        <Reveal delay={0.15} className="mt-4">
          <div className="glass border border-white/8 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-white">{t("trade.openOrders.title")}</span>
                <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-[#00D4AA]/15 text-[#00D4AA] border border-[#00D4AA]/25">2 {t("trade.openOrders.active")}</span>
              </div>
              <button className="text-xs text-[#F43F5E] hover:text-[#F43F5E]/80 transition-colors font-medium">{t("trade.openOrders.cancelAll")}</button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-white/5">
                    {[t("trade.openOrders.col.time"), t("trade.openOrders.col.pair"), t("trade.openOrders.col.type"), t("trade.openOrders.col.side"), t("trade.openOrders.col.price"), t("trade.openOrders.col.amount"), t("trade.openOrders.col.filled"), t("trade.openOrders.col.status"), ""].map((h) => (
                      <th key={h} className="text-left px-4 py-2.5 text-[#475569] font-medium uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <motion.tbody variants={staggerContainer} initial="hidden" animate="visible">
                  {[
                    { time: "14:32:01", pair: "BTC/USDT", type: "Limit", side: "buy" as const, price: 65_800, amount: 0.05, filled: 0, status: "Open" },
                    { time: "13:15:44", pair: "ETH/USDT", type: "Stop",  side: "sell" as const, price: 3_400, amount: 0.8,  filled: 0, status: "Triggered" },
                  ].map((order, i) => (
                    <motion.tr key={i} variants={fadeInUp} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                      <td className="px-4 py-3 font-mono text-[#475569]">{order.time}</td>
                      <td className="px-4 py-3 font-semibold text-white">{order.pair}</td>
                      <td className="px-4 py-3 text-[#94A3B8]">{order.type}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${order.side === "buy" ? "bg-[#00D4AA]/15 text-[#00D4AA]" : "bg-[#F43F5E]/15 text-[#F43F5E]"}`}>
                          {order.side === "buy" ? t("trade.buy") : t("trade.sell")}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-white">${(order.price ?? 0).toLocaleString("en-US")}</td>
                      <td className="px-4 py-3 font-mono text-[#94A3B8]">{order.amount}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1 bg-white/8 rounded-full overflow-hidden">
                            <div className="h-full bg-[#00D4AA] rounded-full" style={{ width: `${order.filled}%` }} />
                          </div>
                          <span className="text-[#475569]">{order.filled}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${order.status === "Open" ? "bg-blue-500/15 text-blue-400" : "bg-yellow-500/15 text-yellow-400"}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button className="text-[#F43F5E] hover:text-[#F43F5E]/70 transition-colors">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </motion.tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </div>

      {/* ── Confirmation Modal ── */}
      <AnimatePresence>
        {confirmOrder && (
          <ConfirmModal order={confirmOrder} onClose={() => setConfirmOrder(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}