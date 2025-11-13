const prisma = require('../services/dbService');
const fs = require('fs');
const path = require('path');

module.exports = async function uploadController(req, reply) {
  const parts = req.parts();
  let imagePath;

  for await (const part of parts) {
    if (part.file) {
      const uploadPath = path.join('uploads', `${Date.now()}-${part.filename}`);
      await part.toFile(uploadPath);
      imagePath = uploadPath;
    }
  }

  if (!imagePath) return reply.code(400).send({ error: 'No image uploaded' });

  const product = await prisma.product.create({
    data: {
      product_id: 'PROD-' + Date.now(),
      seller_id: req.seller.id,
      seller_name: req.seller.name,
      product_name: 'Sample Product',
      seller_sku: 'SKU-' + Math.floor(Math.random() * 10000),
      tags: [],
      variants: {},
    },
  });

  const image = await prisma.productImage.create({
    data: {
      product_id: product.id,
      image_url: imagePath,
    },
  });

  reply.send({
    message: '✅ Upload successful',
    product_id: product.id,
    image_id: image.id,
  });
};
