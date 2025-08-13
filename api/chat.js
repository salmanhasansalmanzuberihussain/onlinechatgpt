// chat-backend/api/chat.js
import OpenAI from 'openai';

export default async function handler(req, res) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow'); // keep crawlers away
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { userText, previousResponseId } = req.body || {};
    if (!userText) return res.status(400).json({ error: 'Missing userText' });

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const response = await client.responses.create({
      model: 'gpt-4o-mini',
      input: userText,
      ...(previousResponseId ? { previous_response_id: previousResponseId } : {})
    });

    const text = response?.output?.[0]?.content?.[0]?.text
      ?? 'Sorry, I had trouble generating a reply.';

    return res.status(200).json({ text, responseId: response.id });
  } catch (err) {
    return res.status(err.status || 500).json({
      error: err.response?.data?.error?.message || err.message || 'OpenAI request failed'
    });
  }
}
