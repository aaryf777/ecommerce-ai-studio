/**
 * gptService.js
 * Handles AI text generation using Azure OpenAI GPT models.
 */

const axios = require('axios');

const AZURE_OPENAI_KEY = process.env.AZURE_OPENAI_KEY;
const AZURE_OPENAI_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT;
const GPT_DEPLOYMENT = process.env.AZURE_GPT_DEPLOYMENT || "gpt-4o-mini";

module.exports = {
  /**
   * Generates a natural language prompt from product context or image info.
   * @param {string} baseImageUrl - The uploaded image URL or name.
   * @param {string} sellerComment - Optional manual seller input.
   */
  async generatePrompt(baseImageUrl, sellerComment = '') {
    try {
      const inputPrompt = `
      You are an AI assistant that helps e-commerce sellers generate
      realistic photos of their products. Based on the product image and optional comment,
      describe how to generate an ideal e-commerce product photo.
      Product Image: ${baseImageUrl}
      Seller Comment: ${sellerComment || 'None'}
      
      Return a short, specific and creative prompt suitable for a text-to-image model.
      `;

      const response = await axios.post(
        `${AZURE_OPENAI_ENDPOINT}/openai/deployments/${GPT_DEPLOYMENT}/chat/completions?api-version=2024-05-01-preview`,
        {
          messages: [
            { role: "system", content: "You are a professional product image prompt generator." },
            { role: "user", content: inputPrompt },
          ],
          max_tokens: 200,
          temperature: 0.8,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "api-key": AZURE_OPENAI_KEY,
          },
        }
      );

      const promptText = response.data.choices[0].message.content.trim();
      console.log("🧠 Generated Prompt:", promptText);
      return promptText;

    } catch (error) {
      console.error(" Error generating GPT prompt:", error.response?.data || error.message);
      return "High-quality product photo, e-commerce ready.";
    }
  }
};

