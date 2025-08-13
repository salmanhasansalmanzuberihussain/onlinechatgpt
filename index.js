import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';

const app = express();
app.use(cors());
app.use(express.json());

// Official JS SDK; we'll use the Responses API
// (You can change the model later.)
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post('/chat', async (req, res) => {
  try {
    const { userText, previousResponseId } = req.body;

    // Basic single-turn; you can thread by passing previousResponseId
    const response = await client.responses.create({
      model: 'gpt-4o-mini',   // swap to your preferred/latest text model
      input: userText,
      ...(previousResponseId ? { previous_response_id: previousResponseId } : {})
    });

    const text =
      response?.output?.[0]?.content?.[0]?.text ??
      'Sorry, I had trouble generating a reply.';

    res.json({
      text,
      responseId: response.id, // keep if you want stateful follow-ups
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'OpenAI request failed' });
  }
});

app.listen(process.env.PORT || 3001, () =>
  console.log(`API on http://localhost:${process.env.PORT || 3001}`)
);
