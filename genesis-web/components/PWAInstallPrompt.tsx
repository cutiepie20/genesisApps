"use client";

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // 1. Capture the install prompt event
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      checkUsageMetrics();
    };

    window.addEventListener('beforeinstallprompt', handler);

    // 2. Track usage (open 2x in 7 days)
    const checkUsageMetrics = () => {
      const now = Date.now();
      const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
      
      const usageHistory = JSON.parse(localStorage.getItem('genesis_usage_history') || '[]');
      const recentUsage = usageHistory.filter((time: number) => now - time < SEVEN_DAYS);
      
      // Add current open if it's a new session (e.g. at least 1 hr since last)
      if (recentUsage.length === 0 || now - recentUsage[recentUsage.length - 1] > 3600000) {
        recentUsage.push(now);
        localStorage.setItem('genesis_usage_history', JSON.stringify(recentUsage));
      }

      const hasDeclined = localStorage.getItem('genesis_pwa_declined');
      const isInstalled = localStorage.getItem('genesis_pwa_installed');

      if (!hasDeclined && !isInstalled && recentUsage.length >= 2) {
        // Delay showing to not interrupt immediate user flow
        setTimeout(() => setShowPrompt(true), 3000);
      }
    };

    // If app installed event triggered
    window.addEventListener('appinstalled', () => {
      localStorage.setItem('genesis_pwa_installed', 'true');
      setShowPrompt(false);
      // Track analytics here
      console.log('PWA Installed successfully');
    });

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      localStorage.setItem('genesis_pwa_installed', 'true');
      console.log('User accepted the install prompt');
    }
    
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDecline = () => {
    localStorage.setItem('genesis_pwa_declined', 'true');
    setShowPrompt(false);
  };

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ y: 150, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 150, opacity: 0 }}
          transition={{ type: 'spring', damping: 20, stiffness: 200 }}
          className="fixed bottom-[80px] md:bottom-8 left-4 right-4 md:left-auto md:right-8 md:w-96 
                     bg-white rounded-2xl p-5 shadow-[0_10px_40px_rgba(0,0,0,0.12)] border border-border z-50"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0">
              <span className="text-white text-2xl font-serif">✦</span>
            </div>
            <div className="flex-1">
              <h3 className="font-heading font-bold text-foreground text-lg">Pasang GENESIS di HP-mu</h3>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                Akses lebih cepat, notifikasi langsung, dan bisa digunakan secara offline.
              </p>
            </div>
          </div>
          
          <div className="flex gap-3 mt-5">
            <button 
              onClick={handleDecline}
              className="flex-1 py-2.5 rounded-btn bg-muted text-muted-foreground font-semibold text-sm transition-colors hover:bg-muted/80 min-h-[44px]"
            >
              Nanti saja
            </button>
            <button 
              onClick={handleInstallClick}
              className="flex-[2] py-2.5 rounded-btn bg-primary text-white font-semibold text-sm transition-colors hover:bg-primary/90 shadow-md min-h-[44px]"
            >
              Pasang Sekarang
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
