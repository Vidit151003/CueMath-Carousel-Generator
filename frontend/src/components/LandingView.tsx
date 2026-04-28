import React, { useState } from 'react';
import { Sparkles, ArrowRight, Lightbulb, Zap, Globe } from 'lucide-react';
import type { FormatType } from '../types';
import FormatSelector from './FormatSelector';

interface LandingViewProps {
  onGenerate: (prompt: string, format: FormatType) => void;
  isLoading: boolean;
}

const EXAMPLE_PROMPTS = [
  'Why most people fail to learn new skills',
  'The science of building habits that stick',
  'How compounding works in business and life',
  'Why sleep deprivation kills your productivity',
  'The hidden power of saying no',
];

const FEATURE_CARDS = [
  {
    icon: <Sparkles className="w-5 h-5" />,
    title: 'AI-Powered Scripts',
    description: 'Gemini AI crafts compelling 6-slide narratives with hooks, explanations, insights & CTAs',
    gradient: 'from-violet-500/20 to-violet-600/5',
    border: 'border-violet-500/20',
  },
  {
    icon: <Zap className="w-5 h-5" />,
    title: 'Instant Visuals',
    description: 'Auto-generated background images tailored to each slide\'s content',
    gradient: 'from-cyan-500/20 to-cyan-600/5',
    border: 'border-cyan-500/20',
  },
  {
    icon: <Globe className="w-5 h-5" />,
    title: 'Live Editor',
    description: 'Edit titles, content and styles in real-time with an interactive slide editor',
    gradient: 'from-pink-500/20 to-pink-600/5',
    border: 'border-pink-500/20',
  },
];

const LandingView: React.FC<LandingViewProps> = ({ onGenerate, isLoading }) => {
  const [prompt, setPrompt] = useState('');
  const [format, setFormat] = useState<FormatType>('carousel');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) onGenerate(prompt.trim(), format);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 pt-24 pb-16 relative z-10">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-cyan-600/15 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-pink-600/10 rounded-full blur-[100px] animate-float" />
      </div>

      {/* Hero */}
      <div className="text-center mb-10 animate-fade-in-up">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass mb-6 text-xs text-white/60">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          Powered by Gemini 2.0 Flash
        </div>

        <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-5">
          <span className="text-white">Turn ideas into</span>
          <br />
          <span className="gradient-text">viral carousels</span>
        </h1>

        <p className="text-lg text-white/50 max-w-xl mx-auto leading-relaxed">
          Describe your topic. CueMath's AI builds a fully scripted, beautifully designed carousel in seconds.
        </p>
      </div>

      {/* Format selector */}
      <div className="w-full max-w-2xl mb-6 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
        <FormatSelector value={format} onChange={setFormat} disabled={isLoading} />
      </div>

      {/* Prompt Form */}
      <div className="w-full max-w-2xl mb-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <form onSubmit={handleSubmit} className="relative">
          <div className="glass-card rounded-2xl p-1.5 glow-primary">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Lightbulb className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  id="prompt-input"
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Why consistency beats motivation every time"
                  className="cue-input w-full h-14 pl-10 pr-4 rounded-xl text-sm"
                  disabled={isLoading}
                  maxLength={200}
                />
              </div>
              <button
                id="generate-btn"
                type="submit"
                disabled={!prompt.trim() || isLoading}
                className="flex items-center gap-2 px-6 h-14 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 text-white font-semibold text-sm hover:from-violet-500 hover:to-violet-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap glow-sm"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Example prompts */}
        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          {EXAMPLE_PROMPTS.map((ex) => (
            <button
              key={ex}
              onClick={() => setPrompt(ex)}
              disabled={isLoading}
              className="px-3 py-1.5 text-xs rounded-full glass text-white/50 hover:text-white/80 hover:border-violet-500/30 transition-all duration-200 hover:scale-105 disabled:opacity-50"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-2xl animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        {FEATURE_CARDS.map((card) => (
          <div
            key={card.title}
            className={`glass-card rounded-2xl p-5 border ${card.border} bg-gradient-to-br ${card.gradient}`}
          >
            <div className="text-violet-400 mb-3">{card.icon}</div>
            <h3 className="font-semibold text-white text-sm mb-1.5">{card.title}</h3>
            <p className="text-xs text-white/40 leading-relaxed">{card.description}</p>
          </div>
        ))}
      </div>
    </main>
  );
};

export default LandingView;
