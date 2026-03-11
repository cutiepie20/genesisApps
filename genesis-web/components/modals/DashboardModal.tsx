"use client";

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react-native';
import { useMediaQuery } from '../Navigation';
import EmotionTrendChart from '../charts/EmotionTrendChart';

interface DashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  cardType: 'emotion' | 'skill' | null;
}

export default function DashboardModal({ isOpen, onClose, cardType }: DashboardModalProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  // Prevent background scrolling when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // accessibility focus trap would go here
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!cardType) return null;

  const renderContent = () => {
    if (cardType === 'emotion') {
      return (
        <div className="flex flex-col h-full">
          <div className="h-[300px] mb-6">
            <EmotionTrendChart />
          </div>
          
          <div className="bg-muted/30 rounded-xl p-4 mb-6 border border-border">
            <h4 className="font-heading font-semibold text-sm mb-3">AI Insight</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              "Pola emosimu menunjukkan peningkatan fokus setiap hari Selasa dan Kamis pagi. 
              Pertahankan rutinitas tidur 7 jam untuk menjaga tren positif ini."
            </p>
          </div>

          <div className="mt-auto">
            <button 
              className="w-full py-3 bg-primary text-white rounded-btn font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
              onClick={onClose}
            >
              Lihat Jurnal Terkait
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      );
    }

    if (cardType === 'skill') {
      return (
        <div className="flex flex-col h-full items-center justify-center text-center p-6 bg-muted/20 rounded-2xl border border-dashed border-border">
          <span className="text-4xl mb-4">🕸️</span>
          <h3 className="font-heading font-bold text-lg mb-2">Peta Keahlian</h3>
          <p className="text-sm text-muted-foreground">
            Radar chart Next.js (Recharts equivalent to Victory Native) will be rendered here.
          </p>
          <button 
            className="mt-6 px-6 py-2.5 bg-secondary text-white rounded-full font-semibold hover:bg-secondary/90 transition-colors"
            onClick={onClose}
          >
            Update Skill Saya
          </button>
        </div>
      );
    }

    return null;
  };

  const desktopVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', damping: 25, stiffness: 300 } },
    exit: { opacity: 0, scale: 0.95, y: -20, transition: { duration: 0.2 } }
  };

  const mobileVariants = {
    hidden: { y: '100%' },
    visible: { y: 0, transition: { type: 'spring', damping: 25, stiffness: 300 } },
    exit: { y: '100%', transition: { type: 'spring', damping: 25, stiffness: 300 } }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(4px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-[100]"
            aria-hidden="true"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[101] flex items-end md:items-center justify-center pointer-events-none p-0 md:p-4">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-title"
              variants={isDesktop ? desktopVariants : mobileVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              drag={isDesktop ? false : "y"}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, { offset, velocity }) => {
                if (offset.y > 100 || velocity.y > 500) onClose();
              }}
              className={`
                bg-white pointer-events-auto flex flex-col shadow-2xl w-full
                ${isDesktop 
                  ? 'max-w-2xl rounded-2xl max-h-[90vh]' 
                  : 'h-[85vh] rounded-t-3xl pt-2'} // Mobile bottom sheet layout
              `}
            >
              {/* Handle Bar Mobile */}
              {!isDesktop && (
                <div className="w-12 h-1.5 bg-muted rounded-full mx-auto mb-4" />
              )}

              {/* Header */}
              <div className="flex items-center justify-between px-6 pb-4 border-b border-border mb-4 pt-4 md:pt-6">
                <h2 id="modal-title" className="font-heading font-bold text-xl text-foreground">
                  {cardType === 'emotion' ? 'Analisis Emosi' : 'Statistik Keahlian'}
                </h2>
                {isDesktop && (
                  <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground">
                    <X size={20} />
                  </button>
                )}
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-6 pb-8 custom-scrollbar">
                {renderContent()}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
