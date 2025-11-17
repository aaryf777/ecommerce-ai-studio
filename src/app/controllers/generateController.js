const { generateImagesForPrompts } = require('../services/imageGenService');
const { callLLM } = require('../services/llmGatewayClient');
const { generatePrompts } = require('../services/promptService');

/**
 * Controller flow (3 steps):
 * 1) Extract tags/captions/descriptions from provided image URLs using the LLM gateway.
 * 2) Merge extracted data with productInfo and generate final prompt(s) via promptService (uses LLM gateway).
 * 3) Call the image generation service with generated prompt(s) to produce diffusion images.
 */
module.exports = async function generateController(req, reply) {
  try {
    const { images, productInfo, model_generation } = req.body;

    if (!images?.length) {
      return reply.code(400).send({ error: 'images[] is required' });
    }

    if (!productInfo) {
      return reply.code(400).send({ error: 'productInfo is required' });
    }

    if (typeof model_generation === 'undefined' || model_generation === null) {
      return reply.code(400).send({ error: 'model_generation is required' });
    }

    // Step 1: Ask LLM gateway to analyze images and return structured tags/captions/descriptions.
    // We send a small instruction to the gateway. The gateway uses FALABELLA_LLM_KEY from env.
    const analysisMessages = [
      {
        role: 'system',
        content:
          'You are an assistant that inspects product images (accessible via URLs) and returns structured JSON with tags, a short caption, and a short description for each image.',
      },
      {
        role: 'user',
        content: `Analyze the following image URLs and for each return an object with keys: url, tags (array of keywords), caption (one short sentence), description (short paragraph). Respond ONLY with a single JSON object: { images: [ ... ] } where each item is { url, tags, caption, description }.
\nImages:\n${images.join('\n')}`,
      },
    ];

    const ANALYSIS_MODEL = process.env.IMAGE_ANALYSIS_MODEL || 'openai/gpt-4o';
    console.log('[generateController] using hardcoded analysis model:', ANALYSIS_MODEL);

    const analysisResponse = await callLLM(analysisMessages, ANALYSIS_MODEL);
    const analysisText = analysisResponse?.choices?.[0]?.message?.content || analysisResponse?.text || '';
    // try to extract JSON from analysisText
    const first = analysisText.indexOf('{');
    const last = analysisText.lastIndexOf('}');
    if (first === -1 || last === -1) {
      throw new Error('LLM did not return JSON image analysis');
    }
    const jsonText = analysisText.slice(first, last + 1);
    let analysisParsed;
    try {
      analysisParsed = JSON.parse(jsonText);
    } catch (e) {
      // try forgiving parse
      const normalized = jsonText.replace(/([a-zA-Z0-9_]+)\s*:/g, '"$1":').replace(/'/g, '"');
      analysisParsed = JSON.parse(normalized);
    }

    // Step 2: merge analysis into productInfo and generate prompts via promptService
    const enrichedProductInfo = Object.assign({}, productInfo, {
      image_analysis: analysisParsed.images || [],
      model_generation,
    });

  // Ensure promptService uses the same analysis model
  enrichedProductInfo.llm_model = ANALYSIS_MODEL;
  const { parsed: promptParsed } = await generatePrompts(enrichedProductInfo);

    // The prompt service may return prompts array or a single prompt; we normalize
    const prompts = promptParsed?.prompts || (promptParsed?.prompt ? [promptParsed.prompt] : []);

    // attach prompts to productInfo for the image generation service
    const genProductInfo = Object.assign({}, productInfo, { prompts, image_analysis: enrichedProductInfo.image_analysis });

    // Step 3: Call image generation service (diffusion) with prompts and images
    const generated = await generateImagesForPrompts({ images, productInfo: genProductInfo, model_generation });

    reply.send({ success: true, prompts, images: generated });
  } catch (err) {
    reply.code(500).send({ error: err.message });
  }
};
