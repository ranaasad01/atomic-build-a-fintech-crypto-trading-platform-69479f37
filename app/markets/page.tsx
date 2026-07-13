"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, TrendingUp, TrendingDown, ChevronUp, ChevronDown, ArrowUpDown, Star, Flame, Zap, Shield, Activity } from 'lucide-react';
import { Treemap, ResponsiveContainer, Tooltip } from "recharts";
import { Reveal } from "@/components/Reveal";
import { staggerContainer, fadeInUp, scaleIn } from "@/lib/motion";
import { ASSET_COLORS } from "@/lib/data";
import { useTranslations } from "next-intl";

// ─── Mock Data ────────────────────────────────────────────────────────────────

interface Asset {
  id: string;
  symbol: string;
  name: string;
  category: "Layer1" | "Layer2" | "DeFi" | "Stablecoin" | "All";
  price: number;
  change24h: number;
  change7d: number;
  volume24h: number;
  marketCap: number;
  circulatingSupply: number;
  image: string;
  sparkline: number[];
  trending: boolean;
  rank: number;
}

const ASSETS: Asset[] = [
  {
    id: "bitcoin",
    symbol: "BTC",
    name: "Bitcoin",
    category: "Layer1",
    price: 67_420.55,
    change24h: 2.34,
    change7d: 8.12,
    volume24h: 38_400_000_000,
    marketCap: 1_320_000_000_000,
    circulatingSupply: 19_600_000,
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Bitcoin.svg/1280px-Bitcoin.svg.png",
    sparkline: [58000, 60200, 59800, 62000, 63500, 65000, 67420],
    trending: true,
    rank: 1,
  },
  {
    id: "ethereum",
    symbol: "ETH",
    name: "Ethereum",
    category: "Layer1",
    price: 3_512.80,
    change24h: 1.87,
    change7d: 5.44,
    volume24h: 18_200_000_000,
    marketCap: 422_000_000_000,
    circulatingSupply: 120_100_000,
    image: "https://s2.coinmarketcap.com/static/img/coins/200x200/1027.png",
    sparkline: [3100, 3200, 3150, 3300, 3400, 3480, 3512],
    trending: true,
    rank: 2,
  },
  {
    id: "solana",
    symbol: "SOL",
    name: "Solana",
    category: "Layer1",
    price: 178.42,
    change24h: 4.21,
    change7d: 12.88,
    volume24h: 4_800_000_000,
    marketCap: 78_000_000_000,
    circulatingSupply: 437_000_000,
    image: "https://upload.wikimedia.org/wikipedia/en/b/b9/Solana_logo.png",
    sparkline: [145, 150, 155, 160, 168, 172, 178],
    trending: true,
    rank: 3,
  },
  {
    id: "bnb",
    symbol: "BNB",
    name: "BNB",
    category: "Layer1",
    price: 612.30,
    change24h: -0.54,
    change7d: 2.11,
    volume24h: 2_100_000_000,
    marketCap: 91_000_000_000,
    circulatingSupply: 148_600_000,
    image: "https://upload.wikimedia.org/wikipedia/commons/1/1c/BNB%2C_native_cryptocurrency_for_the_Binance_Smart_Chain.svg",
    sparkline: [600, 605, 598, 610, 608, 615, 612],
    trending: false,
    rank: 4,
  },
  {
    id: "xrp",
    symbol: "XRP",
    name: "XRP",
    category: "Layer1",
    price: 0.6124,
    change24h: -1.23,
    change7d: -3.44,
    volume24h: 1_900_000_000,
    marketCap: 33_500_000_000,
    circulatingSupply: 54_700_000_000,
    image: "https://image.coinpedia.org/wp-content/uploads/2026/07/07164153/xrp-price-eyes-breakout-as-etf-inflows-stay-strong-1.webp",
    sparkline: [0.65, 0.63, 0.64, 0.62, 0.61, 0.615, 0.612],
    trending: false,
    rank: 5,
  },
  {
    id: "cardano",
    symbol: "ADA",
    name: "Cardano",
    category: "Layer1",
    price: 0.4812,
    change24h: 0.88,
    change7d: 1.22,
    volume24h: 520_000_000,
    marketCap: 17_100_000_000,
    circulatingSupply: 35_500_000_000,
    image: "https://s3.coinmarketcap.com/static-gravity/image/4aec70f6f1254e4f89650cc68ae49f3c.png",
    sparkline: [0.46, 0.47, 0.465, 0.475, 0.48, 0.479, 0.481],
    trending: false,
    rank: 6,
  },
  {
    id: "avalanche",
    symbol: "AVAX",
    name: "Avalanche",
    category: "Layer1",
    price: 38.74,
    change24h: 3.15,
    change7d: 9.67,
    volume24h: 780_000_000,
    marketCap: 15_800_000_000,
    circulatingSupply: 408_000_000,
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Avalanche_on_Everest.jpg/1280px-Avalanche_on_Everest.jpg",
    sparkline: [33, 34, 35, 36, 37, 38, 38.74],
    trending: false,
    rank: 7,
  },
  {
    id: "polygon",
    symbol: "MATIC",
    name: "Polygon",
    category: "Layer2",
    price: 0.8934,
    change24h: 2.67,
    change7d: 7.33,
    volume24h: 620_000_000,
    marketCap: 8_300_000_000,
    circulatingSupply: 9_300_000_000,
    image: "https://cdn1.byjus.com/wp-content/uploads/2021/04/types-of-polygons1.png",
    sparkline: [0.80, 0.82, 0.83, 0.85, 0.87, 0.89, 0.893],
    trending: false,
    rank: 8,
  },
  {
    id: "arbitrum",
    symbol: "ARB",
    name: "Arbitrum",
    category: "Layer2",
    price: 1.124,
    change24h: 5.44,
    change7d: 14.22,
    volume24h: 480_000_000,
    marketCap: 4_500_000_000,
    circulatingSupply: 4_000_000_000,
    image: "https://pbs.twimg.com/profile_images/1636368041188511745/CoZ-_TLh.png",
    sparkline: [0.92, 0.95, 0.98, 1.02, 1.06, 1.10, 1.124],
    trending: false,
    rank: 9,
  },
  {
    id: "optimism",
    symbol: "OP",
    name: "Optimism",
    category: "Layer2",
    price: 2.341,
    change24h: 3.88,
    change7d: 11.55,
    volume24h: 310_000_000,
    marketCap: 2_800_000_000,
    circulatingSupply: 1_200_000_000,
    image: "https://images.squarespace-cdn.com/content/v1/52d481cbe4b0e9203b293536/1614465256025-DYW8EJQZ7362K95L3YJ6/Optimism+%282%29.png",
    sparkline: [2.0, 2.05, 2.1, 2.15, 2.22, 2.30, 2.341],
    trending: false,
    rank: 10,
  },
  {
    id: "uniswap",
    symbol: "UNI",
    name: "Uniswap",
    category: "DeFi",
    price: 10.82,
    change24h: -0.34,
    change7d: 4.12,
    volume24h: 220_000_000,
    marketCap: 6_500_000_000,
    circulatingSupply: 600_000_000,
    image: "https://play-lh.googleusercontent.com/HKrFtbKCiF0_MqstbSCKNvhvl3UhrRsS8FOZwuLRCHb37FrVl4IO6-czZCKhZkxWrlgtmAeNGrK17UfxIgH5Ag",
    sparkline: [10.2, 10.4, 10.3, 10.5, 10.7, 10.8, 10.82],
    trending: false,
    rank: 11,
  },
  {
    id: "aave",
    symbol: "AAVE",
    name: "Aave",
    category: "DeFi",
    price: 112.40,
    change24h: 1.55,
    change7d: 6.88,
    volume24h: 180_000_000,
    marketCap: 1_680_000_000,
    circulatingSupply: 14_900_000,
    image: "https://berkeleyhighjacket.com/img/asset/YXNzZXRzLzIwMjUvMDIvYzE3NGQ5YzItNWNkNy00MWIwLTlkMGYtMjZhYmMwZDk3ZDkzLmpwZWc=/c174d9c2-5cd7-41b0-9d0f-26abc0d97d93.jpeg?w=2048&s=ce7f908dcd79f48dfdafb32118ce6c7e",
    sparkline: [102, 105, 107, 108, 110, 111, 112.4],
    trending: false,
    rank: 12,
  },
  {
    id: "chainlink",
    symbol: "LINK",
    name: "Chainlink",
    category: "DeFi",
    price: 18.64,
    change24h: 2.11,
    change7d: 5.77,
    volume24h: 560_000_000,
    marketCap: 10_900_000_000,
    circulatingSupply: 587_000_000,
    image: "https://cdn.prod.website-files.com/5f75fe1dce99248be5a892db/69dd5bdfc8163c5ca0545292_Chainlink%20The%20Block%20Image.jpg",
    sparkline: [17.0, 17.4, 17.8, 18.0, 18.2, 18.5, 18.64],
    trending: false,
    rank: 13,
  },
  {
    id: "usdt",
    symbol: "USDT",
    name: "Tether",
    category: "Stablecoin",
    price: 1.0001,
    change24h: 0.01,
    change7d: 0.02,
    volume24h: 82_000_000_000,
    marketCap: 112_000_000_000,
    circulatingSupply: 112_000_000_000,
    image: "https://cdn.corporatefinanceinstitute.com/assets/tether.jpeg",
    sparkline: [1.0, 1.0, 1.0001, 0.9999, 1.0, 1.0001, 1.0001],
    trending: false,
    rank: 14,
  },
  {
    id: "usdc",
    symbol: "USDC",
    name: "USD Coin",
    category: "Stablecoin",
    price: 0.9999,
    change24h: -0.01,
    change7d: 0.00,
    volume24h: 7_200_000_000,
    marketCap: 32_000_000_000,
    circulatingSupply: 32_000_000_000,
    image: "https://upload.wikimedia.org/wikipedia/en/f/fe/Sacagawea_dollar_obverse.png",
    sparkline: [1.0, 1.0, 0.9999, 1.0, 1.0, 0.9999, 0.9999],
    trending: false,
    rank: 15,
  },
  {
    id: "polkadot",
    symbol: "DOT",
    name: "Polkadot",
    category: "Layer1",
    price: 8.24,
    change24h: -1.88,
    change7d: -2.33,
    volume24h: 340_000_000,
    marketCap: 10_500_000_000,
    circulatingSupply: 1_274_000_000,
    image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Polka_dots.svg/1280px-Polka_dots.svg.png",
    sparkline: [8.8, 8.6, 8.5, 8.4, 8.3, 8.25, 8.24],
    trending: false,
    rank: 16,
  },
];

type SortKey = "rank" | "price" | "change24h" | "change7d" | "volume24h" | "marketCap";
type SortDir = "asc" | "desc";
type Category = "All" | "Layer1" | "Layer2" | "DeFi" | "Stablecoin";

// ─── Sparkline SVG ────────────────────────────────────────────────────────────

function SparklineSVG({ data, positive }: { data: number[]; positive: boolean }) {
  const width = 96;
  const height = 36;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  });
  const pathD = `M ${pts.join(" L ")}`;
  const fillD = `M 0,${height} L ${pts.join(" L ")} L ${width},${height} Z`;
  const color = positive ? "#00D4AA" : "#F43F5E";

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <defs>
        <linearGradient id={`sg-${positive ? "pos" : "neg"}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fillD} fill={`url(#sg-${positive ? "pos" : "neg"})`} />
      <path d={pathD} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Format helpers ───────────────────────────────────────────────────────────

function fmtPrice(n: number): string {
  if (n >= 1000) return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  if (n >= 1) return `$${n.toFixed(4)}`;
  return `$${n.toFixed(6)}`;
}

function fmtLarge(n: number): string {
  if (n >= 1_000_000_000_000) return `$${(n / 1_000_000_000_000).toFixed(2)}T`;
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  return `$${n.toLocaleString("en-US")}`;
}

function fmtPct(n: number): string {
  return `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
}

// ─── Treemap custom content ───────────────────────────────────────────────────

interface TreemapContentProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  name?: string;
  symbol?: string;
  change24h?: number;
  root?: boolean;
  depth?: number;
}

function TreemapContent(props: TreemapContentProps) {
  const { x = 0, y = 0, width = 0, height = 0, name, symbol, change24h, depth } = props;
  if (depth !== 1 || width < 30 || height < 30) return null;
  const positive = (change24h ?? 0) >= 0;
  const color = ASSET_COLORS[symbol ?? ""] ?? "#334155";
  const bgColor = positive
    ? `rgba(0,212,170,0.15)`
    : `rgba(244,63,94,0.15)`;
  const borderColor = positive ? "rgba(0,212,170,0.4)" : "rgba(244,63,94,0.4)";

  return (
    <g>
      <rect
        x={x + 1}
        y={y + 1}
        width={width - 2}
        height={height - 2}
        rx={8}
        fill={bgColor}
        stroke={borderColor}
        strokeWidth={1}
      />
      <rect
        x={x + 1}
        y={y + 1}
        width={4}
        height={height - 2}
        rx={2}
        fill={color}
        opacity={0.8}
      />
      {width > 60 && height > 40 && (
        <>
          <text
            x={x + 14}
            y={y + height / 2 - 6}
            fill="#F1F5F9"
            fontSize={Math.min(14, width / 6)}
            fontWeight={700}
            fontFamily="inherit"
          >
            {symbol}
          </text>
          {height > 55 && (
            <text
              x={x + 14}
              y={y + height / 2 + 10}
              fill={positive ? "#00D4AA" : "#F43F5E"}
              fontSize={Math.min(11, width / 8)}
              fontFamily="inherit"
            >
              {fmtPct(change24h ?? 0)}
            </text>
          )}
        </>
      )}
    </g>
  );
}

// ─── Trending Card ────────────────────────────────────────────────────────────

function TrendingCard({ asset, rank }: { asset: Asset; rank: number }) {
  const positive = asset.change24h >= 0;
  const color = ASSET_COLORS[asset.symbol] ?? "#334155";

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="relative overflow-hidden rounded-2xl border border-white/8 bg-white/3 backdrop-blur-sm p-5 flex flex-col gap-4 cursor-pointer group"
      style={{ boxShadow: `0 0 0 1px rgba(255,255,255,0.04), 0 8px 32px rgba(0,0,0,0.3), 0 0 40px ${color}10` }}
    >
      {/* Accent glow */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: color }}
      />
      {/* Rank badge */}
      <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
        <span className="text-[10px] font-bold text-[#94A3B8]">#{rank}</span>
      </div>

      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black text-white"
          style={{ background: `linear-gradient(135deg, ${color}40, ${color}20)`, border: `1px solid ${color}40` }}
        >
          {asset.symbol.slice(0, 2)}
        </div>
        <div>
          <p className="text-sm font-semibold text-white leading-tight">{asset.name}</p>
          <p className="text-xs text-[#64748B]">{asset.symbol}</p>
        </div>
        <Flame className="w-4 h-4 text-orange-400 ml-auto" />
      </div>

      <div>
        <p className="text-2xl font-bold text-white tracking-tight">{fmtPrice(asset.price)}</p>
        <div className="flex items-center gap-1.5 mt-1">
          {positive ? (
            <TrendingUp className="w-3.5 h-3.5 text-[#00D4AA]" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5 text-[#F43F5E]" />
          )}
          <span className={`text-sm font-semibold ${positive ? "text-[#00D4AA]" : "text-[#F43F5E]"}`}>
            {fmtPct(asset.change24h)}
          </span>
          <span className="text-xs text-[#475569]">24h</span>
        </div>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs text-[#475569]">Market Cap</p>
          <p className="text-sm font-medium text-[#94A3B8]">{fmtLarge(asset.marketCap)}</p>
        </div>
        <SparklineSVG data={asset.sparkline} positive={positive} />
      </div>
    </motion.div>
  );
}

// ─── Category Tab ─────────────────────────────────────────────────────────────

const CATEGORIES: { key: Category; label: string; icon: React.ReactNode }[] = [
  { key: "All", label: "All Assets", icon: <Star className="w-3.5 h-3.5" /> },
  { key: "Layer1", label: "Layer 1", icon: <Shield className="w-3.5 h-3.5" /> },
  { key: "Layer2", label: "Layer 2", icon: <Zap className="w-3.5 h-3.5" /> },
  { key: "DeFi", label: "DeFi", icon: <Activity className="w-3.5 h-3.5" /> },
  { key: "Stablecoin", label: "Stablecoins", icon: <Shield className="w-3.5 h-3.5" /> },
];

// ─── Sort Icon ────────────────────────────────────────────────────────────────

function SortIcon({ col, sortKey, sortDir }: { col: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (col !== sortKey) return <ArrowUpDown className="w-3.5 h-3.5 text-[#334155]" />;
  return sortDir === "asc"
    ? <ChevronUp className="w-3.5 h-3.5 text-[#00D4AA]" />
    : <ChevronDown className="w-3.5 h-3.5 text-[#00D4AA]" />;
}

// ─── Treemap tooltip ──────────────────────────────────────────────────────────

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: Asset & { value: number } }> }) {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;
  const positive = (d.change24h ?? 0) >= 0;
  return (
    <div className="rounded-xl border border-white/10 bg-[#0F172A]/95 backdrop-blur-xl p-3 shadow-2xl text-xs">
      <p className="font-bold text-white mb-1">{d.name} ({d.symbol})</p>
      <p className="text-[#94A3B8]">Market Cap: <span className="text-white">{fmtLarge(d.marketCap)}</span></p>
      <p className={positive ? "text-[#00D4AA]" : "text-[#F43F5E]"}>24h: {fmtPct(d.change24h)}</p>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

// Need Activity icon for category tab
;

export default function MarketsPage() {
  const t = useTranslations();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [watchlist, setWatchlist] = useState<Set<string>>(new Set(["bitcoin", "ethereum"]));
  const [flashMap, setFlashMap] = useState<Record<string, "up" | "down" | null>>({});
  const prevPrices = useRef<Record<string, number>>({});

  // Simulate price flashes
  useEffect(() => {
    const interval = setInterval(() => {
      const newFlash: Record<string, "up" | "down" | null> = {};
      ASSETS.forEach((a) => {
        const prev = prevPrices.current[a.id];
        if (prev !== undefined && prev !== a.price) {
          newFlash[a.id] = a.price > prev ? "up" : "down";
        }
        prevPrices.current[a.id] = a.price;
      });
      if (Object.keys(newFlash).length > 0) {
        setFlashMap(newFlash);
        setTimeout(() => setFlashMap({}), 600);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const toggleWatchlist = (id: string) => {
    setWatchlist((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const filtered = useMemo(() => {
    let list = [...ASSETS];
    if (category !== "All") {
      list = list.filter((a) => a.category === category);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.symbol.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      const av = a[sortKey] as number;
      const bv = b[sortKey] as number;
      return sortDir === "asc" ? av - bv : bv - av;
    });
    return list;
  }, [search, category, sortKey, sortDir]);

  const trending = useMemo(() => ASSETS.filter((a) => a.trending).slice(0, 3), []);

  const treemapData = useMemo(
    () =>
      ASSETS.filter((a) => a.category !== "Stablecoin").map((a) => ({
        ...a,
        name: a.name,
        size: a.marketCap,
        value: a.marketCap,
      })),
    []
  );

  const totalMarketCap = useMemo(
    () => ASSETS.reduce((s, a) => s + a.marketCap, 0),
    []
  );

  const totalVolume = useMemo(
    () => ASSETS.reduce((s, a) => s + a.volume24h, 0),
    []
  );

  const gainers = useMemo(
    () => [...ASSETS].sort((a, b) => b.change24h - a.change24h).slice(0, 3),
    []
  );

  return (
    <main className="min-h-screen bg-[#020617] text-white pt-20 pb-24">
      {/* ── Page Header ── */}
      <Reveal>
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00D4AA]/10 border border-[#00D4AA]/20 mb-4">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D4AA] opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#00D4AA]" />
                </span>
                <span className="text-xs font-medium text-[#00D4AA]">{t("markets.liveLabel")}</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white text-balance">
                {t("markets.heading")}
              </h1>
              <p className="mt-2 text-[#64748B] text-base leading-relaxed max-w-xl">
                {t("markets.subheading")}
              </p>
            </div>
            <div className="flex items-center gap-6 text-right">
              <div>
                <p className="text-xs text-[#475569] uppercase tracking-widest">{t("markets.totalMarketCap")}</p>
                <p className="text-xl font-bold text-white">{fmtLarge(totalMarketCap)}</p>
              </div>
              <div>
                <p className="text-xs text-[#475569] uppercase tracking-widest">{t("markets.totalVolume")}</p>
                <p className="text-xl font-bold text-white">{fmtLarge(totalVolume)}</p>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* ── Trending Cards ── */}
      <Reveal delay={0.05}>
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-4 h-4 text-orange-400" />
            <h2 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-widest">{t("markets.trendingNow")}</h2>
          </div>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            {trending.map((asset, i) => (
              <motion.div key={asset.id} variants={fadeInUp}>
                <TrendingCard asset={asset} rank={i + 1} />
              </motion.div>
            ))}
          </motion.div>
        </section>
      </Reveal>

      {/* ── Market Heatmap ── */}
      <Reveal delay={0.08}>
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div className="rounded-2xl border border-white/8 bg-white/2 backdrop-blur-sm p-6"
            style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -8px rgba(0,0,0,0.3)" }}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-white">{t("markets.heatmapTitle")}</h2>
                <p className="text-xs text-[#475569] mt-0.5">{t("markets.heatmapSub")}</p>
              </div>
              <div className="flex items-center gap-4 text-xs text-[#475569]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#00D4AA]/40 border border-[#00D4AA]/60" />
                  {t("markets.heatmapGain")}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#F43F5E]/40 border border-[#F43F5E]/60" />
                  {t("markets.heatmapLoss")}
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <Treemap
                data={treemapData}
                dataKey="value"
                nameKey="name"
                content={<TreemapContent />}
              >
                <Tooltip content={<CustomTooltip />} />
              </Treemap>
            </ResponsiveContainer>
          </div>
        </section>
      </Reveal>

      {/* ── Top Gainers Strip ── */}
      <Reveal delay={0.1}>
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-semibold text-[#475569] uppercase tracking-widest whitespace-nowrap">{t("markets.topGainers")}</span>
            {gainers.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00D4AA]/8 border border-[#00D4AA]/20 whitespace-nowrap"
              >
                <span className="text-xs font-bold text-white">{a.symbol}</span>
                <span className="text-xs font-semibold text-[#00D4AA]">{fmtPct(a.change24h)}</span>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* ── Filter + Search Bar ── */}
      <Reveal delay={0.12}>
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pb-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            {/* Category tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/3 border border-white/6">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setCategory(cat.key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                    category === cat.key
                      ? "bg-[#00D4AA] text-[#020617] shadow-[0_0_12px_rgba(0,212,170,0.4)]"
                      : "text-[#64748B] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              ))}
            </div>
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#475569]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("markets.searchPlaceholder")}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/4 border border-white/8 text-sm text-white placeholder-[#475569] focus:outline-none focus:border-[#00D4AA]/40 focus:bg-white/6 transition-all duration-200"
              />
            </div>
          </div>
        </section>
      </Reveal>

      {/* ── Asset Table ── */}
      <Reveal delay={0.14}>
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-white/8 overflow-hidden"
            style={{ boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -8px rgba(0,0,0,0.3)" }}>
            {/* Table header */}
            <div className="grid grid-cols-[2rem_2fr_1fr_1fr_1fr_1fr_1fr_6rem_2rem] gap-2 px-5 py-3 bg-white/2 border-b border-white/6 text-[10px] font-semibold uppercase tracking-widest text-[#475569]">
              <span>#</span>
              <button className="flex items-center gap-1 text-left hover:text-white transition-colors" onClick={() => handleSort("rank")}>
                {t("markets.colName")} <SortIcon col="rank" sortKey={sortKey} sortDir={sortDir} />
              </button>
              <button className="flex items-center gap-1 justify-end hover:text-white transition-colors" onClick={() => handleSort("price")}>
                {t("markets.colPrice")} <SortIcon col="price" sortKey={sortKey} sortDir={sortDir} />
              </button>
              <button className="flex items-center gap-1 justify-end hover:text-white transition-colors" onClick={() => handleSort("change24h")}>
                {t("markets.col24h")} <SortIcon col="change24h" sortKey={sortKey} sortDir={sortDir} />
              </button>
              <button className="flex items-center gap-1 justify-end hover:text-white transition-colors" onClick={() => handleSort("change7d")}>
                {t("markets.col7d")} <SortIcon col="change7d" sortKey={sortKey} sortDir={sortDir} />
              </button>
              <button className="flex items-center gap-1 justify-end hover:text-white transition-colors" onClick={() => handleSort("volume24h")}>
                {t("markets.colVolume")} <SortIcon col="volume24h" sortKey={sortKey} sortDir={sortDir} />
              </button>
              <button className="flex items-center gap-1 justify-end hover:text-white transition-colors" onClick={() => handleSort("marketCap")}>
                {t("markets.colMarketCap")} <SortIcon col="marketCap" sortKey={sortKey} sortDir={sortDir} />
              </button>
              <span className="text-center">{t("markets.col7dChart")}</span>
              <span />
            </div>

            {/* Rows */}
            <AnimatePresence mode="popLayout">
              {filtered.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-16 text-center text-[#475569] text-sm"
                >
                  {t("markets.noResults")}
                </motion.div>
              ) : (
                filtered.map((asset, idx) => {
                  const positive24 = asset.change24h >= 0;
                  const positive7d = asset.change7d >= 0;
                  const flash = flashMap[asset.id];
                  const inWatchlist = watchlist.has(asset.id);
                  const color = ASSET_COLORS[asset.symbol] ?? "#334155";

                  return (
                    <motion.div
                      key={asset.id}
                      layout
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      transition={{ duration: 0.25, delay: idx * 0.02 }}
                      className={`grid grid-cols-[2rem_2fr_1fr_1fr_1fr_1fr_1fr_6rem_2rem] gap-2 px-5 py-3.5 border-b border-white/4 items-center hover:bg-white/3 transition-all duration-200 group ${
                        flash === "up"
                          ? "bg-[#00D4AA]/5"
                          : flash === "down"
                          ? "bg-[#F43F5E]/5"
                          : ""
                      }`}
                    >
                      {/* Rank */}
                      <span className="text-xs text-[#475569] font-mono">{asset.rank}</span>

                      {/* Name */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black text-white flex-shrink-0"
                          style={{ background: `linear-gradient(135deg, ${color}50, ${color}20)`, border: `1px solid ${color}30` }}
                        >
                          {asset.symbol.slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{asset.name}</p>
                          <p className="text-xs text-[#475569]">{asset.symbol}</p>
                        </div>
                        {asset.trending && (
                          <span className="hidden lg:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-[9px] font-semibold text-orange-400">
                            <Flame className="w-2.5 h-2.5" /> Hot
                          </span>
                        )}
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <span
                          className={`text-sm font-semibold tabular-nums transition-colors duration-300 ${
                            flash === "up"
                              ? "text-[#00D4AA]"
                              : flash === "down"
                              ? "text-[#F43F5E]"
                              : "text-white"
                          }`}
                        >
                          {fmtPrice(asset.price)}
                        </span>
                      </div>

                      {/* 24h */}
                      <div className="text-right">
                        <span
                          className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                            positive24
                              ? "text-[#00D4AA] bg-[#00D4AA]/10"
                              : "text-[#F43F5E] bg-[#F43F5E]/10"
                          }`}
                        >
                          {positive24 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {fmtPct(asset.change24h)}
                        </span>
                      </div>

                      {/* 7d */}
                      <div className="text-right">
                        <span
                          className={`text-xs font-medium ${
                            positive7d ? "text-[#00D4AA]" : "text-[#F43F5E]"
                          }`}
                        >
                          {fmtPct(asset.change7d)}
                        </span>
                      </div>

                      {/* Volume */}
                      <div className="text-right">
                        <span className="text-xs text-[#94A3B8] tabular-nums">{fmtLarge(asset.volume24h)}</span>
                      </div>

                      {/* Market Cap */}
                      <div className="text-right">
                        <span className="text-xs text-[#94A3B8] tabular-nums">{fmtLarge(asset.marketCap)}</span>
                      </div>

                      {/* Sparkline */}
                      <div className="flex justify-center">
                        <SparklineSVG data={asset.sparkline} positive={positive24} />
                      </div>

                      {/* Watchlist */}
                      <button
                        onClick={() => toggleWatchlist(asset.id)}
                        className={`flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200 ${
                          inWatchlist
                            ? "text-yellow-400 bg-yellow-400/10"
                            : "text-[#334155] hover:text-yellow-400 hover:bg-yellow-400/10 opacity-0 group-hover:opacity-100"
                        }`}
                        aria-label={inWatchlist ? t("markets.removeWatchlist") : t("markets.addWatchlist")}
                      >
                        <Star className="w-3.5 h-3.5" fill={inWatchlist ? "currentColor" : "none"} />
                      </button>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>

            {/* Footer row */}
            <div className="px-5 py-3 bg-white/1 border-t border-white/4 flex items-center justify-between">
              <p className="text-xs text-[#334155]">
                {t("markets.showingCount", { count: filtered.length, total: ASSETS.length })}
              </p>
              <p className="text-xs text-[#334155]">{t("markets.pricesUpdated")}</p>
            </div>
          </div>
        </section>
      </Reveal>
    </main>
  );
}