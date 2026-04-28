import React from 'react';
import { Sparkles } from 'lucide-react';

interface HeaderProps {
  onLogoClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onLogoClick }) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 glass">
      <button
        onClick={onLogoClick}
        className="flex items-center gap-2.5 group cursor-pointer"
      >
        <div className="relative">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center glow-sm group-hover:scale-110 transition-transform duration-200">
            <Sparkles className="w-4.5 h-4.5 text-white" size={18} />
          </div>
        </div>
        <span className="text-xl font-bold gradient-text font-heading">CueMath</span>
      </button>

      <nav className="hidden md:flex items-center gap-6">
        <span className="text-sm text-white/40">AI Carousel Generator</span>
        <div className="h-4 w-px bg-white/10" />
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-white/50">Live</span>
        </div>
      </nav>
    </header>
  );
};

export default Header;
