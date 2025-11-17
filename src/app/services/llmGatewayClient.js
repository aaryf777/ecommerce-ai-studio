const axios = require('axios');

const GATEWAY_URL = 'https://llm-gateway.falabella.tech';
const API_KEY = process.env.FALABELLA_LLM_KEY;

async function callLLM(messages, model = 'openai/gpt-4o') {
  try {
    const response = await axios.post(
      GATEWAY_URL,
      {
        model,
        messages,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_KEY}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('LLM Gateway Error:', (error.response && error.response.data) || error.message);
    throw new Error('Failed to call LLM Gateway');
  }
}

module.exports = { callLLM };
