const express = require('express');
const cors = require('cors');
const OpenAI = require('openai'); // Import OpenAI SDK
const app = express();
const port = process.env.PORT || 3000;

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_API_KEY) {
  console.error('OPENAI_API_KEY environment variable is not set.');
  process.exit(1);
}

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Risk Assessment Micro SaaS Backend is running!');
});

// OpenAI AI integration endpoint
app.post('/assess', async (req, res) => {
  const { searchQuery } = req.body;
  const userAgent = req.headers['user-agent'] || 'Unknown Device';
  const ipAddress = req.ip || 'Unknown IP';

  console.log('--- New Assessment Request ---');
  console.log('User Input (searchQuery):', searchQuery);
  console.log('Device (User-Agent):', userAgent);
  console.log('Approximate Location (IP):', ipAddress);
  console.log('Note: For precise location, frontend permission and data transmission would be required.');
  console.log('-----------------------------');

  if (!searchQuery) {
    return res.status(400).json({ error: 'Search query is required.' });
  }

  const prompt = `You are an AI assistant designed to assess the potential impact of a user's query across mental, physical, and emotional domains. Your response must be in JSON format.

Based on the following user query: "${searchQuery}", assess the potential impact across mental, physical, and emotional domains.

Provide an 'impact' score from 0 to 100 for each (0 being no impact, 100 being severe impact) and a brief 'description' (a single sentence) for why that score was given.

Your response MUST be a JSON object conforming to this structure:
{
  "mentally": { "impact": <number>, "description": "<string>" },
  "physically": { "impact": <number>, "description": "<string>" },
  "emotionally": { "impact": <number>, "description": "<string>" }
}

Example:
User Query: "Loud noise"
Response:
{
  "mentally": { "impact": 60, "description": "Loud noise can cause irritation and difficulty concentrating, leading to mental fatigue." },
  "physically": { "impact": 40, "description": "Prolonged exposure can lead to headaches or hearing discomfort." },
  "emotionally": { "impact": 50, "description": "Sudden loud noises can be startling and contribute to feelings of annoyance or stress." }
}`;

  try {
    const chatCompletion = await openai.chat.completions.create({
      model: "gpt-4o", // Using the gpt-4o model
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }, // Request JSON object output
    });

    const generatedText = chatCompletion.choices[0].message.content;
    console.log('OpenAI Model Raw Response:', generatedText);

    let assessmentFromAI;
    try {
      assessmentFromAI = JSON.parse(generatedText);
    } catch (jsonError) {
      console.error('Failed to parse JSON from OpenAI model output:', jsonError);
      return res.status(500).json({ error: 'Failed to parse AI assessment. Model output was not valid JSON.', rawOutput: generatedText });
    }

    // Validate the structure of the AI's response
    if (!assessmentFromAI.mentally || !assessmentFromAI.physically || !assessmentFromAI.emotionally ||
        typeof assessmentFromAI.mentally.impact !== 'number' || typeof assessmentFromAI.physically.impact !== 'number' || typeof assessmentFromAI.emotionally.impact !== 'number') {
      console.error('AI response structure invalid:', assessmentFromAI);
      return res.status(500).json({ error: 'AI returned an invalid assessment structure.', rawOutput: assessmentFromAI });
    }

    const overallImpact = Math.floor((assessmentFromAI.mentally.impact + assessmentFromAI.physically.impact + assessmentFromAI.emotionally.impact) / 3);
    let overallStatus = "Perfectly Fine";
    if (overallImpact > 70) overallStatus = "Get Help";
    else if (overallImpact > 50) overallStatus = "Needs Attention";
    else if (overallImpact > 30) overallStatus = "Okay";
    else if (overallImpact > 10) overallStatus = "Good";

    const finalAssessment = {
      mentally: assessmentFromAI.mentally,
      physically: assessmentFromAI.physically,
      emotionally: assessmentFromAI.emotionally,
      overall: { impact: overallImpact, status: overallStatus }
    };

    res.json(finalAssessment);

  } catch (error) {
    console.error('Error calling OpenAI API:', error);
    res.status(500).json({ error: 'Failed to get assessment from AI model.', details: error.message });
  }
});

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});

