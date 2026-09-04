import React from 'react';
import { motion } from 'framer-motion';

export interface TabOption<T extends string = string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

interface SegmentedTabsProps<T extends string = string> {
  tabs: TabOption<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  className?: string;
  variant?: 'pill' | 'underline';
}

export function SegmentedTabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  className = '',
  variant = 'pill',
}: SegmentedTabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div className={`flex border-b border-white/10 overflow-x-auto scrollbar-hide no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${className}`}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`relative flex items-center gap-1.5 sm:gap-2 py-2 sm:py-3 px-3 sm:px-5 text-xs sm:text-sm font-semibold transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
                isActive ? 'text-white font-bold' : 'text-white/50 hover:text-white/80'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge}
              {isActive && (
                <motion.div
                  layoutId="activeUnderlineTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`flex items-center bg-white/5 p-1 rounded-xl border border-white/10 overflow-x-auto scrollbar-hide no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`relative flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-1.5 sm:py-2 px-2.5 sm:px-4 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
              isActive ? 'text-white font-bold' : 'text-white/60 hover:text-white'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="activePillTab"
                className="absolute inset-0 bg-white/20 rounded-lg shadow-xs"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">{tab.icon} {tab.label}</span>
            {tab.badge && <span className="relative z-10">{tab.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}
