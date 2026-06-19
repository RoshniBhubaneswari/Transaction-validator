// Express backend that proxies requests to the Google Gemini API.
// Keeps your API key safe on the server instead of exposing it in the browser.
//
// Setup:
//   1. cd server
//   2. npm install
//   3. Create a .env file with: GEMINI_API_KEY=your_key_here
//   4. npm start
//
// Deploy this folder to Render / Railway / Fly.io as a separate service.

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const PORT = process.env.PORT || 5000;
const API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = 'gemini-2.0-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

app.post('/api/ai', async (req, res) => {
  const { prompt, max_tokens = 1000 } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Missing prompt' });
  }
  if (!API_KEY) {
    return res.status(500).json({ error: 'Server missing GEMINI_API_KEY' });
  }

  try {
    const response = await fetch(`${GEMINI_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: max_tokens,
          temperature: 0.4,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: errText });
    }

    const data = await response.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('\n') || '';

    if (!text) {
      return res.status(502).json({ error: 'Empty response from Gemini' });
    }

    res.json({ text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to reach Gemini API' });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
