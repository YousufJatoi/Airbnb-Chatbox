// Refine endpoint using Google Gemini API (free tier)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not set' });
  }

  try {
    const { reply, instruction } = req.body || {};
    if (!reply || !instruction) {
      return res.status(400).json({ error: 'Missing reply or instruction' });
    }

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const prompt = `Rewrite this hotel-style Airbnb host reply with this adjustment: "${instruction}". Keep strict professional hotel tone and the same language as the original. Output ONLY the final ready-to-paste message — no preamble, no explanations.

Original reply:
${reply}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          maxOutputTokens: 1024,
          temperature: 0.7,
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data?.error?.message || `API returned ${response.status}`;
      return res.status(500).json({ error: errorMessage });
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      return res.status(500).json({ error: 'No reply generated. Try again.' });
    }

    return res.status(200).json({ reply: text });
  } catch (err) {
    console.error('refine error:', err);
    return res.status(500).json({ error: err.message || 'Unknown error' });
  }
}
