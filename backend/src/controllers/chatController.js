import { answerLandingQuestion } from '../services/ai/chatbot/landingBot.js';

export const landingChat = async (req, res) => {
  try {
    const reply = await answerLandingQuestion(req.body.messages);
    res.json({ reply });
  } catch (err) {
    console.error('Chat error:', err.message);
    res.status(502).json({ message: 'The assistant is unavailable right now. Please try again in a moment.' });
  }
};