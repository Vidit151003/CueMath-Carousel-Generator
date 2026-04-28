import React from 'react';
import { Sparkles, Wand2, Image as ImageIcon } from 'lucide-react';

interface GeneratingViewProps {
  prompt: string;
  step: 'script' | 'images' | 'done';
}

const GeneratingView: React.FC<GeneratingViewProps> = ({ prompt, step }) => {
  const steps = [
    { id: 'script', label: 'Crafting carousel script', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'images', label: 'Generating slide images', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'done', label: 'Assembling your carousel', icon: <Wand2 className="w-4 h-4" /> },
  ];

  const currentIdx = steps.findIndex((s) => s.id === step);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 relative z-10">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-cyan-600/15 rounded-full blur-[120px] animate-pulse-slow" />
      </div>

      <div className="text-center animate-scale-in">
        {/* Spinner */}
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin" />
          <div className="absolute inset-3 rounded-full border-4 border-cyan-500/20 border-b-cyan-500 animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }} />
          <div className="absolute inset-6 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-2">Creating your carousel</h2>
        <p className="text-white/40 text-sm mb-10 max-w-xs mx-auto">
          "{prompt}"
        </p>

        {/* Steps */}
        <div className="flex flex-col gap-3 text-left max-w-xs mx-auto">
          {steps.map((s, idx) => {
            const isActive = idx === currentIdx;
            const isDone = idx < currentIdx;
            return (
              <div
                key={s.id}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 ${
                  isActive ? 'glass-card glow-sm border-violet-500/30' : isDone ? 'opacity-60' : 'opacity-25'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    isDone
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : isActive
                      ? 'bg-violet-500/20 text-violet-400'
                      : 'bg-white/5 text-white/30'
                  }`}
                >
                  {isDone ? '✓' : s.icon}
                </div>
                <span className={`text-sm ${isDone ? 'text-white/60' : isActive ? 'text-white' : 'text-white/30'}`}>
                  {s.label}
                </span>
                {isActive && (
                  <div className="ml-auto w-4 h-4 border-2 border-violet-500/30 border-t-violet-400 rounded-full animate-spin" />
                )}
                {isDone && (
                  <span className="ml-auto text-xs text-emerald-400">Done</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
};

export default GeneratingView;
