/**
 * imageService.js
 * Generates AI product photos using Azure OpenAI DALL·E 3 and saves to ProductImage table.
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const AZURE_OPENAI_KEY = process.env.AZURE_OPENAI_KEY;
const AZURE_OPENAI_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT;
const DALL_E_DEPLOYMENT = process.env.AZURE_DALLE_DEPLOYMENT || "dalle3";

module.exports = {
  /**
   * Generates AI product images based on a text prompt and optional base image.
   * Saves generated images in database.
   * @param {string} productId - ID of the product (foreign key)
   * @param {string} prompt - The refined GPT-generated prompt.
   * @param {string} baseImageUrl - Optional base image for context.
   * @param {number} count - Number of images to generate.
   */
  async generateImages(productId, prompt, baseImageUrl = '', count = 3) {
    const results = [];

    try {
      for (let i = 0; i < count; i++) {
        const response = await axios.post(
          `${AZURE_OPENAI_ENDPOINT}/openai/deployments/${DALL_E_DEPLOYMENT}/images/generations?api-version=2024-05-01-preview`,
          {
            prompt: prompt,
            n: 1,
            size: "1024x1024"
          },
          {
            headers: {
              "api-key": AZURE_OPENAI_KEY,
              "Content-Type": "application/json"
            }
          }
        );

        const imageBase64 = response.data.data[0].b64_json;
        const imageBuffer = Buffer.from(imageBase64, 'base64');

        // Save to uploads folder
        const outputPath = path.join('uploads', `ai_gen_${Date.now()}_${i}.png`);
        fs.writeFileSync(outputPath, imageBuffer);

        console.log(`🎨 AI image generated: ${outputPath}`);

        // Save to ProductImage table
        const savedImage = await prisma.productImage.create({
          data: {
            product_id: productId,
            image_url: outputPath,
            is_ai_generated: true,
          },
        });

        results.push(savedImage);
      }

      return results;

    } catch (error) {
      console.error("Error generating AI images:", error.response?.data || error.message);
      return [];
    }
  }
};
