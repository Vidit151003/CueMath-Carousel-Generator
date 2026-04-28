const { generateCarouselScript, generateImagePrompt, regenerateSingleSlide } = require('../services/geminiService');
const { generateImageBackground } = require('../services/huggingfaceService');

const generateContent = async (req, res) => {
    try {
        const { prompt } = req.body;
        if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

        const slides = await generateCarouselScript(prompt);
        res.json({ slides });
    } catch (error) {
        console.error('Error generating content:', error);
        res.status(500).json({ error: 'Failed to generate content' });
    }
};

const generateImage = async (req, res) => {
    try {
        const { slideContent, title, content, slideNumber, totalSlides } = req.body;
        if (!slideContent && !title) {
            return res.status(400).json({ error: 'Slide content or title is required' });
        }

        const resolvedTitle   = title       || slideContent;
        const resolvedContent = content     || slideContent;
        const resolvedIndex   = slideNumber || 1;
        const resolvedTotal   = totalSlides || 6;

        const engineeredPrompt = await generateImagePrompt(resolvedTitle, resolvedContent, resolvedIndex, resolvedTotal);
        console.log(`[Slide ${resolvedIndex}] Engineered prompt: ${engineeredPrompt.slice(0, 120)}...`);

        const imageUrl = await generateImageBackground(engineeredPrompt);
        res.json({ imageUrl, prompt: engineeredPrompt });
    } catch (error) {
        console.error('Error generating image:', error);
        res.status(500).json({ error: 'Failed to generate image' });
    }
};

const regenerateSlide = async (req, res) => {
    try {
        const { slideIndex, topic, slideType } = req.body;
        if (slideIndex === undefined || !topic) {
            return res.status(400).json({ error: 'slideIndex and topic are required' });
        }

        const type = slideType || 'explanation';

        // Regenerate text
        const slide = await regenerateSingleSlide(topic, slideIndex, type);

        // Regenerate image with engineered prompt
        const engineeredPrompt = await generateImagePrompt(slide.title, slide.content, slideIndex + 1, 6);
        const imageUrl = await generateImageBackground(engineeredPrompt);

        res.json({ slide, imageUrl, prompt: engineeredPrompt });
    } catch (error) {
        console.error('Error regenerating slide:', error);
        res.status(500).json({ error: 'Failed to regenerate slide' });
    }
};

module.exports = { generateContent, generateImage, regenerateSlide };

