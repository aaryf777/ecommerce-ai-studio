const prisma = require('../services/dbService');

module.exports = async function feedbackController(req, reply) {
  const { product_id, accepted = [], deleted = [] } = req.body;

  await prisma.productImage.updateMany({
    where: { id: { in: accepted } },
    data: { is_accepted: true },
  });

  await prisma.productImage.updateMany({
    where: { id: { in: deleted } },
    data: { is_deleted: true },
  });

  reply.send({ message: '✅ Feedback updated successfully' });
};
