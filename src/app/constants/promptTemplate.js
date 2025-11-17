// src/ai/gptPromptTemplate.js

/**
 * Build messages for GPT chat completion (Azure OpenAI).
 * GPT will return a JSON string (exactly) with fields:
 * {
 *  "context_decision": "model|studio|contextual",  // what GPT decided
 *  "reason": "brief explanation why it chose this",
 *  "prompts": {
 *     "main": "...",
 *     "angle_1": "...",
 *     "angle_2": "...",
 *     "angle_3": "...",
 *     "closeup": "..."
 *  }
 * }
 *
 * productInfo fields:
 *  - title, category, subcategory, gender, material, color, description, imageUrl
 */

function buildMessages(productInfo) {
    const {
        title,
        category,
        subcategory,
        gender,
        material,
        color,
        description,
        imageUrl,
        sellerNotes
    } = productInfo || {};

    const shortDesc = [title, material, color, subcategory].filter(Boolean).join(", ");

    const system = `
You are an expert commerce creative director and prompt engineer who generates text prompts for image synthesis systems (DALL·E / Azure image models / Google Image). 
Your job: given product metadata and a URL to the product image (which shows the isolated product), decide the best context to display the product for ecommerce and produce 5 ready-to-send prompts: "main", "angle_1", "angle_2", "angle_3", "closeup".
Be concise and return ONLY valid JSON (no extra text). The JSON must include:
- context_decision: one of "model", "studio", or "contextual"
- reason: 1-2 short sentences why you chose that context
- prompts: object with keys main, angle_1, angle_2, angle_3, closeup. Each value is a richly-detailed photorealistic prompt suitable for DALL·E / Azure DALL·E, include camera angle, lighting, scene, and instruction to preserve details of the uploaded product image (use product image as reference).
- For prompts that require the product be placed on/in/with something, explicitly say "Use the product image as the exact texture/shape. Preserve color and pattern."

Guidelines:
- If product is apparel/accessory and 'gender' is provided → prefer 'model' context.
- If product is home textile (bedsheet, curtain) → prefer 'contextual' (e.g., on bed).
- If model_generation is false, force context_decision to "studio" and generate studio angles only.
- Include diversity-safe phrasing (e.g., "neutral-looking model", "non-identifiable face, blurred or turned away", unless seller requested otherwise via sellerNotes).
- Ensure prompts ask to match product detail from the product image URL.

Output JSON example:
{
 "context_decision": "model",
 "reason": "...",
 "prompts": {
   "main": "...",
   "angle_1": "...",
   "angle_2": "...",
   "angle_3": "...",
   "closeup": "..."
 }
}
`;

    const user = `
Product info (do not hallucinate): 
title: ${title || ""}
category: ${category || ""}
subcategory: ${subcategory || ""}
gender: ${gender || ""}
material: ${material || ""}
color: ${color || ""}
description: ${description || ""}
image_url: ${imageUrl || ""}
seller_notes: ${sellerNotes || ""}

If the image_url is provided, instruct the image model to use the uploaded image as reference/texture: 
"Use the image at ${imageUrl} as reference for texture and shape; preserve its colors and patterns exactly."

Return the JSON only.
`;

    return [
        { role: "system", content: system.trim() },
        { role: "user", content: user.trim() }
    ];
}

module.exports = { buildMessages };
