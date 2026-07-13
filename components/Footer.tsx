"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Activity, MessageCircle as Twitter, Code2 as Github, Briefcase as Linkedin, ArrowUp } from 'lucide-react';
import { APP_NAME, navLinks } from "@/lib/data";
import { useTranslations } from "next-intl";

const footerSections = [
  {
    titleKey: "footer.platform",
    links: [
      { labelKey: "nav.dashboard", href: "/dashboard", type: "route" as const },
      { labelKey: "nav.markets", href: "/markets", type: "route" as const },
      { labelKey: "nav.trade", href: "/trade", type: "route" as const },
      { labelKey: "nav.portfolio", href: "/portfolio", type: "route" as const },
      { labelKey: "nav.transactions", href: "/transactions", type: "route" as const },
    ],
  },
  {
    titleKey: "footer.resources",
    links: [
      { labelKey: "footer.documentation", href: "#", type: "route" as const },
      { labelKey: "footer.apiReference", href: "#", type: "route" as const },
      { labelKey: "footer.tradingGuide", href: "#", type: "route" as const },
      { labelKey: "footer.marketInsights", href: "#", type: "route" as const },
    ],
  },
  {
    titleKey: "footer.company",
    links: [
      { labelKey: "footer.about", href: "#", type: "route" as const },
      { labelKey: "footer.careers", href: "#", type: "route" as const },
      { labelKey: "footer.security", href: "#", type: "route" as const },
      { labelKey: "footer.contact", href: "#", type: "route" as const },
    ],
  },
];

const socialLinks = [
  { icon: Twitter, href: "#", labelKey: "footer.twitterLabel" },
  { icon: Github, href: "#", labelKey: "footer.githubLabel" },
  { icon: Linkedin, href: "#", labelKey: "footer.linkedinLabel" },
];

export default function Footer() {
  const t = useTranslations();
  const pathname = usePathname();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative border-t border-white/5 bg-[#020617]">
      {/* Subtle gradient top */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00D4AA]/30 to-transparent" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 group w-fit">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00D4AA] to-[#00A882] flex items-center justify-center shadow-[0_0_16px_rgba(0,212,170,0.3)] group-hover:shadow-[0_0_24px_rgba(0,212,170,0.5)] transition-all duration-300">
                <Activity className="w-4 h-4 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">
                {t("brand.name")}
              </span>
            </Link>

            <p className="mt-4 text-sm text-[#94A3B8] leading-relaxed max-w-xs">
              {t("footer.description")}
            </p>

            <div className="flex items-center gap-3 mt-6">
              {socialLinks.map(({ icon: Icon, href, labelKey }) => (
                <motion.a
                  key={labelKey}
                  href={href}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={t(labelKey)}
                  className="w-9 h-9 rounded-lg glass-light flex items-center justify-center text-[#94A3B8] hover:text-[#00D4AA] border border-white/5 hover:border-[#00D4AA]/30 transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </motion.a>
              ))}
            </div>

            {/* Live status indicator */}
            <div className="flex items-center gap-2 mt-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D4AA] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00D4AA]" />
              </span>
              <span className="text-xs text-[#94A3B8]">{t("footer.systemStatus")}</span>
            </div>
          </div>

          {/* Link Columns */}
          {footerSections.map((section) => (
            <div key={section.titleKey}>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-[#94A3B8] mb-4">
                {t(section.titleKey)}
              </h4>
              <ul className="space-y-3">
                {section.links.map((link) => {
                  const anchorHref =
                    link.type === "anchor"
                      ? pathname === "/"
                        ? link.href
                        : "/" + link.href
                      : link.href;

                  return (
                    <li key={link.labelKey}>
                      <Link
                        href={anchorHref}
                        className="text-sm text-[#94A3B8] hover:text-[#00D4AA] transition-colors duration-200"
                      >
                        {t(link.labelKey)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#94A3B8]">
            {t("footer.copyright", { year: 2025, name: APP_NAME })}
          </p>

          <div className="flex items-center gap-6">
            <Link
              href="#"
              className="text-xs text-[#94A3B8] hover:text-white transition-colors"
            >
              {t("footer.privacyPolicy")}
            </Link>
            <Link
              href="#"
              className="text-xs text-[#94A3B8] hover:text-white transition-colors"
            >
              {t("footer.termsOfService")}
            </Link>
            <Link
              href="#"
              className="text-xs text-[#94A3B8] hover:text-white transition-colors"
            >
              {t("footer.riskDisclosure")}
            </Link>
          </div>

          <motion.button
            onClick={scrollToTop}
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            aria-label={t("footer.backToTop")}
            className="w-8 h-8 rounded-lg glass-light flex items-center justify-center text-[#94A3B8] hover:text-[#00D4AA] border border-white/5 hover:border-[#00D4AA]/30 transition-all duration-200"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </footer>
  );
}