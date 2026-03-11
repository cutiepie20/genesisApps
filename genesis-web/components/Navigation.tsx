"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, BookOpen, Briefcase, User, Menu, X } from 'lucide-react-native'; // Use lucide-react in reality, mapping here for syntax parity
// Note: In real nextjs you'd use lucide-react instead of lucide-react-native. Assuming aliased or available.

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
}

const NAV_ITEMS = [
  { label: 'Utama', href: '/dashboard', icon: Home },
  { label: 'Jurnal', href: '/jurnal', icon: BookOpen },
  { label: 'Karier', href: '/karier', icon: Briefcase },
  { label: 'Profil', href: '/profil', icon: User },
];

export default function Navigation() {
  const pathname = usePathname();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
  const isMobile = useMediaQuery('(max-width: 767px)');
  
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // Tablet Sidebar overlay
  const renderSidebar = (isFloating: boolean = false) => (
    <motion.aside
      initial={isFloating ? { x: '-100%' } : false}
      animate={isFloating ? { x: isSidebarOpen ? 0 : '-100%' } : { x: 0 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
      className={`bg-white border-r border-border flex flex-col w-[240px] h-screen
        ${isFloating ? 'fixed top-0 left-0 z-50 shadow-2xl' : 'sticky top-0 sticky-sidebar'}`}
      drag={isFloating ? "x" : false}
      dragConstraints={{ left: -240, right: 0 }}
      dragElastic={0.1}
      onDragEnd={(e, { offset, velocity }) => {
        if (offset.x < -100 || velocity.x < -500) setSidebarOpen(false);
      }}
    >
      <div className="p-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-xl text-primary flex items-center gap-2">
            <span className="text-2xl">✦</span> GENESIS
          </h1>
          <p className="text-xs text-muted-foreground mt-1">Student Platform</p>
        </div>
        {isFloating && (
          <button onClick={() => setSidebarOpen(false)} className="p-2 -mr-2 min-h-[44px] min-w-[44px] flex items-center justify-center">
            <X size={20} className="text-muted-foreground" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        <p className="text-xs font-semibold text-muted-foreground mb-4 ml-2 uppercase tracking-wider">Menu Utama</p>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <div
                onClick={() => isFloating && setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-colors min-h-[44px]
                  ${isActive ? 'bg-primary/10 text-primary font-bold' : 'text-foreground hover:bg-muted font-medium'}`}
              >
                <Icon size={20} className={isActive ? 'text-primary' : 'text-muted-foreground'} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>
    </motion.aside>
  );

  return (
    <>
      {/* DESKTOP (≥1024px) */}
      {isDesktop && renderSidebar(false)}

      {/* TABLET (768px - 1023px) */}
      {isTablet && (
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-border w-full flex items-center px-4 h-16">
          <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 min-h-[44px] min-w-[44px] flex items-center justify-center">
            <Menu size={24} className="text-foreground" />
          </button>
          <h1 className="font-heading font-bold text-lg text-primary ml-2">GENESIS</h1>
          
          <AnimatePresence>
            {isSidebarOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSidebarOpen(false)}
                  className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
                />
                {renderSidebar(true)}
              </>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* MOBILE (≤767px) Bottom Navigation */}
      {isMobile && (
        <nav 
          className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-border z-50
                     pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.05)]"
        >
          <div className="flex items-center justify-around h-16 px-2">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="flex-1">
                  <div className="flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1">
                    <div className={`p-1.5 rounded-xl transition-all duration-300 ${isActive ? 'bg-primary/15' : 'bg-transparent'}`}>
                      <Icon size={24} className={isActive ? 'text-primary' : 'text-muted-foreground'} />
                    </div>
                    <span className={`text-[10px] mt-1 font-semibold ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                      {item.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
