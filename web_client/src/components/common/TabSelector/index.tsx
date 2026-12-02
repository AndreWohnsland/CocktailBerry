import type React from 'react';

interface TabSelectorProps {
  tabs: string[];
  selectedTab: string;
  onSelectTab: (tab: string) => void;
  className?: string;
}

const TabSelector: React.FC<TabSelectorProps> = ({ tabs, selectedTab, onSelectTab, className }) => {
  return (
    <div
      // the edges fade out, so a tab that is cut off reads as more to scroll to
      className={`flex justify-center-safe gap-1.5 w-full px-4 py-2 overflow-x-auto [scrollbar-width:none] mask-x-from-[calc(100%-1rem)] ${className ?? ''}`}
    >
      {tabs.map((tab) => {
        const selected = selectedTab === tab;
        return (
          <button
            type='button'
            key={tab}
            aria-pressed={selected}
            onClick={() => onSelectTab(tab)}
            className={`shrink-0 h-control px-4 rounded-full border-2 font-bold whitespace-nowrap pressable ${
              selected ? 'border-secondary bg-secondary text-on-secondary' : 'border-border text-content-strong'
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
};

export default TabSelector;
