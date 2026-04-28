const { GoogleGenAI } = require('@google/genai');

// ─── Image Prompt Engineer ───────────────────────────────────────────────────
// Transforms raw slide content into a rich, composition-aware visual prompt
// that produces premium Instagram carousel backgrounds.
const IMAGE_PROMPT_SYSTEM = `You are an expert AI visual designer and prompt engineer for a social media design platform.
Your job is to transform raw slide content into HIGH-QUALITY, PROFESSIONAL image generation prompts for carousel backgrounds.

You will receive: title, content, slide_number, total_slides.

Follow this exact framework:

STEP 1 – UNDERSTAND INTENT
Extract the core idea (growth, struggle, success, confusion, learning) and emotion.
Choose ONE strong visual metaphor suitable for a child-friendly, cartoon/anime style (e.g., child studying, character leveling up, happy character, cartoon classroom, question marks).

STEP 2 – DESIGN THE SCENE
- ONE clear subject or focal point (e.g., a cartoon character).
- Directly related to the slide meaning.
- Visually strong and playful — NOT a literal text representation.

STEP 3 – COMPOSITION & TEXT INTEGRATION (CRITICAL)
- Place the subject on ONE side (left or right).
- Leave intentional empty, soft, or uncluttered space on the OPPOSITE side for text overlay.
- Use lighting or blur ONLY in the text area if needed to create a backdrop, but the main scene must be sharp.
- The text space must feel like part of the scene (e.g., a glowing soft sky, a clean chalkboard, a smooth wall).
- DO NOT generate any actual text, words, or letters in the image.

STEP 4 – IMAGE QUALITY & STYLE
- High-quality, bright, colorful, 2D cartoon/anime illustration style.
- Child-friendly, playful, soft lighting.
- Ultra sharp main subjects, vibrant colors.
- Clean, premium educational look.
- NO abstract textures, NO generic flat gradients, NO photorealism.

STEP 5 – CONSISTENCY
- Maintain the same cartoon/anime art style, color tone, and character style across all slides in this set.

Output ONLY the final refined image prompt as a single paragraph of plain text. No explanation, no labels, no markdown.`;

const generateImagePrompt = async (title, content, slideNumber, totalSlides) => {
    const userInput = `title: ${title}\ncontent: ${content}\nslide_number: ${slideNumber}\ntotal_slides: ${totalSlides}`;

    // Fallback prompts indexed by slide type position if Gemini is unavailable
    const fallbackPrompts = [
        `High-quality, bright, colorful 2D cartoon/anime illustration of a puzzled but curious character scratching their head with a big glowing question mark next to them. The character is positioned on the right. The left side is an empty, soft glowing sky-blue space for text overlay. Child-friendly, playful, soft lighting, ultra sharp, clean educational look.`,
        `High-quality, bright, colorful 2D cartoon/anime illustration of a character standing at a crossroads with two colorful paths. The character is positioned on the right. The left side is an intentional empty, soft warm-toned space for text overlay. Child-friendly, playful, soft lighting, ultra sharp, clean educational look.`,
        `High-quality, bright, colorful 2D cartoon/anime illustration of a happy character stepping up glowing colorful stairs. The character is positioned on the right. The left side is an intentional empty, soft deep-blue space for text overlay. Child-friendly, playful, soft lighting, ultra sharp, clean educational look.`,
        `High-quality, bright, colorful 2D cartoon/anime illustration of a glowing oversized light bulb with a smiling face and rays of insight. The subject is positioned on the right. The left side is an empty, soft ivory-white space for text overlay. Child-friendly, playful, soft lighting, ultra sharp, clean educational look.`,
        `High-quality, bright, colorful 2D cartoon/anime illustration of a character proudly holding a glowing trophy or star. The character is positioned on the right. The left side is an intentional empty, soft teal space for text overlay. Child-friendly, playful, soft lighting, ultra sharp, clean educational look.`,
        `High-quality, bright, colorful 2D cartoon/anime illustration of a cheerful character waving and pointing towards a glowing sunrise. The character is positioned on the right. The left side is an empty, soft warm gradient space for text overlay. Child-friendly, playful, soft lighting, ultra sharp, clean educational look.`,
    ];

    if (!process.env.GEMINI_API_KEY) {
        console.warn('No GEMINI_API_KEY — using fallback image prompt.');
        return fallbackPrompts[Math.min(slideNumber - 1, fallbackPrompts.length - 1)];
    }

    const MAX_RETRIES = 2;
    for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.0-flash',
                contents: userInput,
                config: { systemInstruction: IMAGE_PROMPT_SYSTEM }
            });
            return response.text.trim();
        } catch (error) {
            console.error(`Image prompt generation error on attempt ${attempt}:`, error.message);
            if (attempt <= MAX_RETRIES) {
                await new Promise(res => setTimeout(res, attempt * 1000));
            } else {
                console.warn('Image prompt generation failed — using fallback prompt.');
                return fallbackPrompts[Math.min(slideNumber - 1, fallbackPrompts.length - 1)];
            }
        }
    }
};


const generateCarouselScript = async (prompt) => {
    // If no API key, return mocked data for development
    if (!process.env.GEMINI_API_KEY) {
        console.warn("No GEMINI_API_KEY found, returning mocked data.");
        return [
            { slide: 1, title: "The Forgetting Curve", content: "Why do we forget 50% of what we learn within an hour?", type: "hook" },
            { slide: 2, title: "Your Brain on Overload", content: "Too much information causes cognitive overload.", type: "explanation" },
            { slide: 3, title: "Lack of Application", content: "If you don't use it, you lose it.", type: "explanation" },
            { slide: 4, title: "Spaced Repetition", content: "Reviewing at intervals signals the brain to store it long-term.", type: "explanation" },
            { slide: 5, title: "Active Recall", content: "Testing yourself is better than just reading.", type: "insight" },
            { slide: 6, title: "Start Retaining More", content: "Try spaced repetition today!", type: "cta" }
        ];
    }

    const MAX_RETRIES = 2;
    for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
            const systemPrompt = `You are an elite, top-tier social media strategist and copywriter. 
Your goal is to generate a highly engaging, viral 6-slide Instagram carousel based on the user's topic.
The content must be extremely valuable, actionable, and free from overused cliches or generic advice.
Use powerful copywriting frameworks (like PAS - Problem, Agitation, Solution) to keep the reader hooked.
Each slide must have a punchy 'title' (max 6 words) and 'content' (max 2 short lines).

Structure:
Slide 1: Hook (type: hook) - Grab attention instantly. Highlight a massive pain point or surprising fact.
Slides 2-4: Explanation (type: explanation) - Deliver deep, actionable value. Break down the core concept elegantly.
Slide 5: Insight (type: insight) - Provide a "mind-blowing" takeaway, paradigm shift, or unique perspective.
Slide 6: Call to Action (type: cta) - Tell them exactly what to do next (save, share, follow, or comment).

Output MUST be purely a JSON array of objects with keys: slide (number), title (string), content (string), type (string). Do not wrap in markdown blocks.`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.0-flash',
                contents: prompt,
                config: {
                    systemInstruction: systemPrompt,
                    responseMimeType: "application/json"
                }
            });
            
            let rawText = response.text;
            return JSON.parse(rawText);
        } catch (error) {
            console.error(`Gemini API Error on attempt ${attempt}:`, error.message);
            if (attempt <= MAX_RETRIES) {
                console.log(`Retrying in ${attempt * 1000}ms...`);
                await new Promise(res => setTimeout(res, attempt * 1000));
            } else {
                console.error("All retries failed. Falling back to high-quality mock data to prevent app crash.");
                
                // If the user's prompt is too long, truncate it for the title
                const shortTopic = prompt.length > 25 ? prompt.substring(0, 25) + '...' : prompt;
                const TitleCase = (str) => str.charAt(0).toUpperCase() + str.slice(1);
                
                return [
                    { slide: 1, title: `The Truth About ${TitleCase(shortTopic)}`, content: `Most people misunderstand this completely. Let's break down why it matters to you.`, type: "hook" },
                    { slide: 2, title: `The Common Trap`, content: `We often expect easy solutions. But the reality of ${shortTopic} requires a different approach.`, type: "explanation" },
                    { slide: 3, title: `Why We Get It Wrong`, content: `Early signs are invisible. The real effects build up over time when we aren't looking.`, type: "explanation" },
                    { slide: 4, title: `How To Change It`, content: `Start with a single, small adjustment. Focus on consistency rather than perfection.`, type: "explanation" },
                    { slide: 5, title: `The Multiplier Effect`, content: `Once you align your habits, everything accelerates. Patience is your biggest asset here.`, type: "insight" },
                    { slide: 6, title: `Start Today`, content: `Pick one strategy. Commit to it now. Save this post to remind yourself.`, type: "cta" }
                ];
            }
        }
    }
};

// ─── Single Slide Regenerator ─────────────────────────────────────────────────
const SLIDE_INSTRUCTIONS = {
    hook:        'HOOK (Slide 1): Grab attention with a bold claim or painful question. Max 6-word punchy title, 2 short lines. Ensure tone is engaging and child-friendly.',
    explanation: 'EXPLANATION: Deliver one clear, actionable insight on the topic using a playful, educational metaphor. Max 6-word title, 2 short lines.',
    insight:     'INSIGHT (Slide 5): A paradigm-shifting takeaway that reframes the topic positively. Max 6-word title, 2 short lines.',
    cta:         'CALL TO ACTION (Slide 6): Tell readers exactly what to do next — save, share, follow. Max 6-word title, 2 energetic lines.',
};

const SLIDE_FALLBACKS = {
    hook:        { title: 'The Truth Nobody Tells You',     content: 'Most people miss this completely. Here\'s what actually changes everything.' },
    explanation: { title: 'Here\'s What\'s Really Happening', content: 'Break it down simply. The core idea is clearer than you think.' },
    insight:     { title: 'The Real Takeaway Here',         content: 'This single idea can shift how you see everything going forward.' },
    cta:         { title: 'Your Next Step Starts Now',      content: 'Save this. Share it. Start applying it today.' },
};

const regenerateSingleSlide = async (topic, slideIndex, slideType) => {
    const instruction = SLIDE_INSTRUCTIONS[slideType] || SLIDE_INSTRUCTIONS.explanation;
    const fallback    = SLIDE_FALLBACKS[slideType]    || SLIDE_FALLBACKS.explanation;

    if (!process.env.GEMINI_API_KEY) {
        return { slide: slideIndex + 1, title: fallback.title, content: fallback.content, type: slideType };
    }

    const MAX_RETRIES = 2;
    for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.0-flash',
                contents: `Topic: "${topic}". Regenerate one slide. Type: ${slideType}. ${instruction}`,
                config: {
                    systemInstruction: `You are an elite social media strategist. Output ONLY a raw JSON object (no markdown, no array) with keys: title (string), content (string), type (string).`,
                    responseMimeType: 'application/json',
                },
            });
            const parsed = JSON.parse(response.text);
            return { slide: slideIndex + 1, title: parsed.title, content: parsed.content, type: slideType };
        } catch (error) {
            console.error(`regenerateSingleSlide attempt ${attempt} failed:`, error.message);
            if (attempt <= MAX_RETRIES) {
                await new Promise(res => setTimeout(res, attempt * 1000));
            } else {
                return { slide: slideIndex + 1, title: fallback.title, content: fallback.content, type: slideType };
            }
        }
    }
};

module.exports = { generateCarouselScript, generateImagePrompt, regenerateSingleSlide };
