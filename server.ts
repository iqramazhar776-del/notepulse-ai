import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '50mb' }));

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || '' });

const meetingAnalysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'Catchy professional title for the meeting' },
    executiveSummary: { type: Type.STRING, description: 'Crisp 3-4 sentence executive summary of the meeting' },
    participants: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of meeting participants detected or inferred'
    },
    keyTopics: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Main topics discussed during the meeting'
    },
    keyDecisions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Key decisions reached during the meeting'
    },
    actionItems: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          task: { type: Type.STRING },
          assignee: { type: Type.STRING },
          priority: { type: Type.STRING, description: 'High, Medium, or Low' },
          dueDate: { type: Type.STRING, description: 'Estimated due date or timeframe' },
          completed: { type: Type.BOOLEAN }
        },
        required: ['id', 'task', 'assignee', 'priority', 'dueDate', 'completed']
      },
      description: 'Action items assigned with owners and priorities'
    },
    transcript: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          speaker: { type: Type.STRING },
          timestamp: { type: Type.STRING, description: 'e.g., 01:23' },
          text: { type: Type.STRING }
        },
        required: ['speaker', 'timestamp', 'text']
      },
      description: 'Formatted speaker-labeled dialogue transcript with timestamps'
    }
  },
  required: ['title', 'executiveSummary', 'participants', 'keyTopics', 'keyDecisions', 'actionItems', 'transcript']
};

app.post('/api/analyze-meeting', async (req, res) => {
  try {
    const { textTranscript, audioBase64, mimeType, language = 'English' } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
    }

    const contents: any[] = [];
    
    let promptText = `You are NotePulse AI, an international-grade executive meeting assistant. Analyze the provided meeting input and extract comprehensive structured meeting notes.
    CRITICAL REQUIREMENT: Output ALL text fields (title, executiveSummary, keyTopics, keyDecisions, action items tasks, transcript text, etc.) in the following language: "${language}".
    Ensure high accuracy, professional business tone, clear speaker attribution, and realistic priorities.`;

    if (audioBase64) {
      contents.push({
        inlineData: {
          data: audioBase64,
          mimeType: mimeType || 'audio/webm'
        }
      });
      promptText += `\nListen carefully to the attached audio recording, transcribe the dialogue accurately with speaker attribution and timestamps, and provide the complete structured meeting analysis in JSON format according to the schema.`;
    } else if (textTranscript) {
      promptText += `\nHere is the meeting transcript or notes:\n"""\n${textTranscript}\n"""\nAnalyze this transcript and provide the structured meeting analysis in JSON format according to the schema.`;
    } else {
      return res.status(400).json({ error: 'No audio or text transcript provided.' });
    }

    contents.push(promptText);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        responseMimeType: 'application/json',
        responseSchema: meetingAnalysisSchema,
        temperature: 0.2
      }
    });

    const textResult = response.text;
    if (!textResult) {
      throw new Error('No response generated from Gemini AI.');
    }

    const parsedData = JSON.parse(textResult);
    return res.json(parsedData);
  } catch (error: any) {
    console.error('Error in /api/analyze-meeting:', error);
    return res.status(500).json({ error: error.message || 'Failed to analyze meeting.' });
  }
});

app.post('/api/chat-meeting', async (req, res) => {
  try {
    const { transcript, notesContext, message, history = [], language = 'English' } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
    }

    const systemInstruction = `You are NotePulse AI Meeting Assistant. You are answering questions grounded in the current meeting's transcript and notes.
    Language requirement: Respond in "${language}".
    Meeting Context:
    --- NOTES & SUMMARY ---
    ${notesContext}
    --- TRANSCRIPT ---
    ${transcript}
    ---`;

    const chatHistory = history.map((h: any) => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.content }]
    }));

    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction,
        temperature: 0.3
      },
      history: chatHistory
    });

    const result = await chat.sendMessage({ message });
    return res.json({ reply: result.text });
  } catch (error: any) {
    console.error('Error in /api/chat-meeting:', error);
    return res.status(500).json({ error: error.message || 'Failed to chat with AI meeting assistant.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NotePulse AI server running at http://localhost:${PORT}`);
  });
}

startServer();
