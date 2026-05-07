import type {
  GenerateContentResponse,
  GenerateImageResponse,
  SlideImageRequest,
  RegenerateSlideRequest,
  RegenerateSlideResponse,
} from '../types';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000') + '/api';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function generateCarousel(prompt: string): Promise<GenerateContentResponse> {
  const res = await fetch(`${BASE_URL}/generate-content`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  return handleResponse<GenerateContentResponse>(res);
}

export async function generateSlideImage(req: SlideImageRequest): Promise<GenerateImageResponse> {
  const res = await fetch(`${BASE_URL}/generate-image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  return handleResponse<GenerateImageResponse>(res);
}

export async function regenerateSlide(req: RegenerateSlideRequest): Promise<RegenerateSlideResponse> {
  const res = await fetch(`${BASE_URL}/regenerate-slide`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  return handleResponse<RegenerateSlideResponse>(res);
}
