const { HfInference } = require('@huggingface/inference');

const generateImageBackground = async (prompt) => {
    // Return a random gradient or placeholder if no API key
    if (!process.env.HUGGINGFACE_API_KEY) {
        console.warn("No HUGGINGFACE_API_KEY found, returning mocked image.");
        // A placeholder image
        const uniqueString = Math.random().toString(36).substring(7);
        const seed = prompt.split(' ').slice(0, 2).join('-') + '-' + uniqueString;
        return `https://picsum.photos/seed/${encodeURIComponent(seed)}/1080/1080?blur=4`;
    }

    const MAX_RETRIES = 2;
    for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
        try {
            const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);
            const imageBlob = await hf.textToImage({
                model: 'stabilityai/stable-diffusion-xl-base-1.0',
                inputs: prompt,
                parameters: {
                    negative_prompt: 'blurry, low quality, dark, noisy, realistic photo, cluttered, random background, text, words, watermark'
                }
            });
            
            // Convert Blob to base64
            const arrayBuffer = await imageBlob.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            const base64Image = buffer.toString('base64');
            return `data:image/jpeg;base64,${base64Image}`;
        } catch (error) {
            console.error(`HuggingFace API Error on attempt ${attempt}:`, error.message);
            if (attempt <= MAX_RETRIES) {
                console.log(`Retrying HuggingFace in ${attempt * 1000}ms...`);
                await new Promise(res => setTimeout(res, attempt * 1000));
            } else {
                console.error("All retries failed for HuggingFace. Falling back to Picsum to prevent broken images.");
                const uniqueString = Math.random().toString(36).substring(7);
                const seed = prompt.split(' ').slice(0, 2).join('-') + '-' + uniqueString;
                return `https://picsum.photos/seed/${encodeURIComponent(seed)}/1080/1080?blur=4`;
            }
        }
    }
};

module.exports = { generateImageBackground };
