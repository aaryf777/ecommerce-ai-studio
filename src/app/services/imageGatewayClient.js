const axios = require("axios");

const IMAGE_URL = "https://llm-gateway.falabella.tech/api/v1/images/generations";
const API_KEY = process.env.FALABELLA_LLM_KEY;

const generateAiImages = async ({ images, productInfo, model_generation }) => {
  try {
    const response = await axios.post(
      IMAGE_URL,
      {
        images,
        productInfo,
        model: model_generation
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        }
      }
    );

    return response.data;
  } catch (error) {
    console.error("Image Generation Error:", error.response?.data || error.message);
    throw new Error("Failed to generate images using LLM Gateway");
  }
}

module.exports = { generateAiImages };
