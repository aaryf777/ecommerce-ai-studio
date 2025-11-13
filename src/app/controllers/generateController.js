const prisma = require('../services/dbService');
const gptService = require('../services/gptService');
const imageService = require('../services/imageService');
const sdService = require('../services/sdService');

module.exports = async function generateController(req, reply) {
  const { product_id, mode } = req.body;
  const product = await prisma.product.findUnique({
    where: { id: product_id },
    include: { images: true },
  });

  if (!product) return reply.code(404).send({ error: 'Product not found' });
  const baseImage = product.images[0]?.image_url;
  if (!baseImage) return reply.code(400).send({ error: 'No base image found' });

  if (mode === 'normal') {
    const bgRemoved = await sdService.removeBackground(baseImage);
    const upscaled = await sdService.upscaleImage(bgRemoved);
    return reply.send({ images: [upscaled], mode });
  }

  // Advanced mode (AI generation)
  const prompt = await gptService.generatePrompt(baseImage);
  const aiImages = await imageService.generateImages(prompt, baseImage, 3);

  for (const img of aiImages) {
    await prisma.productImage.create({
      data: {
        product_id,
        image_url: img,
        is_ai_generated: true,
      },
    });
  }

  reply.send({ prompt, images: aiImages, mode });
};
