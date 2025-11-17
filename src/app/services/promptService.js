// src/services/promptService.js
const { buildMessages } = require("../constants/promptTemplate");
const { callLLM } = require("./llmGatewayClient");

/**
 * Generate structured prompts using LLM gateway
 * productInfo: object with title, category, gender, description, imageUrl, sellerNotes, model_generation (boolean)
 */
async function generatePrompts(productInfo) {
  const messages = buildMessages(productInfo);

  if (!productInfo.model_generation) {
    messages.push({
      role: "user",
      content:
        "Note: model_generation is false. Force context_decision to 'studio' and generate only studio-style prompts."
    });
  }

  const llmResponse = await callLLM(messages, "openai/gpt-4o");

  // LLM Gateway response structure might differ — adjust accordingly
  // For example: { choices: [ { message: { content: "..." } } ] }
  const message = llmResponse.choices?.[0]?.message?.content;
  if (!message) {
    throw new Error("No response message from LLM Gateway");
  }

  // Clean up message into JSON
  let jsonText = message.trim();
  const first = jsonText.indexOf("{");
  const last = jsonText.lastIndexOf("}");
  if (first === -1 || last === -1) {
    throw new Error("LLM response does not contain JSON");
  }
  jsonText = jsonText.slice(first, last + 1);

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch (e) {
    // Try a more forgiving parse if needed
    const normalized = jsonText
      .replace(/([a-zA-Z0-9_]+)\s*:/g, '"$1":')
      .replace(/'/g, '"');
    try {
      parsed = JSON.parse(normalized);
    } catch (err) {
      throw new Error("Failed to parse JSON from LLM: " + err.message + " original: " + jsonText);
    }
  }

  return { parsed, raw: llmResponse, message };
}

module.exports = { generatePrompts };
