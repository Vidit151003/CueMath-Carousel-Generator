import React, { useRef, useState } from 'react';
import type { Slide, SlideStyle, FormatType } from '../types';
import SlideCard from './SlideCard';
import html2canvas from 'html2canvas';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Share2,
  Check,
} from 'lucide-react';

interface PreviewViewProps {
  slides: Slide[];
  style: SlideStyle;
  prompt: string;
  format: FormatType;
  onBack: () => void;
  onEdit: () => void;
}

const PreviewView: React.FC<PreviewViewProps> = ({
  slides, style, prompt, format, onBack, onEdit,
}) => {
  const [current, setCurrent] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);

  const navigate = (dir: 'prev' | 'next') => {
    setCurrent((prev) =>
      dir === 'prev' ? Math.max(0, prev - 1) : Math.min(slides.length - 1, prev + 1)
    );
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = async () => {
    if (isExporting) return;
    setIsExporting(true);

    try {
      const zip = new JSZip();
      
      for (let i = 0; i < slides.length; i++) {
        const element = document.getElementById(`export-slide-${i}`);
        if (!element) continue;
        
        // Ensure any lazy loading or animations are complete
        await new Promise(r => setTimeout(r, 100));

        const canvas = await html2canvas(element, {
          scale: 1, // 1080px is already high-res enough
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#000000',
        });
        
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
        if (blob) {
          zip.file(`slide-${i + 1}.jpg`, blob);
        }
      }
      
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, 'cuemath-carousel.zip');
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export slides. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <main className="min-h-screen pt-20 pb-12 flex flex-col items-center relative z-10">
      {/* Hidden container for full-res export */}
      <div className="fixed top-[-9999px] left-[-9999px] z-[-1] pointer-events-none">
        <div id="export-container" className="flex gap-4">
          {slides.map((slide, i) => (
            <div
              key={`export-${i}`}
              id={`export-slide-${i}`}
              style={{
                width: '1080px',
                height: format === 'story' ? '1920px' : '1080px',
              }}
              className="relative bg-black"
            >
              <SlideCard slide={slide} style={style} format={format} index={i} />
            </div>
          ))}
        </div>
      </div>

      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-80 h-80 bg-violet-600/15 rounded-full blur-[100px]" />
        <div className="absolute -bottom-40 right-1/4 w-80 h-80 bg-cyan-600/10 rounded-full blur-[100px]" />
      </div>

      {/* Top bar */}
      <div className="w-full max-w-3xl flex items-center justify-between px-4 mb-8">
        <button
          id="preview-back-btn"
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Editor
        </button>

        <div className="flex items-center gap-2">
          <button
            id="edit-from-preview-btn"
            onClick={onEdit}
            className="px-4 py-2 text-sm rounded-xl glass text-white/60 hover:text-white transition-colors"
          >
            Edit Slides
          </button>
          <button
            id="share-btn"
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-4 py-2 text-sm rounded-xl glass text-white/60 hover:text-white transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Share'}
          </button>
          <button
            id="download-btn"
            onClick={handleDownload}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-4 py-2 text-sm rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 text-white font-medium hover:from-violet-500 hover:to-violet-400 transition-all glow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? (
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            {isExporting ? 'Exporting...' : 'Export'}
          </button>
        </div>
      </div>

      {/* Headline */}
      <div className="text-center mb-8 animate-fade-in-up px-4">
        <h2 className="text-2xl font-bold text-white mb-1">Your Carousel is Ready!</h2>
        <p className="text-white/40 text-sm">"{prompt}"</p>
      </div>

      {/* Main big slide + navigation */}
      <div className="relative flex items-center gap-4 mb-8 px-4">
        <button
          id="preview-prev-btn"
          onClick={() => navigate('prev')}
          disabled={current === 0}
          className="w-11 h-11 rounded-xl glass flex items-center justify-center text-white/60 hover:text-white disabled:opacity-20 transition-colors flex-shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div ref={slideRef} className="w-80 sm:w-96 aspect-square rounded-2xl overflow-hidden animate-scale-in shadow-2xl">
          <SlideCard
            slide={slides[current]}
            style={style}
            format={format}
            isActive
            index={current}
          />
        </div>

        <button
          id="preview-next-btn"
          onClick={() => navigate('next')}
          disabled={current === slides.length - 1}
          className="w-11 h-11 rounded-xl glass flex items-center justify-center text-white/60 hover:text-white disabled:opacity-20 transition-colors flex-shrink-0"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Dots */}
      <div className="flex gap-2 mb-10">
        {slides.map((_, i) => (
          <button
            key={i}
            id={`dot-${i}`}
            onClick={() => setCurrent(i)}
            className={`rounded-full transition-all duration-300 ${
              i === current ? 'w-6 h-2 bg-violet-500' : 'w-2 h-2 bg-white/20 hover:bg-white/40'
            }`}
          />
        ))}
      </div>

      {/* All slides grid */}
      <div className="w-full max-w-3xl px-4">
        <h3 className="text-sm font-medium text-white/40 mb-4 uppercase tracking-wider">All Slides</h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {slides.map((slide, i) => (
            <div
              key={i}
              className={`aspect-square rounded-xl overflow-hidden cursor-pointer transition-all duration-200 ${
                i === current ? 'ring-2 ring-violet-500 ring-offset-2 ring-offset-background scale-105' : 'opacity-60 hover:opacity-90 hover:scale-105'
              }`}
              onClick={() => setCurrent(i)}
            >
              <SlideCard slide={slide} style={style} format={format} isMiniPreview index={i} />
            </div>
          ))}
        </div>
      </div>

      {/* Script summary */}
      <div className="w-full max-w-3xl px-4 mt-10">
        <h3 className="text-sm font-medium text-white/40 mb-4 uppercase tracking-wider">Script Summary</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {slides.map((slide, i) => (
            <div key={i} className="glass-card rounded-xl p-4 flex gap-3">
              <span className="text-xs font-mono text-white/30 mt-0.5 w-5 flex-shrink-0">{i + 1}.</span>
              <div>
                <p className="text-sm font-semibold text-white mb-0.5">{slide.title}</p>
                <p className="text-xs text-white/50 leading-relaxed">{slide.content}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};

export default PreviewView;
