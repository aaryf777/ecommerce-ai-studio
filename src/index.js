require('dotenv').config();
const Fastify = require('fastify');
const cors = require('@fastify/cors');
const multipart = require('fastify-multipart');
const routes = require('./app/routes/index');

const fastify = Fastify({ logger: true });

fastify.register(cors, { origin: true });
fastify.register(multipart);
fastify.register(routes);

const start = async () => {
  try {
    await fastify.listen({ port: 5000, host: '0.0.0.0' });
    console.log('🚀 Fastify API running on http://localhost:5000');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
