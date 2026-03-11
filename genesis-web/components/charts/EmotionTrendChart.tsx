"use client";

import React, { useState, useMemo, useCallback } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

export interface EmotionData {
  date: string;
  score: number;
  mood: string;
  label: string;
}

const DUMMY_DATA: EmotionData[] = [
  { date: 'Senin', score: 60, mood: '😐', label: 'Biasa Saja' },
  { date: 'Selasa', score: 75, mood: '🙂', label: 'Cukup Baik' },
  { date: 'Rabu', score: 50, mood: '😔', label: 'Sedang Lelah' },
  { date: 'Kamis', score: 85, mood: '😊', label: 'Sangat Baik' },
  { date: 'Jumat', score: 90, mood: '🤩', label: 'Luar Biasa' },
  { date: 'Sabtu', score: 70, mood: '🙂', label: 'Cukup Baik' },
  { date: 'Minggu', score: 80, mood: '😊', label: 'Baik' },
];

const FILTERS = ['7 Hari', '30 Hari', '3 Bulan', '1 Tahun'];

export default function EmotionTrendChart({ data = DUMMY_DATA }: { data?: EmotionData[] }) {
  const [activeFilter, setActiveFilter] = useState('7 Hari');
  const [isAnimating, setIsAnimating] = useState(false);

  // Custom Tooltip component
  const CustomTooltip = useCallback(({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const { date, score, mood, label } = payload[0].payload as EmotionData;
      return (
        <motion.div 
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="bg-white p-3 border border-border rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] min-w-[140px]"
        >
          <p className="text-xs text-muted-foreground font-semibold mb-1">{date}</p>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">{mood}</span>
            <span className="text-xl font-heading font-bold text-foreground">{score}</span>
          </div>
          <p className="text-xs font-medium text-foreground">{label}</p>
        </motion.div>
      );
    }
    return null;
  }, []);

  // Filter change handler
  const handleFilterChange = (filter: string) => {
    if (filter === activeFilter) return;
    setIsAnimating(true);
    setActiveFilter(filter);
    // Simulate data fetch delay
    setTimeout(() => {
      setIsAnimating(false);
    }, 400);
  };

  const chartData = useMemo(() => {
    // In real app, filter data based on activeFilter
    return data;
  }, [data, activeFilter]);

  const needsScroll = chartData.length > 14;

  return (
    <div className="w-full h-full flex flex-col bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-border">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">Tren Emosi</h2>
          <p className="text-xs text-muted-foreground mt-1">Skor rata-rata kesejahteraanmu meningkat 15% minggu ini.</p>
        </div>
        
        {/* Chips */}
        <div className="flex bg-muted/50 p-1 rounded-xl w-full md:w-auto overflow-x-auto no-scrollbar">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              onClick={() => handleFilterChange(filter)}
              className={`flex-1 md:flex-none px-4 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-300
                ${activeFilter === filter ? 'bg-white text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Container */}
      <div className="flex-1 min-h-[250px] relative w-full overflow-hidden">
        <AnimatePresence mode="wait">
          {!isAnimating ? (
            <motion.div 
              key="chart"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`w-full h-full ${needsScroll ? 'overflow-x-auto overflow-y-hidden' : ''}`}
            >
              <div style={{ width: needsScroll ? `${Math.max(100, chartData.length * 6)}%` : '100%', height: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#5B86E5" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#5B86E5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E2E8F4" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#A0AABF', fontSize: 10, fontWeight: 500 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#A0AABF', fontSize: 10, fontWeight: 500 }}
                      domain={[0, 100]}
                      ticks={[0, 25, 50, 75, 100]}
                    />
                    <Tooltip 
                      content={<CustomTooltip />} 
                      cursor={{ stroke: '#5B86E5', strokeWidth: 1, strokeDasharray: '4 4', opacity: 0.4 }}
                    />
                    
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#5B86E5" 
                      strokeWidth={3}
                      dot={{ r: 4, strokeWidth: 2, fill: '#FFFFFF', stroke: '#5B86E5' }}
                      activeDot={{ r: 6, strokeWidth: 0, fill: '#5B86E5' }} // In real app, build custom ActiveDot component for pulse
                      animationDuration={1500}
                      animationEasing="ease-out"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="score" 
                      stroke="none" 
                      fillOpacity={1} 
                      fill="url(#colorScore)" 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              {/* Simple CSS pulse loader for skeleton */}
              <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
