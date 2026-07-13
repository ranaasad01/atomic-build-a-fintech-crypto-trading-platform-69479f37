export const APP_NAME = "NexTrade";
export const APP_TAGLINE = "Trade Smarter. Grow Faster.";
export const APP_DESCRIPTION =
  "Professional-grade crypto trading with real-time market data, advanced charting, and seamless portfolio management.";

export interface NavLink {
  label: string;
  href: string;
  type: "route" | "anchor";
  badge?: string;
}

export const navLinks: NavLink[] = [
  { label: "Dashboard", href: "/dashboard", type: "route" },
  { label: "Markets", href: "/markets", type: "route" },
  { label: "Trade", href: "/trade", type: "route", badge: "Live" },
  { label: "Portfolio", href: "/portfolio", type: "route" },
  { label: "Transactions", href: "/transactions", type: "route" },
];

export interface CryptoAsset {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  circulatingSupply: number;
  image: string;
  sparkline?: number[];
}

export interface Trade {
  id: string;
  pair: string;
  side: "buy" | "sell";
  price: number;
  amount: number;
  total: number;
  fee: number;
  status: "completed" | "pending" | "cancelled";
  timestamp: string;
}

export interface PortfolioHolding {
  assetId: string;
  symbol: string;
  name: string;
  amount: number;
  avgBuyPrice: number;
  currentPrice: number;
  image: string;
  color: string;
}

export const SUPPORTED_PAIRS = [
  "BTC/USDT",
  "ETH/USDT",
  "SOL/USDT",
  "BNB/USDT",
  "XRP/USDT",
  "ADA/USDT",
  "AVAX/USDT",
  "DOT/USDT",
  "MATIC/USDT",
  "LINK/USDT",
];

export const ASSET_COLORS: Record<string, string> = {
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
};

export const MOCK_USER = {
  name: "Alex Morgan",
  email: "alex@nextrade.io",
  avatar: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Alex_Morgan_May19.jpg/960px-Alex_Morgan_May19.jpg",
  accountTier: "Pro",
  joinedDate: "2023-01-15",
  totalBalance: 84_320.47,
  availableBalance: 12_450.80,
  totalPnL: 14_820.33,
  totalPnLPercent: 21.32,
};