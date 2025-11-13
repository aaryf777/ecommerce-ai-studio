const uploadController = require('../controllers/uploadController');
const generateController = require('../controllers/generateController');
const feedbackController = require('../controllers/feedbackController');
const { auth } = require('../services/jwtService');

module.exports = async function routes(fastify) {
    fastify.addHook('preHandler', auth);
    fastify.route({
        method: 'GET',
        url: '/',
        handler: async () => ({
            message: '🚀 E-commerce AI Backend API is up & running!',
            endpoints: {
                upload: '/api/upload',
                generate: '/api/generate',
                feedback: '/api/feedback',
            },
        }),
    });

    //  Upload Route
    fastify.route({
        method: 'POST',
        url: '/api/upload',
        handler: uploadController,
    });

    //  Generate Route 
    fastify.route({
        method: 'POST',
        url: '/api/generate',
        schema: {
            body: {
                type: 'object',
                required: ['product_id', 'mode'],
                properties: {
                    product_id: { type: 'string' },
                    mode: { type: 'string', enum: ['normal', 'advanced', 'video'] },
                },
            },
        },
        handler: generateController
    });

    //  Feedback Route
    fastify.route({
        method: 'PATCH',
        url: '/api/feedback',
        schema: {
            body: {
                type: 'object',
                required: ['product_id'],
                properties: {
                    product_id: { type: 'string' },
                    accepted: { type: 'array', items: { type: 'string' } },
                    deleted: { type: 'array', items: { type: 'string' } },
                },
            },
        },
        handler: feedbackController
    });
};
