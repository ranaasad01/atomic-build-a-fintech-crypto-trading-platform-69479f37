"use client";

import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Shield, Zap, BarChart2, Globe, Lock, TrendingUp, TrendingDown, Star, CheckCircle, Activity, Users, DollarSign, ChevronRight } from 'lucide-react';
import { Reveal } from "@/components/Reveal";
import { staggerContainer, fadeInUp, scaleIn } from "@/lib/motion";
import { useTranslations } from "next-intl";

// ─── Inline mock data ────────────────────────────────────────────────────────

const marketAssets = [
  { symbol: "BTC", name: "Bitcoin", price: 67_420.5, change: 2.84, volume: "42.1B", color: "#F7931A", positive: true },
  { symbol: "ETH", name: "Ethereum", price: 3_512.8, change: 1.62, volume: "18.7B", color: "#627EEA", positive: true },
  { symbol: "SOL", name: "Solana", price: 178.34, change: 5.21, volume: "6.3B", color: "#9945FF", positive: true },
  { symbol: "BNB", name: "BNB", price: 598.12, change: -0.87, volume: "3.9B", color: "#F3BA2F", positive: false },
  { symbol: "XRP", name: "XRP", price: 0.6234, change: -1.43, volume: "2.8B", color: "#00AAE4", positive: false },
  { symbol: "AVAX", name: "Avalanche", price: 38.91, change: 3.17, volume: "1.4B", color: "#E84142", positive: true },
];

const features = [
  {
    icon: Zap,
    title: "Lightning Execution",
    description: "Sub-millisecond order routing with 99.99% uptime. Your trades execute at the speed of the market, never behind it.",
    accent: "#00D4AA",
  },
  {
    icon: Shield,
    title: "Institutional Security",
    description: "Cold storage, multi-sig wallets, and SOC 2 Type II certification. Your assets are protected by the same standards used by top hedge funds.",
    accent: "#627EEA",
  },
  {
    icon: BarChart2,
    title: "Advanced Charting",
    description: "Over 100 technical indicators, multi-timeframe analysis, and customizable layouts built for professional traders.",
    accent: "#F7931A",
  },
  {
    icon: Globe,
    title: "Global Liquidity",
    description: "Aggregated order books from 12 major exchanges give you the best prices on every trade, every time.",
    accent: "#9945FF",
  },
  {
    icon: Lock,
    title: "Regulatory Compliant",
    description: "Licensed in 40+ jurisdictions. Full KYC/AML compliance with transparent audit trails for every transaction.",
    accent: "#E84142",
  },
  {
    icon: TrendingUp,
    title: "Smart Portfolio Tools",
    description: "Automated rebalancing, tax-loss harvesting, and real-time P&L tracking across all your positions.",
    accent: "#F3BA2F",
  },
];

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Quantitative Trader",
    company: "Apex Capital",
    avatar: "https://images.squarespace-cdn.com/content/v1/59481b8037c581526cc93928/1571952132332-TNS48FSXQ8VN4JKFOTQ6/Screen+Shot+2019-10-24+at+4.21.45+PM.png",
    rating: 5,
    quote: "NexTrade's execution speed is unmatched. I've cut my slippage by 40% since switching. The API is clean and the latency is consistently under 2ms.",
  },
  {
    name: "Marcus Webb",
    role: "Portfolio Manager",
    company: "Webb Digital Assets",
    avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/JMarcus_Webb.JPG/960px-JMarcus_Webb.JPG",
    rating: 5,
    quote: "The portfolio analytics alone are worth it. I can see my entire book at a glance, with real-time attribution and risk metrics that used to take hours to compile.",
  },
  {
    name: "Priya Nair",
    role: "DeFi Strategist",
    company: "Nair Ventures",
    avatar: "https://media.licdn.com/dms/image/v2/D5622AQE3NpM1FP01Yg/feedshare-shrink_800/B56Zf4pvKcGUAg-/0/1752223383746?e=2147483647&v=beta&t=C11dC6M36dpAKpcbBRMtusPrnkgE-cNJfHc93ZNpFoQ",
    rating: 5,
    quote: "Finally a platform that treats retail traders like professionals. The charting tools rival Bloomberg and the fees are a fraction of what I was paying before.",
  },
];

const stats = [
  { label: "Daily Trading Volume", value: "$4.2B", sub: "across all pairs" },
  { label: "Active Traders", value: "320K+", sub: "in 140 countries" },
  { label: "Uptime SLA", value: "99.99%", sub: "guaranteed" },
  { label: "Supported Assets", value: "500+", sub: "and growing" },
];

const pricingPlans = [
  {
    name: "Starter",
    price: "0",
    period: "forever",
    description: "For traders just getting started with crypto.",
    features: [
      "Up to $10,000 monthly volume",
      "10 trading pairs",
      "Basic charting tools",
      "Email support",
      "Mobile app access",
    ],
    cta: "Start Free",
    href: "/trade",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "49",
    period: "per month",
    description: "For active traders who need professional tools.",
    features: [
      "Unlimited trading volume",
      "All 500+ trading pairs",
      "Advanced charting (100+ indicators)",
      "API access (1,000 req/min)",
      "Priority support 24/7",
      "Portfolio analytics",
      "Tax reporting tools",
    ],
    cta: "Start Pro Trial",
    href: "/trade",
    highlighted: true,
  },
  {
    name: "Institutional",
    price: "299",
    period: "per month",
    description: "For funds and professional trading desks.",
    features: [
      "Everything in Pro",
      "Dedicated account manager",
      "Co-location options",
      "Custom API rate limits",
      "White-glove onboarding",
      "Compliance reporting",
    ],
    cta: "Contact Sales",
    href: "/trade",
    highlighted: false,
  },
];

// ─── Sparkline mini chart ─────────────────────────────────────────────────────

function Sparkline({ positive }: { positive: boolean }) {
  const points = positive
    ? [30, 28, 32, 27, 35, 33, 38, 36, 42, 40, 45]
    : [45, 42, 40, 43, 38, 36, 34, 37, 32, 30, 28];
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const w = 80;
  const h = 32;
  const pts = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((p - min) / range) * h;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
      <polyline
        points={pts}
        stroke={positive ? "#00D4AA" : "#EF4444"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// ─── Ticker tape ─────────────────────────────────────────────────────────────

const tickerVariants: Variants = {
  animate: {
    x: ["0%", "-50%"],
    transition: {
      x: { repeat: Infinity, repeatType: "loop", duration: 28, ease: "linear" },
    },
  },
};

function TickerTape() {
  const items = [...marketAssets, ...marketAssets];
  return (
    <div className="overflow-hidden border-y border-white/5 bg-[#020617]/80 backdrop-blur-sm py-3">
      <motion.div
        className="flex gap-10 whitespace-nowrap"
        variants={tickerVariants}
        animate="visible"
      >
        {items.map((asset, i) => (
          <div key={`${asset.symbol}-${i}`} className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs font-semibold text-white/70">{asset.symbol}</span>
            <span className="text-xs font-bold text-white">
              ${asset.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className={`text-xs font-medium ${asset.positive ? "text-[#00D4AA]" : "text-red-400"}`}>
              {asset.positive ? "+" : ""}{asset.change.toFixed(2)}%
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function HomePage() {
  const t = useTranslations();

  return (
    <main className="min-h-screen bg-[#020617] text-white overflow-x-hidden">
      {/* ── Hero ── */}
      <section className="relative min-h-[92vh] flex flex-col justify-center pt-20 pb-0 overflow-hidden">
        {/* Background glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full bg-[#00D4AA]/6 blur-[120px]" />
          <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full bg-[#627EEA]/8 blur-[100px]" />
          <div className="absolute top-1/3 right-1/4 w-[300px] h-[300px] rounded-full bg-[#9945FF]/6 blur-[100px]" />
          {/* Grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
        </div>

        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: copy */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-6"
            >
              <motion.div variants={fadeInUp}>
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#00D4AA]/10 border border-[#00D4AA]/20 text-[#00D4AA] text-xs font-semibold tracking-wide">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D4AA] opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#00D4AA]" />
                  </span>
                  {t("hero.badge")}
                </span>
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] text-balance"
              >
                {t("hero.headline1")}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00D4AA] to-[#00A882]">
                  {t("hero.headlineAccent")}
                </span>
                <br />
                {t("hero.headline2")}
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="text-lg text-[#94A3B8] leading-relaxed max-w-lg text-pretty"
              >
                {t("hero.subtext")}
              </motion.p>

              <motion.div variants={fadeInUp} className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/trade"
                  className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#00D4AA] text-[#020617] font-bold text-sm hover:bg-[#00BFAA] transition-all duration-300 shadow-[0_0_24px_rgba(0,212,170,0.35)] hover:shadow-[0_0_36px_rgba(0,212,170,0.5)]"
                >
                  {t("hero.ctaPrimary")}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
                <Link
                  href="/markets"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/10 text-white/80 font-semibold text-sm hover:bg-white/5 hover:border-white/20 transition-all duration-300"
                >
                  {t("hero.ctaSecondary")}
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </motion.div>

              <motion.div variants={fadeInUp} className="flex items-center gap-6 pt-2">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="w-8 h-8 rounded-full border-2 border-[#020617] bg-gradient-to-br from-[#00D4AA]/40 to-[#627EEA]/40 flex items-center justify-center text-[10px] font-bold text-white"
                    >
                      {["SC", "MW", "PN", "JK"][n - 1]}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-[#94A3B8]">
                  <span className="text-white font-semibold">320,000+</span> {t("hero.socialProof")}
                </p>
              </motion.div>
            </motion.div>

            {/* Right: live market card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
              className="hidden lg:block"
            >
              <div className="relative">
                {/* Glow behind card */}
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-[#00D4AA]/10 to-[#627EEA]/10 blur-2xl" />
                <div className="relative rounded-2xl border border-white/8 bg-[#0D1829]/80 backdrop-blur-xl shadow-[0_8px_48px_rgba(0,0,0,0.6)] overflow-hidden">
                  {/* Card header */}
                  <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[#00D4AA]" />
                      <span className="text-sm font-semibold text-white">{t("hero.liveMarkets")}</span>
                    </div>
                    <span className="flex items-center gap-1.5 text-xs text-[#00D4AA]">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D4AA] opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#00D4AA]" />
                      </span>
                      {t("hero.liveLabel")}
                    </span>
                  </div>
                  {/* Asset rows */}
                  <div className="divide-y divide-white/4">
                    {marketAssets.map((asset) => (
                      <motion.div
                        key={asset.symbol}
                        whileHover={{ backgroundColor: "rgba(255,255,255,0.03)" }}
                        className="flex items-center justify-between px-5 py-3.5 transition-colors duration-150"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black text-white"
                            style={{ backgroundColor: `${asset.color}22`, border: `1px solid ${asset.color}44` }}
                          >
                            <span style={{ color: asset.color }}>{asset.symbol.slice(0, 2)}</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">{asset.symbol}</p>
                            <p className="text-xs text-[#64748B]">{asset.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Sparkline positive={asset.positive} />
                          <div className="text-right min-w-[80px]">
                            <p className="text-sm font-bold text-white">
                              ${asset.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                            <p className={`text-xs font-semibold ${asset.positive ? "text-[#00D4AA]" : "text-red-400"}`}>
                              {asset.positive ? "+" : ""}{asset.change.toFixed(2)}%
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  {/* Card footer */}
                  <div className="px-5 py-3 border-t border-white/5 bg-white/2">
                    <Link
                      href="/markets"
                      className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#00D4AA] hover:text-[#00BFAA] transition-colors duration-200"
                    >
                      {t("hero.viewAllMarkets")} <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#020617] to-transparent pointer-events-none" />
      </section>

      {/* ── Ticker tape ── */}
      <TickerTape />

      {/* ── Stats ── */}
      <section id="about" className="py-20 relative">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/5 rounded-2xl overflow-hidden border border-white/5">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="bg-[#0D1829]/60 backdrop-blur-sm px-8 py-10 flex flex-col gap-1 hover:bg-[#0D1829]/90 transition-colors duration-300"
                >
                  <span className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                    {stat.value}
                  </span>
                  <span className="text-sm font-semibold text-[#00D4AA]">{stat.label}</span>
                  <span className="text-xs text-[#64748B]">{stat.sub}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] rounded-full bg-[#627EEA]/4 blur-[140px]" />
        </div>
        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-[#627EEA]/10 border border-[#627EEA]/20 text-[#627EEA] text-xs font-semibold tracking-wide mb-4">
              {t("features.eyebrow")}
            </span>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
              {t("features.title")}
            </h2>
            <p className="mt-4 text-lg text-[#94A3B8] max-w-2xl mx-auto text-pretty">
              {t("features.subtitle")}
            </p>
          </Reveal>

          {/* Bento grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              const isLarge = i === 0 || i === 5;
              return (
                <Reveal key={feature.title} delay={i * 0.07} className={isLarge ? "lg:col-span-1" : ""}>
                  <motion.div
                    whileHover={{ y: -4, scale: 1.01 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="h-full rounded-2xl border border-white/6 bg-[#0D1829]/60 backdrop-blur-sm p-6 flex flex-col gap-4 hover:border-white/12 shadow-[0_2px_8px_rgba(0,0,0,0.3)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)] transition-all duration-300"
                  >
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${feature.accent}15`, border: `1px solid ${feature.accent}30` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: feature.accent }} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white mb-2">{feature.title}</h3>
                      <p className="text-sm text-[#94A3B8] leading-relaxed">{feature.description}</p>
                    </div>
                    <div className="mt-auto pt-2">
                      <Link
                        href="/trade"
                        className="inline-flex items-center gap-1 text-xs font-semibold transition-colors duration-200"
                        style={{ color: feature.accent }}
                      >
                        {t("features.learnMore")} <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Market preview ── */}
      <section className="py-24 bg-[#080F1E] relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00D4AA]/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00D4AA]/20 to-transparent" />
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: table */}
            <Reveal direction="left">
              <div className="rounded-2xl border border-white/6 bg-[#0D1829]/80 backdrop-blur-xl overflow-hidden shadow-[0_8px_48px_rgba(0,0,0,0.5)]">
                <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
                  <h3 className="text-sm font-bold text-white">{t("markets.topMovers")}</h3>
                  <Link href="/markets" className="text-xs text-[#00D4AA] font-semibold hover:text-[#00BFAA] transition-colors">
                    {t("markets.viewAll")}
                  </Link>
                </div>
                <div className="divide-y divide-white/4">
                  {marketAssets.map((asset, i) => (
                    <motion.div
                      key={asset.symbol}
                      initial={{ opacity: 0, x: -16 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.06, duration: 0.35, ease: "easeOut" }}
                      whileHover={{ backgroundColor: "rgba(255,255,255,0.025)" }}
                      className="flex items-center justify-between px-5 py-4 cursor-pointer transition-colors duration-150"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-[#64748B] w-4">{i + 1}</span>
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-black"
                          style={{ backgroundColor: `${asset.color}18`, border: `1px solid ${asset.color}35` }}
                        >
                          <span style={{ color: asset.color }}>{asset.symbol.slice(0, 2)}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{asset.symbol}</p>
                          <p className="text-xs text-[#64748B]">{asset.name}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="hidden sm:block text-right">
                          <p className="text-xs text-[#64748B]">{t("markets.volume")}</p>
                          <p className="text-xs font-semibold text-white">${asset.volume}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-white">
                            ${asset.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                          <div className={`flex items-center justify-end gap-0.5 text-xs font-semibold ${asset.positive ? "text-[#00D4AA]" : "text-red-400"}`}>
                            {asset.positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {asset.positive ? "+" : ""}{asset.change.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Right: copy */}
            <Reveal direction="right">
              <div className="flex flex-col gap-6">
                <span className="inline-block w-fit px-3 py-1 rounded-full bg-[#00D4AA]/10 border border-[#00D4AA]/20 text-[#00D4AA] text-xs font-semibold tracking-wide">
                  {t("markets.eyebrow")}
                </span>
                <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
                  {t("markets.title")}
                </h2>
                <p className="text-lg text-[#94A3B8] leading-relaxed text-pretty">
                  {t("markets.description")}
                </p>
                <ul className="flex flex-col gap-3">
                  {[
                    t("markets.bullet1"),
                    t("markets.bullet2"),
                    t("markets.bullet3"),
                    t("markets.bullet4"),
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-[#94A3B8]">
                      <CheckCircle className="w-4 h-4 text-[#00D4AA] mt-0.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="flex gap-4 pt-2">
                  <Link
                    href="/markets"
                    className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#00D4AA] text-[#020617] font-bold text-sm hover:bg-[#00BFAA] transition-all duration-300 shadow-[0_0_20px_rgba(0,212,170,0.3)]"
                  >
                    {t("markets.cta")}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="testimonials" className="py-24 relative">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-0 right-0 w-[600px] h-[500px] rounded-full bg-[#9945FF]/5 blur-[120px]" />
        </div>
        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-[#9945FF]/10 border border-[#9945FF]/20 text-[#9945FF] text-xs font-semibold tracking-wide mb-4">
              {t("testimonials.eyebrow")}
            </span>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
              {t("testimonials.title")}
            </h2>
            <p className="mt-4 text-lg text-[#94A3B8] max-w-xl mx-auto text-pretty">
              {t("testimonials.subtitle")}
            </p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t2, i) => (
              <Reveal key={t2.name} delay={i * 0.1}>
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="h-full rounded-2xl border border-white/6 bg-[#0D1829]/70 backdrop-blur-sm p-6 flex flex-col gap-5 shadow-[0_2px_12px_rgba(0,0,0,0.3)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.4)] hover:border-white/12 transition-all duration-300"
                >
                  <div className="flex gap-1">
                    {Array.from({ length: t2.rating }).map((_, si) => (
                      <Star key={si} className="w-4 h-4 fill-[#F3BA2F] text-[#F3BA2F]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#CBD5E1] leading-relaxed flex-1">
                    &ldquo;{t2.quote}&rdquo;
                  </p>
                  <div className="flex items-center gap-3 pt-2 border-t border-white/5">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00D4AA]/30 to-[#627EEA]/30 border border-white/10 flex items-center justify-center text-xs font-bold text-white">
                      {t2.name.split(" ").map((n) => n[0] ?? "").join("")}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{t2.name}</p>
                      <p className="text-xs text-[#64748B]">
                        {t2.role} · {t2.company}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-24 bg-[#080F1E] relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#627EEA]/20 to-transparent" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full bg-[#00D4AA]/4 blur-[130px]" />
        </div>
        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="text-center mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-[#00D4AA]/10 border border-[#00D4AA]/20 text-[#00D4AA] text-xs font-semibold tracking-wide mb-4">
              {t("pricing.eyebrow")}
            </span>
            <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
              {t("pricing.title")}
            </h2>
            <p className="mt-4 text-lg text-[#94A3B8] max-w-xl mx-auto text-pretty">
              {t("pricing.subtitle")}
            </p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6 items-stretch">
            {pricingPlans.map((plan, i) => (
              <Reveal key={plan.name} delay={i * 0.1}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className={`h-full rounded-2xl flex flex-col p-7 transition-all duration-300 ${
                    plan.highlighted
                      ? "border border-[#00D4AA]/40 bg-gradient-to-b from-[#00D4AA]/8 to-[#0D1829]/80 shadow-[0_0_40px_rgba(0,212,170,0.15)]"
                      : "border border-white/6 bg-[#0D1829]/60 hover:border-white/12"
                  }`}
                >
                  {plan.highlighted && (
                    <div className="mb-4">
                      <span className="px-2.5 py-1 rounded-full bg-[#00D4AA] text-[#020617] text-[10px] font-black tracking-wide uppercase">
                        {t("pricing.mostPopular")}
                      </span>
                    </div>
                  )}
                  <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                  <p className="text-sm text-[#64748B] mt-1 mb-5">{plan.description}</p>
                  <div className="flex items-end gap-1 mb-6">
                    <span className="text-4xl font-extrabold text-white tracking-tight">
                      ${plan.price}
                    </span>
                    <span className="text-sm text-[#64748B] mb-1.5">/{plan.period}</span>
                  </div>
                  <ul className="flex flex-col gap-3 mb-8 flex-1">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-[#94A3B8]">
                        <CheckCircle className="w-4 h-4 text-[#00D4AA] mt-0.5 shrink-0" />
                        {feat}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={plan.href}
                    className={`w-full text-center py-3 rounded-xl font-bold text-sm transition-all duration-300 ${
                      plan.highlighted
                        ? "bg-[#00D4AA] text-[#020617] hover:bg-[#00BFAA] shadow-[0_0_20px_rgba(0,212,170,0.3)] hover:shadow-[0_0_32px_rgba(0,212,170,0.45)]"
                        : "border border-white/10 text-white hover:bg-white/5 hover:border-white/20"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section id="contact" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[400px] rounded-full bg-[#00D4AA]/6 blur-[100px]" />
        </div>
        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative rounded-3xl border border-[#00D4AA]/20 bg-gradient-to-br from-[#0D1829] to-[#080F1E] overflow-hidden p-12 lg:p-20 text-center shadow-[0_0_80px_rgba(0,212,170,0.08)]">
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-[#00D4AA]/15 to-transparent rounded-br-full" />
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tl from-[#627EEA]/15 to-transparent rounded-tl-full" />

              <div className="relative">
                <div className="flex justify-center mb-6">
                  <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10">
                    <Users className="w-4 h-4 text-[#00D4AA]" />
                    <span className="text-sm text-[#94A3B8]">
                      <span className="text-white font-semibold">320,000+</span> {t("cta.tradersJoined")}
                    </span>
                  </div>
                </div>
                <h2 className="text-4xl lg:text-6xl font-extrabold tracking-tight text-balance mb-6">
                  {t("cta.title1")}{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00D4AA] to-[#00A882]">
                    {t("cta.titleAccent")}
                  </span>{" "}
                  {t("cta.title2")}
                </h2>
                <p className="text-lg text-[#94A3B8] max-w-xl mx-auto mb-10 text-pretty">
                  {t("cta.description")}
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Link
                    href="/trade"
                    className="group inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#00D4AA] text-[#020617] font-bold text-base hover:bg-[#00BFAA] transition-all duration-300 shadow-[0_0_32px_rgba(0,212,170,0.4)] hover:shadow-[0_0_48px_rgba(0,212,170,0.55)]"
                  >
                    {t("cta.primaryBtn")}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                  </Link>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-xl border border-white/10 text-white font-semibold text-base hover:bg-white/5 hover:border-white/20 transition-all duration-300"
                  >
                    <DollarSign className="w-5 h-5 text-[#00D4AA]" />
                    {t("cta.secondaryBtn")}
                  </Link>
                </div>
                <p className="mt-6 text-xs text-[#64748B]">{t("cta.disclaimer")}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}