import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../../config/index.js';
import { InternalServerError } from '../../errors/AppError.js';

let genAI: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!config.gemini.apiKey) {
    throw new InternalServerError('Gemini API key is not configured');
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  }
  return genAI;
}

const DEFAULT_MODEL = 'gemini-1.5-flash';
const ESSAY_MODEL = 'gemini-1.5-pro';

export interface EssayFeedbackInput {
  prompt: string;
  content: string;
  wordLimit?: number;
}

export interface InterviewPrepInput {
  schoolName: string;
  applicationSummary: string;
  essayThemes?: string[];
}

export const geminiService = {
  async generateEssayFeedback(input: EssayFeedbackInput): Promise<string> {
    const client = getClient();
    const model = client.getGenerativeModel({ model: ESSAY_MODEL });
    const wordInfo = input.wordLimit ? ` Word limit: ${input.wordLimit}.` : '';
    const prompt = `You are an expert MBA admissions consultant. Review this essay.

Essay prompt: ${input.prompt}
${wordInfo}

Student's essay:
${input.content}

Provide constructive feedback in the following format:
1. **Strengths** - What works well
2. **Areas for Improvement** - Specific, actionable suggestions
3. **Tone & Clarity** - Brief note on voice and readability
4. **Suggested Edits** - 2-3 concrete rewrites for weak sentences if any

Keep the response under 500 words and actionable.`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    if (!text) {
      throw new InternalServerError('Empty response from Gemini');
    }
    return text;
  },

  async generateInterviewPrep(input: InterviewPrepInput): Promise<string> {
    const client = getClient();
    const model = client.getGenerativeModel({ model: DEFAULT_MODEL });
    const essayThemes = input.essayThemes?.length
      ? `Key themes from their essays: ${input.essayThemes.join(', ')}`
      : '';
    const prompt = `You are an expert MBA interview coach. Generate a concise interview preparation summary for a candidate applying to ${input.schoolName}.

Application context:
${input.applicationSummary}
${essayThemes}

Provide:
1. **Likely Questions** - 5-7 questions this school often asks
2. **STAR Story Prep** - Suggest 2-3 story angles they should prepare
3. **School-Specific Tips** - What this school values in interviews
4. **Quick Do's and Don'ts**

Keep under 600 words.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    if (!text) {
      throw new InternalServerError('Empty response from Gemini');
    }
    return text;
  },

  async generateContent(prompt: string, modelName: string = DEFAULT_MODEL): Promise<string> {
    const client = getClient();
    const model = client.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    if (!text) {
      throw new InternalServerError('Empty response from Gemini');
    }
    return text;
  },
};
