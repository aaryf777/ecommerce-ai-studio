// src/routes/generate-images.js
const fp = require("fastify-plugin");
const { generatePrompts } = require("../services/promptService");
const { generateImagesForPrompts } = require("./imageGenService");

const generateImage = fp(async function (fastify, opts) {
  fastify.post("/generate-images", async (request, reply) => {
    const body = request.body || {};
    const {
      imageUrl,
      title,
      category,
      subcategory,
      gender,
      material,
      color,
      description,
      sellerNotes,
      model_generation,
      llm_model
    } = body;

    if (!imageUrl || !category) {
      return reply.code(400).send({ error: "imageUrl and category are required" });
    }

    try {
      // 1) Generate prompts via LLM Gateway
      const { parsed } = await generatePrompts({
        title,
        category,
        subcategory,
        gender,
        material,
        color,
        description,
        imageUrl,
        sellerNotes,
        model_generation,
        llm_model
      });

      if (!parsed || !parsed.prompts) {
        throw new Error("Invalid prompt response from LLM");
      }

      // 2) Generate images
      const generated = await generateImagesForPrompts(parsed.prompts, {
        size: "1024x1024",
        response_format: "url"
      });

      // 3) Return the results
      return reply.send({
        context_decision: parsed.context_decision,
        reason: parsed.reason,
        prompts: parsed.prompts,
        generated_images: generated
      });
    } catch (err) {
      fastify.log.error(err);
      return reply.code(500).send({ error: err.message });
    }
  });
});

module.exports = { generateImage };