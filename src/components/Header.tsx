'use client';

import React, { useState, useEffect, Fragment } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Bars3Icon,
  SunIcon,
  MoonIcon,
  ChevronDownIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  BellIcon,
  Cog8ToothIcon as CogIcon
} from '@heroicons/react/24/outline';
import { Menu, Transition } from '@headlessui/react';
import { useAppStore } from '@/store/app';
import { useLanguageStore } from '@/store/language';
import { useAuth } from '@/contexts/AuthContext';
import AuthModal from '@/components/AuthModal';
import OptigenceLogo from '@/components/OptigenceLogo';
import type { SupportedLanguage } from '@/types';

// Language list (keep as you had)
const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'az', name: 'Azərbaycan', flag: '🇦🇿' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
] as const;

export default function Header() {
  const { theme, toggleTheme, sidebarOpen, toggleSidebar } = useAppStore();
  const { currentLanguage, setLanguage, t } = useLanguageStore();
  const { user, signOut, loading } = useAuth();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [scrollTimeout, setScrollTimeout] = useState<NodeJS.Timeout | null>(null);

  // Unified neon/glass button class (used everywhere)
  const buttonColorClass =
    'bg-gradient-to-br from-primary-500/95 to-primary-400/90 hover:from-primary-400/100 hover:to-primary-300/95 text-white shadow-neon';

  // Small util classes for consistent padding + glass
  const btnBase = `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-transform transform-gpu`;

  const currentLang = languages.find((l) => l.code === currentLanguage);

  // Scroll tracking to hide header on scroll down
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          const scrollDiff = Math.abs(currentScrollY - lastScrollY);

          if (scrollDiff > 5) {
            if (currentScrollY <= 50 || currentScrollY < lastScrollY - 10) {
              setIsHeaderVisible(true);
            } else if (currentScrollY > lastScrollY + 10) {
              setIsHeaderVisible(false);
            }
            setLastScrollY(currentScrollY);
          }

          if (scrollTimeout) clearTimeout(scrollTimeout);

          const newTimeout = setTimeout(() => {
            if (currentScrollY > 50) setIsHeaderVisible(true);
          }, 450);

          setScrollTimeout(newTimeout);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeout) clearTimeout(scrollTimeout);
    };
  }, [lastScrollY, scrollTimeout]);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  return (
    <>
      <header
        className={`fixed top-4 left-4 right-4 z-50 pointer-events-auto transition-all duration-500 ${
          isHeaderVisible ? 'translate-y-0 opacity-100' : '-translate-y-12 opacity-0'
        }`}
      >
        {/* Glass container */}
        <div
          className="w-full optimail-glass rounded-2xl p-3 flex items-center justify-between
            border border-[rgba(255,255,255,0.06)] shadow-lg"
          style={{
            boxShadow:
              '0 6px 30px rgba(11,16,24,0.6), inset 0 1px 0 rgba(255,255,255,0.02)',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
          }}
        >
          {/* Left group: menu + brand */}
          <div className="flex items-center gap-4">
            {/* Sidebar toggle */}
            <motion.button
              onClick={toggleSidebar}
              whileTap={{ scale: 0.96 }}
              className={`${btnBase} ${buttonColorClass} p-2`}
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              <motion.div animate={{ rotate: sidebarOpen ? 90 : 0 }} transition={{ duration: 0.25 }}>
                <Bars3Icon className="w-5 h-5" />
              </motion.div>
            </motion.button>

            {/* Brand */}
            <Link href="/" className="flex items-center gap-3 select-none">
              <OptigenceLogo size="md" animate={true} variant="default" />
              <span
                className="text-lg sm:text-xl font-semibold tracking-wide"
                // subtle gradient text effect
                style={{
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0.95), rgba(235,245,255,0.85))',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Optigence
              </span>
            </Link>
          </div>

          {/* Right group: controls */}
          <div className="flex items-center gap-2">
          

            {/* Theme toggle - 3D flip */}
            <motion.button
              onClick={toggleTheme}
              className={`${btnBase} p-2 ${buttonColorClass}`}
              title={t('theme.toggle')}
              aria-label={t('theme.toggle')}
              whileTap={{ scale: 0.96 }}
            >
              <motion.div
                initial={false}
                animate={{ rotateY: theme === 'dark' ? 180 : 0 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* front/back faces */}
                <div style={{ backfaceVisibility: 'hidden' }}>
                  {theme === 'light' ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
                </div>
              </motion.div>
            </motion.button>

            {/* Sign in / user */}
            {user ? (
              <Menu as="div" className="relative">
                <Menu.Button
                  className={`${btnBase} ${buttonColorClass} flex items-center gap-2 p-2`}
                  title="Account"
                  aria-label="Account menu"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-transparent hover:ring-white/20 transition-all">
                    {user.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.avatar_url} alt="avatar" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-5 h-5" />
                    )}
                  </div>
                  <span className="hidden sm:inline text-sm">{user.username || user.email}</span>
                  <ChevronDownIcon className="w-4 h-4 text-white/90" />
                </Menu.Button>

                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-150"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-100"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items
                    className="absolute right-0 mt-2 w-56 bg-[rgba(8,12,20,0.75)] backdrop-blur-lg rounded-xl shadow-2xl border border-[rgba(255,255,255,0.04)] z-50 overflow-hidden"
                    static
                  >
                    <div className="px-4 py-3 border-b border-[rgba(255,255,255,0.03)]">
                      <p className="text-sm font-medium text-white">{user.full_name || user.username}</p>
                      <p className="text-xs text-white/70">{user.email}</p>
                    </div>

                    <div className="py-1">
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={handleSignOut}
                            className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 ${
                              active ? 'bg-white/5' : ''
                            } text-white`}
                          >
                            <ArrowRightOnRectangleIcon className="w-4 h-4" />
                            <span>{t('auth.sign_out')}</span>
                          </button>
                        )}
                      </Menu.Item>
                    </div>
                  </Menu.Items>
                </Transition>
              </Menu>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                disabled={loading}
                className={`${btnBase} ${buttonColorClass} px-3 py-2 rounded-md`}
                title="Sign in"
              >
                {loading ? t('common.loading') : t('auth.sign_in')}
              </button>
            )}

            {/* Language selector */}
            <Menu as="div" className="relative">
              <Menu.Button
                className={`${btnBase} ${buttonColorClass} p-2 flex items-center gap-2`}
                title="Language"
                aria-label="Language selector"
              >
                <span className="hidden sm:inline text-sm">{currentLang?.code.toUpperCase()}</span>
                <span className="sm:hidden text-sm">{currentLang?.flag}</span>
                <ChevronDownIcon className="w-4 h-4 text-white/90" />
              </Menu.Button>

              <Transition
                as={Fragment}
                enter="transition ease-out duration-150"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-100"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <Menu.Items className="absolute right-0 mt-2 w-48 bg-[rgba(8,12,20,0.9)] backdrop-blur-md rounded-xl shadow-2xl border border-[rgba(255,255,255,0.04)] z-50 max-h-64 overflow-auto">
                  {languages.map((lang) => (
                    <Menu.Item key={lang.code}>
                      {({ active }) => (
                        <button
                          onClick={() => setLanguage(lang.code as SupportedLanguage)}
                          className={`w-full text-left px-4 py-2 flex items-center gap-3 text-sm ${
                            active ? 'bg-white/6' : ''
                          } ${currentLanguage === lang.code ? 'opacity-100' : 'opacity-90'} text-white`}
                        >
                          <span className="text-lg">{lang.flag}</span>
                          <span>{lang.name}</span>
                        </button>
                      )}
                    </Menu.Item>
                  ))}
                </Menu.Items>
              </Transition>
            </Menu>
          </div>
        </div>
      </header>

      {/* Auth modal */}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      {/* Extra small spacer to avoid overlap with content on fixed header */}
      <div className="h-20" />
    </>
  );
}
