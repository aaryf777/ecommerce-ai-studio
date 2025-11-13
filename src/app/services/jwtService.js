const auth = async (req, reply) => {
  if (req.url === '/' || req.url === '/health') return; // public routes
  const authHeader = req.headers.authorization;
  if (!authHeader) return reply.code(401).send({ error: 'Missing token' });

  const token = authHeader.split(' ')[1];
  const seller = verifyToken(token);
  if (!seller) return reply.code(403).send({ error: 'Invalid token' });

  req.seller = seller; // Attach seller info to request
};

module.exports = {
  auth
}
