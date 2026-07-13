"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { navLinks, APP_NAME } from "@/lib/data";
import { Menu, X, Activity, Bell, User } from 'lucide-react';
import { useTranslations } from "next-intl";

export default function Navbar() {
  const t = useTranslations();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "glass border-b border-white/5 shadow-[0_4px_24px_rgba(0,0,0,0.4)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-[#00D4AA] to-[#00A882] flex items-center justify-center shadow-[0_0_16px_rgba(0,212,170,0.4)] group-hover:shadow-[0_0_24px_rgba(0,212,170,0.6)] transition-all duration-300">
              <Activity className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              {t("brand.name")}
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);

              if (link.type === "anchor") {
                const anchorHref =
                  pathname === "/" ? link.href : "/" + link.href;
                return (
                  <Link
                    key={link.href}
                    href={anchorHref}
                    onClick={(e) => {
                      if (pathname === "/") {
                        e.preventDefault();
                        document
                          .querySelector(link.href)
                          ?.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                      active
                        ? "text-white"
                        : "text-[#94A3B8] hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-lg bg-white/8 border border-white/10"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                      />
                    )}
                    <span className="relative z-10">{t(`nav.${link.label.toLowerCase()}`)}</span>
                    {link.badge && (
                      <span className="relative z-10 ml-1.5 px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#00D4AA]/20 text-[#00D4AA] border border-[#00D4AA]/30">
                        {t("nav.liveBadge")}
                      </span>
                    )}
                  </Link>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                    active
                      ? "text-white"
                      : "text-[#94A3B8] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-lg bg-white/8 border border-white/10"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                  <span className="relative z-10">{t(`nav.${link.label.toLowerCase()}`)}</span>
                  {link.badge && (
                    <span className="relative z-10 ml-1.5 px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#00D4AA]/20 text-[#00D4AA] border border-[#00D4AA]/30">
                      {t("nav.liveBadge")}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative w-9 h-9 rounded-lg glass-light flex items-center justify-center text-[#94A3B8] hover:text-white transition-colors"
              aria-label={t("nav.notifications")}
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#00D4AA]" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass-light border border-white/8 text-sm font-medium text-white hover:border-[#00D4AA]/40 transition-all duration-200"
            >
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#00D4AA] to-[#627EEA] flex items-center justify-center">
                <User className="w-3 h-3 text-white" />
              </div>
              <span>{t("nav.account")}</span>
            </motion.button>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/trade"
                className="px-4 py-2 rounded-lg bg-[#00D4AA] text-[#020617] text-sm font-semibold hover:bg-[#00BFA0] transition-colors shadow-[0_0_16px_rgba(0,212,170,0.3)] hover:shadow-[0_0_24px_rgba(0,212,170,0.5)]"
              >
                {t("nav.startTrading")}
              </Link>
            </motion.div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden w-9 h-9 rounded-lg glass-light flex items-center justify-center text-[#94A3B8] hover:text-white transition-colors"
            aria-label={t("nav.toggleMenu")}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="md:hidden overflow-hidden glass border-t border-white/5"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link, i) => {
                const active = isActive(link.href);
                const anchorHref =
                  link.type === "anchor"
                    ? pathname === "/"
                      ? link.href
                      : "/" + link.href
                    : link.href;

                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      href={anchorHref}
                      onClick={(e) => {
                        if (link.type === "anchor" && pathname === "/") {
                          e.preventDefault();
                          document
                            .querySelector(link.href)
                            ?.scrollIntoView({ behavior: "smooth" });
                          setIsOpen(false);
                        }
                      }}
                      className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                        active
                          ? "bg-white/8 text-white border border-white/10"
                          : "text-[#94A3B8] hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span>{t(`nav.${link.label.toLowerCase()}`)}</span>
                      {link.badge && (
                        <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-[#00D4AA]/20 text-[#00D4AA] border border-[#00D4AA]/30">
                          {t("nav.liveBadge")}
                        </span>
                      )}
                    </Link>
                  </motion.div>
                );
              })}

              <div className="pt-2 border-t border-white/5">
                <Link
                  href="/trade"
                  className="block w-full px-4 py-3 rounded-xl bg-[#00D4AA] text-[#020617] text-sm font-semibold text-center hover:bg-[#00BFA0] transition-colors"
                >
                  {t("nav.startTrading")}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}