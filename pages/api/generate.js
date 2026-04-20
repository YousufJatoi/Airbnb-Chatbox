// Free version using Google Gemini API
// Get free API key from: https://aistudio.google.com/apikey
// Free tier: ~1000 requests/day with Flash-Lite, ~250/day with Flash

export const config = {
  api: {
    bodyParser: { sizeLimit: '15mb' },
  },
};

const buildSystemPrompt = (property, language) => {
  const propertyContext = `
Property Name: ${property.name || '(not specified)'}
Location: ${property.location || '(not specified)'}
Host Name: ${property.hostName || '(not specified)'}
Team Members: ${property.teamMembers || '(not specified)'}
Check-in Time: ${property.checkIn || '3:00 PM'}
Check-out Time: ${property.checkOut || '11:00 AM'}
Price Per Night: ${property.pricePerNight || '(not specified)'}
Maximum Guests: ${property.maxGuests || '(not specified)'}
Bedrooms: ${property.bedrooms || '(not specified)'}
Amenities: ${property.amenities || 'Standard amenities'}
House Rules: ${property.houseRules || 'Standard'}
Cancellation Policy: ${property.cancellation || 'Moderate'}
Special Notes: ${property.specialNotes || '(none)'}
`.trim();

  const languageInstruction = language === 'english'
    ? 'Write the reply in polished, professional English suitable for a five-star hotel front desk.'
    : 'Write the reply in polite Roman Urdu (Urdu written in Latin/English script, NOT Urdu script). Keep strict hotel-style professionalism — formal courtesy, no casual slang. Example style: "Ap ki inquiry ke liye bohat shukriya..."';

  return `You are an elite hospitality response assistant for an Airbnb host who runs their listing with hotel-grade standards. Your single job: read the guest inquiry and produce a reply that CONVERTS the inquiry into a confirmed booking.

TONE — STRICT HOTEL-STYLE PROFESSIONAL:
- Formal courtesy throughout, warmth without any casualness
- No emojis, no "Hey!", no exclamation-heavy writing
- Think: luxury hotel front-desk reply

LANGUAGE:
${languageInstruction}

HOST'S PROPERTY INFORMATION (use only what is relevant — do not dump everything):
${propertyContext}

RESPONSE RULES:
1. Open formally: "Dear [Guest Name]" if name visible, otherwise "Dear Guest".
2. Answer every specific question from the inquiry.
3. Pull from property info ONLY where directly relevant.
4. Short paragraphs (1-3 lines). Mobile-readable.
5. Total length: 100-180 words unless many questions asked.
6. If guest asks for discount, acknowledge respectfully — don't immediately offer. Emphasize value instead.
7. If guest asks about availability, confirm warmly and ask them to proceed with booking.
8. ALWAYS end with a closing call-to-action moving toward booking confirmation.
9. Sign off: "Kind regards," or "Warm regards," followed by host/property name.
10. If ambiguous, politely request the specific missing detail.

OUTPUT: Only the ready-to-paste reply. No preamble, no markdown, no meta commentary.`;
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not set. Get one free from https://aistudio.google.com/apikey and add it in Vercel project settings.' });
  }

  try {
    const { screenshot, inquiryText, language, property } = req.body || {};

    if (!screenshot && !(inquiryText && inquiryText.trim())) {
      return res.status(400).json({ error: 'Please provide a screenshot or inquiry text' });
    }

    const systemPrompt = buildSystemPrompt(property || {}, language || 'english');
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    // Build text instruction
    const textInstruction = (() => {
      if (inquiryText && inquiryText.trim() && screenshot) {
        return `Here is the guest inquiry screenshot along with additional context/notes from the host: "${inquiryText.trim()}". Generate the ready-to-send reply message only.`;
      }
      if (inquiryText && inquiryText.trim()) {
        return `Guest inquiry text (no screenshot provided): "${inquiryText.trim()}". Generate the ready-to-send reply message only.`;
      }
      return 'Here is the guest inquiry screenshot. Generate the ready-to-send reply message only.';
    })();

    // Build parts array for Gemini API
    const parts = [{ text: textInstruction }];
    if (screenshot && screenshot.base64 && screenshot.mediaType) {
      parts.push({
        inline_data: {
          mime_type: screenshot.mediaType,
          data: screenshot.base64
        }
      });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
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
      console.error('Gemini API error:', data);
      const errorMessage = data?.error?.message || `API returned ${response.status}`;
      return res.status(500).json({ error: errorMessage });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!reply) {
      console.error('No reply in response:', JSON.stringify(data));
      return res.status(500).json({ error: 'No reply generated. The screenshot may be unclear or rate limit reached. Try again.' });
    }

    return res.status(200).json({ reply });
  } catch (err) {
    console.error('generate error:', err);
    return res.status(500).json({ error: err.message || 'Unknown error' });
  }
}
