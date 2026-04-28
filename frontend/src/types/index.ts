export type FormatType = 'post' | 'story' | 'carousel';

export interface Slide {
  slide: number;
  title: string;
  content: string;
  type: 'hook' | 'explanation' | 'insight' | 'cta';
  imageUrl?: string;
  /** Per-slide gradient override (CSS value). Overrides global style.currentGradient when set. */
  gradient?: string;
}

export interface SlideStyle {
  theme: string;
  fontFamily: string;
  textAlign: 'left' | 'center' | 'right';
  fontSize: 'sm' | 'md' | 'lg';
  fontWeight: '300' | '400' | '500' | '600' | '700' | '800' | '900';
  lineHeight: number;
  letterSpacing: number;
  textShadow: 'none' | 'soft' | 'medium' | 'strong';
  textOutline: boolean;
  textBackground: 'none' | 'solid' | 'highlight';
  textBoxWidth: number; // percentage, e.g. 50 to 100
  verticalAlign: 'top' | 'center' | 'bottom';
  gradients: Record<string, string>;
  currentGradient: string;
}

export type AppView = 'landing' | 'generating' | 'editor' | 'preview';

export interface GenerateContentResponse {
  slides: Slide[];
}

export interface SlideImageRequest {
  title: string;
  content: string;
  slideNumber: number;
  totalSlides: number;
  slideContent?: string;
}

export interface GenerateImageResponse {
  imageUrl: string;
  prompt?: string;
}

export interface RegenerateSlideRequest {
  slideIndex: number;
  topic: string;
  slideType: string;
}

export interface RegenerateSlideResponse {
  slide: Slide;
  imageUrl: string;
  prompt?: string;
}

// Runtime sentinel to prevent empty module issue
export const _typeModule = true;
