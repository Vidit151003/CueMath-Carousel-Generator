import React from 'react';
import type { Slide, SlideStyle, FormatType } from '../types';

interface SlideCardProps {
  slide: Slide;
  style: SlideStyle;
  format?: FormatType;
  isActive?: boolean;
  isMiniPreview?: boolean;
  onClick?: () => void;
  index: number;
}

const TYPE_BADGE: Record<string, { label: string; color: string }> = {
  hook:        { label: '🪝 Hook',    color: 'bg-violet-500/30 text-violet-300' },
  explanation: { label: '💡 Explain', color: 'bg-blue-500/30 text-blue-300' },
  insight:     { label: '✨ Insight', color: 'bg-amber-500/30 text-amber-300' },
  cta:         { label: '🚀 CTA',     color: 'bg-emerald-500/30 text-emerald-300' },
};

const GRADIENT_PRESETS: Record<string, string> = {
  'Cosmic Purple':   'linear-gradient(135deg, #1a0533 0%, #2d1065 50%, #0f0c29 100%)',
  'Ocean Depth':     'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
  'Midnight Forest': 'linear-gradient(135deg, #0a1628 0%, #1a3a2a 50%, #0d1b0f 100%)',
  'Rose Noir':       'linear-gradient(135deg, #200122 0%, #6f0000 50%, #200122 100%)',
  'Golden Hour':     'linear-gradient(135deg, #1a0a00 0%, #3d1a00 50%, #8b4513 100%)',
  'Arctic Ice':      'linear-gradient(135deg, #0d1b2a 0%, #1b2838 50%, #243447 100%)',
};

const FONT_FAMILY_MAP: Record<string, string> = {
  'Inter':        "'Inter', sans-serif",
  'Plus Jakarta': "'Plus Jakarta Sans', sans-serif",
  'Mono':         'monospace',
};

const FONT_SIZE_MAP: Record<string, { title: string; content: string; badge: string }> = {
  sm: { title: 'text-xl',  content: 'text-xs',   badge: 'text-[9px]'  },
  md: { title: 'text-2xl', content: 'text-sm',   badge: 'text-[10px]' },
  lg: { title: 'text-3xl', content: 'text-base', badge: 'text-xs'     },
};

const TEXT_ALIGN_MAP: Record<string, string> = {
  left:   'text-left items-start',
  center: 'text-center items-center',
  right:  'text-right items-end',
};

const SlideCard: React.FC<SlideCardProps> = ({
  slide,
  style,
  format = 'carousel',
  isActive = false,
  isMiniPreview = false,
  onClick,
  index,
}) => {
  const badge      = TYPE_BADGE[slide.type] || TYPE_BADGE.hook;
  // Per-slide gradient takes priority over global gradient
  const gradient   = slide.gradient ?? (GRADIENT_PRESETS[style.currentGradient] || GRADIENT_PRESETS['Cosmic Purple']);
  const fontFamily = FONT_FAMILY_MAP[style.fontFamily] || FONT_FAMILY_MAP['Inter'];
  const fontSize   = FONT_SIZE_MAP[style.fontSize] || FONT_SIZE_MAP.md;
  const alignClass = TEXT_ALIGN_MAP[style.textAlign] || TEXT_ALIGN_MAP.center;
  
  const fontWeight = style.fontWeight || '700';
  const lineHeight = style.lineHeight || 1.2;
  const letterSpacing = style.letterSpacing || 0;
  
  const textShadowClass = style.textShadow === 'soft' ? 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]' 
                        : style.textShadow === 'medium' ? 'drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]' 
                        : style.textShadow === 'strong' ? 'drop-shadow-[0_8px_16px_rgba(0,0,0,1)]' : '';
                        
  const textOutlineClass = style.textOutline ? '[text-shadow:_-1px_-1px_0_#000,_1px_-1px_0_#000,_-1px_1px_0_#000,_1px_1px_0_#000]' : '';
  
  const verticalAlignClass = style.verticalAlign === 'top' ? 'justify-start' 
                           : style.verticalAlign === 'bottom' ? 'justify-end' : 'justify-center';
                           
  const textContainerWidth = `${style.textBoxWidth || 100}%`;

  // Story format uses 9:16 aspect ratio
  const cardClass = format === 'story' ? 'slide-card-story' : 'slide-card';

  return (
    <div
      onClick={onClick}
      className={`${cardClass} cursor-pointer select-none ${
        isActive ? 'ring-2 ring-violet-500 ring-offset-2 ring-offset-background' : ''
      } ${isMiniPreview ? 'hover:ring-1 hover:ring-violet-500/50 hover:ring-offset-1 hover:ring-offset-background' : ''}`}
      style={{ fontFamily }}
    >
      {/* Base Image if available */}
      {slide.imageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${slide.imageUrl})` }}
        />
      )}

      {/* Gradient Overlay - ONLY if no image, or a very light gradient for text readability if image exists */}
      {!slide.imageUrl && (
        <div
          className="absolute inset-0"
          style={{ background: gradient }}
        />
      )}

      {/* Enhanced overlays for text readability over complex AI images */}
      {slide.imageUrl && (
        <>
          {/* Base darkening to ensure minimum contrast */}
          <div className="absolute inset-0 bg-black/20 pointer-events-none" />
          
          {/* Bottom gradient for CTA/Slide numbers */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
          
          {/* Center radial gradient behind the text area to help text blend but stand out */}
          <div className="absolute inset-0 pointer-events-none opacity-80" 
               style={{ background: 'radial-gradient(circle at center, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 65%)' }} />
        </>
      )}

      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.3), transparent)' }} />
        <div className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full opacity-8"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.4), transparent)' }} />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </div>

      {/* Content */}
      <div className={`absolute inset-0 flex flex-col justify-between ${isMiniPreview ? 'p-3' : 'p-5 md:p-7'}`}>
        {/* Top row: badge + slide number */}
        <div className={`flex justify-between items-start ${style.textAlign === 'right' ? 'flex-row-reverse' : ''}`}>
          <span className={`${badge.color} px-2 py-0.5 rounded-full ${fontSize.badge} font-medium backdrop-blur-sm`}>
            {badge.label}
          </span>
          <span className={`text-white/30 ${fontSize.badge} font-mono`}>
            {String(index + 1).padStart(2, '0')}/06
          </span>
        </div>

        {/* Main text */}
        <div className={`flex flex-col gap-3 ${alignClass} ${verticalAlignClass} flex-grow my-4`} style={{ width: textContainerWidth }}>
          <h3 
            className={`${fontSize.title} text-white ${textShadowClass} ${textOutlineClass}`}
            style={{ fontWeight, lineHeight, letterSpacing: `${letterSpacing}px` }}
          >
            {style.textBackground !== 'none' ? (
              <span className={style.textBackground === 'highlight' ? 'bg-violet-600/80 px-2 py-1 leading-relaxed rounded' : 'bg-black/40 px-3 py-2 rounded-lg backdrop-blur-sm'}>
                {slide.title}
              </span>
            ) : (
              slide.title
            )}
          </h3>
          <p 
            className={`${fontSize.content} text-white/90 ${textShadowClass}`}
            style={{ lineHeight: 1.5, letterSpacing: `${letterSpacing * 0.5}px` }}
          >
            {style.textBackground !== 'none' ? (
               <span className="bg-black/40 px-2 py-1 rounded backdrop-blur-sm">
                 {slide.content}
               </span>
            ) : (
              slide.content
            )}
          </p>
        </div>

        {/* Bottom dots */}
        <div className={`flex ${style.textAlign === 'center' ? 'justify-center' : style.textAlign === 'right' ? 'justify-end' : 'justify-start'}`}>
          <div className="flex gap-1">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all ${i === index ? 'w-6 bg-white/80' : 'w-1.5 bg-white/20'}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Hover glow */}
      <div className="absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity duration-300"
        style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.05), rgba(6,182,212,0.05))' }} />
    </div>
  );
};

export default SlideCard;
export { GRADIENT_PRESETS };
