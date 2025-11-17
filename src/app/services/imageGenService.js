const { generateAiImages }  = require("./imageGatewayClient.js");

async function generateImagesForPrompts({ images, productInfo, model_generation }) {
  const result = await generateAiImages({
    images,
    productInfo,
    model_generation
  });

  return result?.data || result;
}

module.exports = { generateImagesForPrompts };
