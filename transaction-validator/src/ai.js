// All three AI calls go through our own backend, which proxies to Google's
// Gemini API. IMPORTANT: never call Gemini directly from the browser with
// your API key exposed — that leaks the key to anyone using dev tools.
// See server/index.js for the backend proxy.

// Set VITE_API_URL in your .env file (frontend) to your deployed backend URL,
// e.g. https://your-app.onrender.com/api/ai
// Falls back to localhost for local development.
const API_ENDPOINT = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/ai';

async function callAI(prompt, maxTokens = 1000) {
  const res = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, max_tokens: maxTokens }),
  });
  if (!res.ok) throw new Error('AI request failed');
  const data = await res.json();
  return data.text;
}

// AI Feature 1: Smart column mapper — auto-maps messy CSV headers
export async function aiMapColumns(headers, sampleRows, standardFields) {
  const prompt = `You are a data mapping assistant. Given these CSV headers and sample rows, map each header to the closest standard field from this list: ${standardFields.join(', ')}. If no good match exists, use "unknown".

Headers: ${JSON.stringify(headers)}
Sample rows: ${JSON.stringify(sampleRows.slice(0, 3))}

Respond with ONLY a JSON object like: {"original_header": "standard_field"}. No explanation, no markdown formatting, no code fences.`;

  try {
    const text = await callAI(prompt, 500);
    const cleaned = text.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    // Fallback: simple lowercase/underscore mapping
    const fallback = {};
    headers.forEach((h) => {
      fallback[h] = h.toLowerCase().replace(/\s+/g, '_');
    });
    return fallback;
  }
}

// AI Feature 2: Plain-English summary report after validation
export async function aiSummaryReport(stats) {
  const prompt = `You are a data quality analyst. Here is a summary of a transaction dataset validation:

Total rows: ${stats.total}
Valid rows: ${stats.valid}
Invalid rows: ${stats.invalid}
Quality score: ${stats.qualityScore}%
Top error types: ${JSON.stringify(stats.topErrors)}
Columns present: ${stats.columns.join(', ')}

Write a plain-English summary report (5-8 sentences) covering: overall data quality, the most common issues, which fields are most problematic, and 2-3 specific actionable recommendations for the data team. Be specific and professional.`;

  try {
    return await callAI(prompt, 600);
  } catch (err) {
    return `Validated ${stats.total} rows. ${stats.valid} passed (${stats.qualityScore}%). Most common issues: ${stats.topErrors.slice(0, 3).map((e) => e[0]).join(', ')}.`;
  }
}

// AI Feature 3: Auto-detect column types & suggest fixes for invalid data
export async function aiFixSuggestions(topErrors) {
  const prompt = `Given these data validation errors found in a transaction CSV: ${JSON.stringify(topErrors)}, provide specific, practical fix suggestions for each issue type. Include short code snippets (SQL or Python/pandas) where useful. Format as a numbered list. Be concise.`;

  try {
    return await callAI(prompt, 700);
  } catch (err) {
    return 'Fix suggestions are currently unavailable. Common fixes: trim whitespace, standardize phone formats by stripping non-digit characters, and re-validate date strings against the expected format.';
  }
}
