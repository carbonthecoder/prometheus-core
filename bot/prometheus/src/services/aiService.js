import { GoogleGenAI } from '@google/genai';
import { logger } from '../utils/logger.js';

let aiClient = null;

export const initAI = () => {
  if (!process.env.GEMINI_API_KEY) {
    logger.info('GEMINI_API_KEY not set; AI commands will use offline fallback where supported.');
    return false;
  }

  try {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    logger.info('Gemini AI client initialized.');
    return true;
  } catch (error) {
    logger.error('Failed to initialize Gemini client:', error);
    return false;
  }
};

export const generateResponse = async (
  prompt,
  systemInstruction = 'You are Prometheus, a concise and helpful Discord assistant.'
) => {
  if (!aiClient) {
    return 'AI key not configured. Add GEMINI_API_KEY on the host to enable generative replies.';
  }

  try {
    const response = await aiClient.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: prompt,
      config: { systemInstruction }
    });
    return response.text;
  } catch (error) {
    logger.error('AI Generation Error:', error);
    return 'AI service timed out or returned an error. Try again shortly.';
  }
};

export const analyzeToxicity = async (messageContent) => {
  if (!aiClient) return { isToxic: false, reason: null };

  const prompt = `Analyze this Discord message for severe toxicity, harassment, or scam intent. Return JSON {"isToxic": boolean, "reason": string|null}.\n\nMessage: "${messageContent}"`;
  try {
    const response = await aiClient.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text);
  } catch {
    return { isToxic: false, reason: null };
  }
};

export const generateChatEvent = async () => {
  if (!aiClient) return null;
  const prompt = `Generate a quick Discord chat trivia riddle or typing prompt. Return JSON {"type":"riddle"|"typing","question":string,"answer":string}.`;
  try {
    const response = await aiClient.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    return JSON.parse(response.text);
  } catch {
    return null;
  }
};

export const summarizeChannel = async (messagesArray) => {
  if (!messagesArray || messagesArray.length === 0) {
    return 'No recent messages found to summarize.';
  }

  if (!aiClient) {
    // Fast offline extractive digest when GEMINI_API_KEY is absent
    const speakers = new Map();
    const recentHighlights = [];
    for (const m of messagesArray) {
      speakers.set(m.author, (speakers.get(m.author) || 0) + 1);
      if (m.content.length >= 25 && recentHighlights.length < 4) {
        recentHighlights.push(`• **${m.author}**: ${m.content.slice(0, 110)}`);
      }
    }
    const topSpeakers = [...speakers.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => `@${name} (${count})`)
      .join(', ');

    return [
      `**Messages Analyzed** ${messagesArray.length}`,
      `**Top Contributors** ${topSpeakers || 'N/A'}`,
      recentHighlights.length ? `**Recent Highlights**\n${recentHighlights.join('\n')}` : '**Activity** Short messages only.'
    ].join('\n');
  }

  const formattedLog = messagesArray.map((m) => `[${m.author}]: ${m.content}`).join('\n');
  const prompt = `Summarize this Discord chat log in 4 concise bullet points covering main topics and decisions.\n\nLOG:\n${formattedLog}`;
  return await generateResponse(prompt);
};

export const reviewCode = async (codeSnippet) => {
  if (!aiClient) {
    return 'AI code review requires GEMINI_API_KEY on the host.';
  }
  const prompt = `Review this code snippet concisely. List bugs, edge cases, and a clean fix.\n\nCODE:\n${codeSnippet}`;
  return await generateResponse(prompt);
};

export const analyzeImage = async () => {
  return { flagged: false, isSafe: true, reason: null };
};

export const generateImage = async () => {
  return null;
};
