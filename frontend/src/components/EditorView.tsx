import React, { useState, useCallback } from 'react';
import type { Slide, SlideStyle, FormatType } from '../types';
import SlideCard, { GRADIENT_PRESETS } from './SlideCard';
import { generateSlideImage } from '../lib/api';
import {
  ChevronLeft, ChevronRight, Pencil, Check, X,
  Download, ArrowLeft, RefreshCw, Palette, Type,
  AlignLeft, AlignCenter, AlignRight, Loader2,
  ImagePlus, RotateCcw, GripVertical,
} from 'lucide-react';

// ─── Brand Presets ─────────────────────────────────────────────────────────────
const BRAND_PRESETS = [
  { name: 'Minimal', emoji: '⬜', gradient: 'Arctic Ice',      font: 'Inter' },
  { name: 'Bright',  emoji: '🌟', gradient: 'Golden Hour',     font: 'Plus Jakarta' },
  { name: 'Dark',    emoji: '🌑', gradient: 'Cosmic Purple',   font: 'Mono' },
  { name: 'Soft',    emoji: '🌸', gradient: 'Rose Noir',       font: 'Inter' },
];

const FONTS      = ['Inter', 'Plus Jakarta', 'Mono'];
const FONT_SIZES = ['sm', 'md', 'lg'] as const;
const ALIGNS     = [
  { id: 'left',   Icon: AlignLeft   },
  { id: 'center', Icon: AlignCenter },
  { id: 'right',  Icon: AlignRight  },
] as const;

// ─── Inline Toggle ──────────────────────────────────────────────────────────────
const Toggle = ({
  checked, onChange, label,
}: { checked: boolean; onChange: (v: boolean) => void; label: string }) => (
  <label className="flex items-center gap-2 cursor-pointer select-none group">
    <div
      onClick={() => onChange(!checked)}
      className={`toggle-track ${checked ? 'on' : 'off'}`}
    >
      <div className="toggle-thumb" />
    </div>
    <span className="text-xs text-white/50 group-hover:text-white/70 transition-colors">{label}</span>
  </label>
);

// ─── Props ─────────────────────────────────────────────────────────────────────
interface EditorViewProps {
  slides: Slide[];
  style: SlideStyle;
  prompt: string;
  format: FormatType;
  onStyleChange: (style: SlideStyle) => void;
  onGlobalGradientChange: (gradientName: string) => void;
  onSlideChange: (index: number, updated: Partial<Slide>) => void;
  onReorderSlides: (fromIndex: number, toIndex: number) => void;
  onRegenerateSlide: (index: number) => void;
  onBack: () => void;
  onRegenerate: () => void;
  onPreview: () => void;
  loadingImages: boolean[];
  regeneratingSlides: boolean[];
}

// ─── Component ─────────────────────────────────────────────────────────────────
const EditorView: React.FC<EditorViewProps> = ({
  slides, style, prompt, format,
  onStyleChange, onGlobalGradientChange, onSlideChange,
  onReorderSlides, onRegenerateSlide,
  onBack, onRegenerate, onPreview,
  loadingImages, regeneratingSlides,
}) => {
  const [activeIndex, setActiveIndex]     = useState(0);
  const [editingField, setEditingField]   = useState<'title' | 'content' | null>(null);
  const [editValue, setEditValue]         = useState('');
  const [applyToAll, setApplyToAll]       = useState(true);
  const [regeneratingImg, setRegeneratingImg] = useState(false);
  // Drag state
  const [dragIndex, setDragIndex]         = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  
  // Tab state
  const [activeTab, setActiveTab] = useState<'text' | 'theme'>('text');

  const activeSlide = slides[activeIndex] ?? slides[0];
  const isBusy = loadingImages[activeIndex] || regeneratingSlides[activeIndex] || regeneratingImg;

  // ── Text edit ──
  const startEdit = (field: 'title' | 'content') => {
    setEditingField(field);
    setEditValue(activeSlide[field]);
  };
  const saveEdit = () => {
    if (editingField) onSlideChange(activeIndex, { [editingField]: editValue });
    setEditingField(null);
  };
  const cancelEdit = () => setEditingField(null);

  // ── Navigation ──
  const navigate = (dir: 'prev' | 'next') => {
    setEditingField(null);
    setActiveIndex((prev) =>
      dir === 'prev' ? Math.max(0, prev - 1) : Math.min(slides.length - 1, prev + 1)
    );
  };

  // ── Gradient change ──
  const handleGradientClick = useCallback((name: string) => {
    if (applyToAll) {
      onGlobalGradientChange(name);
    } else {
      onSlideChange(activeIndex, { gradient: GRADIENT_PRESETS[name] });
    }
  }, [applyToAll, activeIndex, onGlobalGradientChange, onSlideChange]);

  // ── Brand preset ──
  const applyBrandPreset = (preset: typeof BRAND_PRESETS[0]) => {
    onGlobalGradientChange(preset.gradient);
    onStyleChange({ ...style, fontFamily: preset.font, currentGradient: preset.gradient });
  };

  // ── Regenerate image only ──
  const handleRegenerateImageOnly = async () => {
    setRegeneratingImg(true);
    try {
      const { imageUrl } = await generateSlideImage({
        title: activeSlide.title,
        content: activeSlide.content,
        slideNumber: activeSlide.slide,
        totalSlides: slides.length,
      });
      onSlideChange(activeIndex, { imageUrl });
    } catch (err) {
      console.warn('Image-only regeneration failed:', err);
    } finally {
      setRegeneratingImg(false);
    }
  };

  // ── Drag & Drop ──
  const handleDragStart = (i: number) => setDragIndex(i);
  const handleDragOver  = (e: React.DragEvent, i: number) => { e.preventDefault(); setDragOverIndex(i); };
  const handleDrop      = (e: React.DragEvent, i: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== i) {
      onReorderSlides(dragIndex, i);
      setActiveIndex(i);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };
  const handleDragEnd   = () => { setDragIndex(null); setDragOverIndex(null); };

  return (
    <main className="min-h-screen pt-20 pb-8 flex flex-col relative z-10">

      {/* ── Top bar ── */}
      <div className="flex items-center justify-between px-4 md:px-6 mb-6">
        <div className="flex items-center gap-3">
          <button id="back-btn" onClick={onBack}
            className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="h-4 w-px bg-white/10" />
          <div className="text-sm text-white/30 truncate max-w-[200px]">"{prompt}"</div>
        </div>
        <div className="flex items-center gap-2">
          <button id="regenerate-btn" onClick={onRegenerate}
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg glass text-white/60 hover:text-white transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Regenerate All
          </button>
          <button id="preview-btn" onClick={onPreview}
            className="flex items-center gap-1.5 px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-violet-600 to-violet-500 text-white font-medium hover:from-violet-500 hover:to-violet-400 transition-all glow-sm">
            <Download className="w-3.5 h-3.5" /> Preview & Export
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 px-4 md:px-6 flex-1">

        {/* ── Left: Drag-droppable slide strip ── */}
        <div className="lg:w-[25%] lg:min-w-[240px] flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto lg:max-h-[calc(100vh-160px)] p-2 scrollbar-thin">
          {slides.map((slide, i) => (
            <div
              key={i}
              draggable
              onDragStart={() => handleDragStart(i)}
              onDragOver={(e) => handleDragOver(e, i)}
              onDrop={(e) => handleDrop(e, i)}
              onDragEnd={handleDragEnd}
              onClick={() => { setEditingField(null); setActiveIndex(i); }}
              className={[
                'flex-shrink-0 w-32 lg:w-full aspect-square cursor-grab active:cursor-grabbing rounded-xl overflow-hidden transition-all duration-300 relative group',
                i === activeIndex
                  ? 'ring-2 ring-violet-500 ring-offset-2 ring-offset-background scale-[1.02]'
                  : 'opacity-60 hover:opacity-90',
                dragOverIndex === i && dragIndex !== i ? 'drag-over-indicator' : '',
                dragIndex === i ? 'opacity-30 scale-95' : '',
              ].join(' ')}
            >
              <SlideCard slide={slide} style={style} format={format} isMiniPreview index={i} />
              {/* Drag handle hint */}
              <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-60 transition-opacity pointer-events-none">
                <GripVertical className="w-3 h-3 text-white" />
              </div>
              {/* Busy indicator on thumbnail */}
              {(loadingImages[i] || regeneratingSlides[i]) && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-xl">
                  <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ── Center: Main preview + edit panel ── */}
        <div className="flex-1 flex flex-col items-center gap-4">

          {/* Main slide */}
          <div className="w-full max-w-md relative" style={{ aspectRatio: format === 'story' ? '9/16' : '1/1', maxHeight: format === 'story' ? '520px' : undefined }}>
            {/* Busy overlay */}
            {isBusy && (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-black/50 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-2">
                  {regeneratingSlides[activeIndex] ? (
                    <>
                      <RotateCcw className="w-6 h-6 text-violet-400 animate-spin" />
                      <span className="text-xs text-white/60">Regenerating slide…</span>
                    </>
                  ) : (
                    <>
                      <Loader2 className="w-6 h-6 text-violet-400 animate-spin" />
                      <span className="text-xs text-white/50">
                        {regeneratingImg ? 'Generating new image…' : 'Loading image…'}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}
            <SlideCard slide={activeSlide} style={style} format={format} isActive index={activeIndex} />
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-4">
            <button id="prev-slide-btn" onClick={() => navigate('prev')} disabled={activeIndex === 0}
              className="w-10 h-10 rounded-xl glass flex items-center justify-center text-white/60 hover:text-white disabled:opacity-30 transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm text-white/40 font-mono">{activeIndex + 1} / {slides.length}</span>
            <button id="next-slide-btn" onClick={() => navigate('next')} disabled={activeIndex === slides.length - 1}
              className="w-10 h-10 rounded-xl glass flex items-center justify-center text-white/60 hover:text-white disabled:opacity-30 transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* ── Edit text panel ── */}
          <div className="w-full max-w-md glass-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <Pencil className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-xs text-white/50 font-semibold uppercase tracking-wider">Edit Slide Text</span>
            </div>

            {/* Title */}
            <div>
              <label className="text-xs text-white/40 mb-1 block font-medium">Title</label>
              {editingField === 'title' ? (
                <div className="flex gap-2">
                  <input id="edit-title-input" autoFocus value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') cancelEdit(); }}
                    className="cue-input flex-1 px-3 py-2 rounded-lg text-sm" />
                  <button onClick={saveEdit} className="px-2 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"><Check className="w-4 h-4" /></button>
                  <button onClick={cancelEdit} className="px-2 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <button id="edit-title-btn" onClick={() => startEdit('title')}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
                  {activeSlide.title}
                </button>
              )}
            </div>

            {/* Content */}
            <div>
              <label className="text-xs text-white/40 mb-1 block font-medium">Content</label>
              {editingField === 'content' ? (
                <div className="flex gap-2">
                  <textarea id="edit-content-input" autoFocus value={editValue} rows={3}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Escape') cancelEdit(); }}
                    className="cue-input flex-1 px-3 py-2 rounded-lg text-sm resize-none" />
                  <div className="flex flex-col gap-2">
                    <button onClick={saveEdit} className="px-2 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"><Check className="w-4 h-4" /></button>
                    <button onClick={cancelEdit} className="px-2 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"><X className="w-4 h-4" /></button>
                  </div>
                </div>
              ) : (
                <button id="edit-content-btn" onClick={() => startEdit('content')}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-white/60 hover:bg-white/5 transition-colors border border-transparent hover:border-white/10 leading-relaxed">
                  {activeSlide.content}
                </button>
              )}
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button id="regen-slide-btn"
                onClick={() => onRegenerateSlide(activeIndex)}
                disabled={isBusy}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl glass text-sm text-white/60 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:bg-white/5 border border-transparent hover:border-white/10">
                {regeneratingSlides[activeIndex]
                  ? <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                  : <RotateCcw className="w-4 h-4" />}
                <span className="text-xs">New Slide</span>
              </button>
              <button id="regen-image-btn"
                onClick={handleRegenerateImageOnly}
                disabled={isBusy}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl glass text-sm text-white/60 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:bg-white/5 border border-transparent hover:border-white/10">
                {regeneratingImg
                  ? <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                  : <ImagePlus className="w-4 h-4" />}
                <span className="text-xs">New Image</span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Right: Style controls ── */}
        <div className="lg:w-80 glass-card rounded-2xl p-0 flex flex-col lg:max-h-[calc(100vh-160px)] overflow-hidden">
          
          {/* Tabs */}
          <div className="flex border-b border-white/10 px-4 pt-2 shrink-0">
            {[
              { id: 'text', label: 'Text' },
              { id: 'theme', label: 'Theme' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'text' | 'theme')}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id 
                    ? 'border-violet-500 text-violet-300' 
                    : 'border-transparent text-white/50 hover:text-white/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-6">
            
            {activeTab === 'text' && (
              <div className="space-y-6 animate-fade-in-up">
                
                {/* Font Family */}
                <div>
                  <label className="text-xs text-white/40 mb-2 block uppercase tracking-wider flex items-center gap-1">
                    <Type className="w-3 h-3" /> Font Family
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {FONTS.map((font) => (
                      <button key={font} id={`font-${font.toLowerCase().replace(/\s+/g, '-')}`}
                        onClick={() => onStyleChange({ ...style, fontFamily: font })}
                        className={`px-3 py-2 rounded-lg text-sm transition-all ${
                          style.fontFamily === font
                            ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                            : 'glass text-white/50 hover:text-white hover:bg-white/5 border border-transparent'
                        }`}
                        style={{ fontFamily: font === 'Mono' ? 'monospace' : `'${font}', sans-serif` }}>
                        {font}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Weight */}
                <div>
                  <label className="text-xs text-white/40 mb-2 block uppercase tracking-wider">Font Weight</label>
                  <div className="flex gap-1 flex-wrap">
                    {['300', '400', '500', '600', '700', '800', '900'].map((weight) => (
                      <button key={weight} onClick={() => onStyleChange({ ...style, fontWeight: weight as any })}
                        className={`px-2 py-1.5 rounded-md text-xs transition-all ${
                          style.fontWeight === weight
                            ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                            : 'glass text-white/40 hover:text-white'
                        }`}>
                        {weight === '400' ? 'Reg' : weight === '700' ? 'Bold' : weight}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size & Layout Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-white/40 mb-2 block uppercase tracking-wider">Size Base</label>
                    <div className="flex gap-1">
                      {FONT_SIZES.map((size) => (
                        <button key={size} onClick={() => onStyleChange({ ...style, fontSize: size })}
                          className={`flex-1 py-1.5 rounded-md text-xs font-medium uppercase transition-all ${
                            style.fontSize === size
                              ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                              : 'glass text-white/40 hover:text-white'
                          }`}>
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-white/40 mb-2 block uppercase tracking-wider">Line Height</label>
                    <input type="range" min="1" max="2" step="0.1" value={style.lineHeight || 1.2}
                      onChange={(e) => onStyleChange({ ...style, lineHeight: parseFloat(e.target.value) })}
                      className="w-full accent-violet-500" />
                    <div className="text-right text-[10px] text-white/40">{style.lineHeight || 1.2}</div>
                  </div>
                </div>
                
                {/* Spacing & Width */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-white/40 mb-2 block uppercase tracking-wider">Letter Space</label>
                    <input type="range" min="-2" max="10" step="0.5" value={style.letterSpacing || 0}
                      onChange={(e) => onStyleChange({ ...style, letterSpacing: parseFloat(e.target.value) })}
                      className="w-full accent-violet-500" />
                  </div>
                  <div>
                    <label className="text-xs text-white/40 mb-2 block uppercase tracking-wider">Box Width %</label>
                    <input type="range" min="50" max="100" step="5" value={style.textBoxWidth || 100}
                      onChange={(e) => onStyleChange({ ...style, textBoxWidth: parseInt(e.target.value) })}
                      className="w-full accent-violet-500" />
                  </div>
                </div>

                {/* Text Effects */}
                <div>
                  <label className="text-xs text-white/40 mb-2 block uppercase tracking-wider">Text Effects</label>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <button onClick={() => onStyleChange({ ...style, textShadow: style.textShadow === 'none' ? 'medium' : 'none' })}
                      className={`px-3 py-2 rounded-lg text-xs transition-all ${
                        style.textShadow !== 'none' ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'glass text-white/40 hover:text-white'
                      }`}>
                      Drop Shadow
                    </button>
                    <button onClick={() => onStyleChange({ ...style, textOutline: !style.textOutline })}
                      className={`px-3 py-2 rounded-lg text-xs transition-all ${
                        style.textOutline ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'glass text-white/40 hover:text-white'
                      }`}>
                      Outline
                    </button>
                  </div>
                  <div className="flex gap-2">
                     <span className="text-xs text-white/40 self-center mr-2">Highlight:</span>
                     {['none', 'solid', 'highlight'].map((bg) => (
                       <button key={bg} onClick={() => onStyleChange({ ...style, textBackground: bg as any })}
                          className={`px-2 py-1 rounded-md text-xs transition-all capitalize ${
                            style.textBackground === bg ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'glass text-white/40'
                          }`}>
                          {bg}
                       </button>
                     ))}
                  </div>
                </div>

                <div className="h-px bg-white/6" />

                {/* Alignment */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-white/40 mb-2 block uppercase tracking-wider">H-Align</label>
                    <div className="flex gap-1">
                      {ALIGNS.map(({ id, Icon }) => (
                        <button key={id} onClick={() => onStyleChange({ ...style, textAlign: id })}
                          className={`flex-1 py-1.5 rounded-md flex items-center justify-center transition-all ${
                            style.textAlign === id ? 'bg-violet-500/20 text-violet-300' : 'glass text-white/40 hover:text-white'
                          }`}>
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-white/40 mb-2 block uppercase tracking-wider">V-Align</label>
                    <div className="flex gap-1">
                      {['top', 'center', 'bottom'].map((id) => (
                        <button key={id} onClick={() => onStyleChange({ ...style, verticalAlign: id as any })}
                          className={`flex-1 py-1.5 rounded-md text-[10px] uppercase font-bold transition-all ${
                            style.verticalAlign === id ? 'bg-violet-500/20 text-violet-300' : 'glass text-white/40 hover:text-white'
                          }`}>
                          {id.substring(0,3)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            )}

            {activeTab === 'theme' && (
              <div className="space-y-6 animate-fade-in-up">
                
                {/* Brand presets */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Palette className="w-4 h-4 text-violet-400" />
                    <span className="text-sm font-semibold text-white">Brand Presets</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {BRAND_PRESETS.map((preset) => (
                      <button key={preset.name} id={`preset-${preset.name.toLowerCase()}`}
                        onClick={() => applyBrandPreset(preset)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-all hover:scale-[1.02] ${
                          style.currentGradient === preset.gradient && style.fontFamily === preset.font
                            ? 'bg-violet-500/20 border border-violet-500/40 text-violet-300'
                            : 'glass text-white/60 hover:text-white border border-white/5'
                        }`}>
                        <span>{preset.emoji}</span> {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-white/6" />

                {/* Background / Gradient */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs text-white/40 uppercase tracking-wider">Background Gradient</label>
                  </div>
                  <p className="text-[10px] text-white/30 mb-3">Applies when no AI image is generated, or subtly behind text.</p>
                  
                  {/* Apply to all toggle */}
                  <div className="mb-4 bg-white/5 p-3 rounded-xl border border-white/5">
                    <Toggle checked={applyToAll} onChange={setApplyToAll} label="Apply gradient to all slides" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(GRADIENT_PRESETS).map(([name, gradient]) => (
                      <button key={name} id={`gradient-${name.toLowerCase().replace(/\s+/g, '-')}`}
                        onClick={() => handleGradientClick(name)} title={name}
                        className={`h-10 rounded-lg transition-all duration-200 hover:scale-105 ${
                          (applyToAll ? style.currentGradient : (activeSlide.gradient ? 'custom' : style.currentGradient)) === name
                            ? 'ring-2 ring-violet-400 ring-offset-1 ring-offset-background'
                            : 'border border-white/10'
                        }`}
                        style={{ background: gradient }}>
                        <span className="sr-only">{name}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            )}
            
          </div>
        </div>
      </div>
    </main>
  );
};

export default EditorView;
