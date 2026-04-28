import { useState, useCallback, useEffect } from 'react';
import './index.css';
import type { Slide, SlideStyle, AppView, FormatType } from './types';
import { generateCarousel, generateSlideImage, regenerateSlide } from './lib/api';
import Header from './components/Header';
import LandingView from './components/LandingView';
import GeneratingView from './components/GeneratingView';
import EditorView from './components/EditorView';
import PreviewView from './components/PreviewView';

const SESSION_KEY = 'cuemath_session';

const DEFAULT_STYLE: SlideStyle = {
  theme: 'dark',
  fontFamily: 'Inter',
  textAlign: 'center',
  fontSize: 'md',
  fontWeight: '700',
  lineHeight: 1.2,
  letterSpacing: 0,
  textShadow: 'soft',
  textOutline: false,
  textBackground: 'none',
  textBoxWidth: 100,
  verticalAlign: 'center',
  gradients: {},
  currentGradient: 'Cosmic Purple',
};

function App() {
  const [view, setView]         = useState<AppView>('landing');
  const [prompt, setPrompt]     = useState('');
  const [format, setFormat]     = useState<FormatType>('carousel');
  const [slides, setSlides]     = useState<Slide[]>([]);
  const [style, setStyle]       = useState<SlideStyle>(DEFAULT_STYLE);
  const [isLoading, setIsLoading]                 = useState(false);
  const [generatingStep, setGeneratingStep]       = useState<'script' | 'images' | 'done'>('script');
  const [loadingImages, setLoadingImages]         = useState<boolean[]>([]);
  const [regeneratingSlides, setRegeneratingSlides] = useState<boolean[]>([]);

  // ── Session restore (sessionStorage persists across refreshes, gone on tab close) ──
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data.slides) && data.slides.length > 0) {
          setSlides(data.slides);
          setPrompt(data.prompt || '');
          setFormat(data.format || 'carousel');
          setStyle(data.style || DEFAULT_STYLE);
          setRegeneratingSlides(new Array(data.slides.length).fill(false));
          setLoadingImages(new Array(data.slides.length).fill(false));
          setView('editor');
        }
      }
    } catch { /* ignore corrupt session */ }
  }, []);

  // ── Persist session whenever slides/prompt/format/style change ──
  useEffect(() => {
    if (slides.length > 0) {
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ slides, prompt, format, style }));
      } catch { /* ignore quota errors */ }
    }
  }, [slides, prompt, format, style]);

  // ── Generate full carousel ──
  const handleGenerate = useCallback(async (userPrompt: string, selectedFormat: FormatType = 'carousel') => {
    setPrompt(userPrompt);
    setFormat(selectedFormat);
    setIsLoading(true);
    setView('generating');
    setGeneratingStep('script');

    try {
      const { slides: generatedSlides } = await generateCarousel(userPrompt);
      setSlides(generatedSlides);
      setRegeneratingSlides(new Array(generatedSlides.length).fill(false));
      setGeneratingStep('images');

      const initialLoading = generatedSlides.map(() => true);
      setLoadingImages(initialLoading);
      setGeneratingStep('done');
      setView('editor');
      setIsLoading(false);

      // Load images sequentially in background to avoid API rate limits
      (async () => {
        for (let i = 0; i < generatedSlides.length; i++) {
          const slide = generatedSlides[i];
          try {
            const { imageUrl } = await generateSlideImage({
              title: slide.title,
              content: slide.content,
              slideNumber: slide.slide,
              totalSlides: generatedSlides.length,
            });
            setSlides((prev) => {
              const updated = [...prev];
              updated[i] = { ...updated[i], imageUrl };
              return updated;
            });
          } catch {
            console.warn(`Image generation failed for slide ${i + 1}`);
          } finally {
            setLoadingImages((prev) => {
              const updated = [...prev];
              updated[i] = false;
              return updated;
            });
          }
        }
      })();
    } catch (error) {
      console.error('Generation failed:', error);
      setIsLoading(false);
      setView('landing');
      alert('Failed to generate carousel. Please check your backend is running and try again.');
    }
  }, []);

  // ── Regenerate a single slide (text + image) ──
  const handleRegenerateSlide = useCallback(async (index: number) => {
    setRegeneratingSlides((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
    try {
      const slide = slides[index];
      const { slide: newSlide, imageUrl } = await regenerateSlide({
        slideIndex: index,
        topic: prompt,
        slideType: slide.type,
      });
      setSlides((prev) => {
        const next = [...prev];
        next[index] = {
          ...next[index],
          title: newSlide.title,
          content: newSlide.content,
          type: newSlide.type ?? next[index].type,
          imageUrl: imageUrl || next[index].imageUrl,
        };
        return next;
      });
    } catch (err) {
      console.warn(`Slide ${index + 1} regeneration failed:`, err);
    } finally {
      setRegeneratingSlides((prev) => {
        const next = [...prev];
        next[index] = false;
        return next;
      });
    }
  }, [slides, prompt]);

  // ── Reorder slides (drag-and-drop) ──
  const handleReorderSlides = useCallback((fromIndex: number, toIndex: number) => {
    const reorder = <T,>(arr: T[]): T[] => {
      const next = [...arr];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    };
    setSlides((prev) => reorder(prev));
    setLoadingImages((prev) => reorder(prev));
    setRegeneratingSlides((prev) => reorder(prev));
  }, []);

  // ── Slide text edit ──
  const handleSlideChange = useCallback((index: number, updated: Partial<Slide>) => {
    setSlides((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...updated };
      return next;
    });
  }, []);

  // ── Global style (font, size, align) ──
  const handleStyleChange = useCallback((newStyle: SlideStyle) => {
    setStyle(newStyle);
  }, []);

  // ── Global gradient (clears per-slide overrides) ──
  const handleGlobalGradientChange = useCallback((gradientName: string) => {
    setStyle((prev) => ({ ...prev, currentGradient: gradientName }));
    setSlides((prev) => prev.map((s) => ({ ...s, gradient: undefined })));
  }, []);

  const handleRegenerate = useCallback(() => {
    if (prompt) handleGenerate(prompt, format);
  }, [prompt, format, handleGenerate]);

  return (
    <div className="noise-bg min-h-screen bg-background">
      <Header onLogoClick={() => setView('landing')} />

      {view === 'landing' && (
        <LandingView onGenerate={handleGenerate} isLoading={isLoading} />
      )}

      {view === 'generating' && (
        <GeneratingView prompt={prompt} step={generatingStep} />
      )}

      {view === 'editor' && slides.length > 0 && (
        <EditorView
          slides={slides}
          style={style}
          prompt={prompt}
          format={format}
          onStyleChange={handleStyleChange}
          onGlobalGradientChange={handleGlobalGradientChange}
          onSlideChange={handleSlideChange}
          onReorderSlides={handleReorderSlides}
          onRegenerateSlide={handleRegenerateSlide}
          onBack={() => setView('landing')}
          onRegenerate={handleRegenerate}
          onPreview={() => setView('preview')}
          loadingImages={loadingImages}
          regeneratingSlides={regeneratingSlides}
        />
      )}

      {view === 'preview' && slides.length > 0 && (
        <PreviewView
          slides={slides}
          style={style}
          prompt={prompt}
          format={format}
          onBack={() => setView('editor')}
          onEdit={() => setView('editor')}
        />
      )}
    </div>
  );
}

export default App;
