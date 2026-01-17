const axios = require('axios'); // Import axios
require('dotenv').config(); // For loading environment variables

async function listModels() {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  if (!GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY environment variable is not set.');
    process.exit(1);
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`;

  try {
    const response = await axios.get(url);
    const models = response.data.models;

    console.log('Available Gemini Models:');
    for (const model of models) {
      console.log(`- ${model.name}`);
      console.log(`  Description: ${model.description}`);
      console.log(`  Supported Generative Methods: ${model.supportedGenerativeMethods ? model.supportedGenerativeMethods.join(', ') : 'None'}`);
      console.log('---');
    }
  } catch (error) {
    console.error('Error listing models:', error.response ? error.response.data : error.message);
  }
}

listModels();
