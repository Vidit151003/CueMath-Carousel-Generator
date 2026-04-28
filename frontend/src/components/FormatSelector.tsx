import React from 'react';
import type { FormatType } from '../types';

interface FormatOption {
  id: FormatType;
  label: string;
  icon: string;
  helper: string;
  ratio: string;
}

const FORMAT_OPTIONS: FormatOption[] = [
  {
    id: 'post',
    label: 'Post',
    icon: '🖼️',
    helper: 'Square post for Instagram feed',
    ratio: '1:1',
  },
  {
    id: 'story',
    label: 'Story',
    icon: '📲',
    helper: 'Full-screen vertical story',
    ratio: '9:16',
  },
  {
    id: 'carousel',
    label: 'Carousel',
    icon: '🔄',
    helper: 'Multiple swipeable slides',
    ratio: '1:1 multi',
  },
];

interface FormatSelectorProps {
  value: FormatType;
  onChange: (format: FormatType) => void;
  disabled?: boolean;
}

const FormatSelector: React.FC<FormatSelectorProps> = ({ value, onChange, disabled }) => {
  return (
    <div className="w-full">
      <p className="text-xs text-white/40 mb-3 font-medium uppercase tracking-wider text-center">
        Choose your format
      </p>
      <div className="grid grid-cols-3 gap-3">
        {FORMAT_OPTIONS.map((opt) => {
          const isSelected = value === opt.id;
          return (
            <button
              key={opt.id}
              id={`format-${opt.id}`}
              onClick={() => onChange(opt.id)}
              disabled={disabled}
              className={`flex flex-col items-center gap-1.5 px-3 py-4 rounded-2xl border transition-all duration-200 text-left disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.03] active:scale-[0.98] ${
                isSelected
                  ? 'border-violet-500/60 bg-violet-500/15 shadow-[0_0_16px_rgba(124,58,237,0.25)]'
                  : 'border-white/8 glass hover:border-white/20'
              }`}
            >
              <span className="text-2xl">{opt.icon}</span>
              <div className="text-center">
                <p className={`text-sm font-semibold ${isSelected ? 'text-violet-300' : 'text-white'}`}>
                  {opt.label}
                </p>
                <p className={`text-[10px] leading-tight mt-0.5 ${isSelected ? 'text-violet-300/70' : 'text-white/40'}`}>
                  {opt.helper}
                </p>
                <span className={`inline-block mt-1.5 text-[9px] font-mono px-1.5 py-0.5 rounded-full ${
                  isSelected ? 'bg-violet-500/30 text-violet-300' : 'bg-white/5 text-white/30'
                }`}>
                  {opt.ratio}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FormatSelector;
