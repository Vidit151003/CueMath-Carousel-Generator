# CueMath AI Carousel Generator

CueMath Carousel Generator is a full-stack, AI-powered web application that instantly transforms messy thoughts or topics into highly engaging, visually rich, and professionally structured Instagram-style carousels. It targets educational content creators, especially those aiming for a premium, child-friendly, cartoon/anime aesthetic.

## 🚀 Features

- **Automated Content Structuring:** Uses Google Gemini (2.5-Flash, 2.0-Flash, 2.0-Flash-Lite, 2.5-Pro) to break down a single topic into a 6-slide narrative (Hook, Explanation, Insight, CTA).
- **AI Image Generation:** Dynamically generates custom, child-friendly 2D cartoon/anime illustrations for each slide using Hugging Face (Stable Diffusion XL) and Pollinations.ai.
- **Smart Fallback Architecture:** 
  - Automatically cascades through multiple Gemini models if API limits are reached.
  - Falls back to Hugging Face text generation or local mock templates to guarantee zero downtime.
  - Replaces generic placeholder images with fully-rendered AI images on the fly.
- **Canva-style Editor:** A responsive React UI that allows users to reorder slides via drag-and-drop, edit text, and apply granular typography controls (font weight, letter spacing, drop shadows, outlines).

## 📂 Project Structure

This project follows a monorepo structure with a strict separation of concerns between the frontend UI and the backend AI orchestration layer.

```text
CueMath/
├── frontend/                 # React + Vite application
│   ├── src/
│   │   ├── components/       # UI Components (EditorView, SlideCard, RightPanel)
│   │   ├── lib/              # Utility functions and API integrations
│   │   ├── App.tsx           # Main application state and data fetching logic
│   │   └── index.css         # TailwindCSS configuration and global styles
│   └── package.json          
│
├── backend/                  # Node.js + Express server
│   ├── services/             
│   │   ├── geminiService.js  # Orchestrates Gemini APIs, multi-model fallback, and text generation
│   │   └── huggingfaceService.js # Handles Stable Diffusion image generation and Pollinations fallback
│   ├── server.js             # Express API routes and server configuration
│   └── package.json
│
├── .gitignore                # Ensures secrets and node_modules are excluded from Git
└── README.md                 # Project documentation
```

## 🛠️ Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React (Icons).
- **Backend:** Node.js, Express.
- **AI Providers:** 
  - `@google/genai` (Gemini API for structured text)
  - `@huggingface/inference` (Stable Diffusion for images)
  - `image.pollinations.ai` (Keyless image fallback)

## 🔐 Environment Variables

This application requires API keys to interact with the AI providers. **Never hardcode or commit these keys.** They must be securely stored in a `.env` file located in the `backend/` directory.

Create a `backend/.env` file with the following keys:

```env
GEMINI_API_KEY="your_google_gemini_api_key"
HUGGINGFACE_API_KEY="your_hugging_face_api_key"
```

*Note: This repository is configured to strictly ignore all `.env` files to prevent accidental secret leaks to GitHub.*

## 💻 Quickstart Guide

To run this application locally, you will need two separate terminal windows.

### 1. Start the Backend Server
1. Navigate to the backend directory: `cd backend`
2. Install dependencies: `npm install`
3. Start the server: `npm run dev`
*(The server will run on `http://localhost:5000`)*

### 2. Start the Frontend Application
1. Open a new terminal and navigate to the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
*(The app will be available at `http://localhost:5173`)*

## 🌐 Deployment Guidelines

**Do NOT deploy the Backend to Vercel.** Vercel's free tier enforces a strict 10-second timeout limit for serverless functions, which will cause timeouts (`504 Gateway Timeout`) because AI image generation takes longer.

- **Frontend Deployment:** Deploy the `frontend/` directory to Vercel. Add the environment variable `VITE_API_URL` pointing to your live backend.
- **Backend Deployment:** Deploy the `backend/` directory to Render, Railway, or Heroku, where long-running processes are fully supported. Add the `GEMINI_API_KEY` and `HUGGINGFACE_API_KEY` in the platform's secret settings.
