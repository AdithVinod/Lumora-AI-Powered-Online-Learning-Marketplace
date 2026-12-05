import "dotenv/config";
import { GoogleGenAI } from '@google/genai';

let client;
const getClient = () => {
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not set');
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
};

export const generateReply = async ({
  systemInstruction,
  messages,
  maxOutputTokens = 800,
  temperature = 0.4,
}) => {
  const response = await getClient().models.generateContent({
    model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
    contents: messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    config: { systemInstruction, maxOutputTokens, temperature },
  });
  return response.text;
};