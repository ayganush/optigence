'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useLanguageStore } from '@/store/language';

export default function Footer() {
  const { t } = useLanguageStore();

  return (
    <motion.footer
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,        // initial/animate üçün
        type: 'spring',        // whileHover üçün
        stiffness: 120,
        damping: 12
      }}
      className="relative overflow-hidden backdrop-blur-xl bg-white/10 dark:bg-black/10 border border-white/20 dark:border-black/20 rounded-t-2xl perspective"
      whileHover={{ rotateX: -3, rotateY: 5, scale: 1.02 }}

    >
      {/* Breathing ambient glow */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{
          opacity: [0.05, 0.3, 0.05],
          filter: ["blur(20px)", "blur(35px)", "blur(20px)"]
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <div className="absolute top-0 left-1/4 w-40 h-40 bg-blue-400/20 dark:bg-purple-500/20 rounded-full animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-28 h-28 bg-pink-400/20 dark:bg-indigo-500/20 rounded-full animate-pulse" />
      </motion.div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">

          {/* Brand */}
          <div className="flex items-center space-x-2">
            <span className="text-xl font-bold text-primary-light dark:text-primary-dark drop-shadow-lg">
              Optigence
            </span>
            <span className="text-foreground-light/60 dark:text-foreground-dark/60">
              {t('footer.ai_platform')}
            </span>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-6 text-sm">
            {["features", "pricing", "about", "privacy_policy", "terms_of_service"].map((link) => (
              <Link
                key={link}
                href={`/${link === "privacy_policy" ? "privacy-policy" : link === "terms_of_service" ? "terms" : link}`}
                className="text-foreground-light/70 dark:text-foreground-dark/70 
                           hover:text-primary-light dark:hover:text-primary-dark 
                           hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.6)] 
                           transition-all duration-300"
              >
                {t(`footer.${link}`)}
              </Link>
            ))}
          </div>

          {/* Copyright */}
          <div className="text-xs text-foreground-light/50 dark:text-foreground-dark/50">
            © 2025 Optigence. {t('footer.all_rights_reserved')}
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
