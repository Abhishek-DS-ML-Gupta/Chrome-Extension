import axios from 'axios';
import { AnalysisResult, WebsiteData } from '@/types/index';
import { apiKeyService } from './storage';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

interface GroqError {
  message: string;
  type: string;
}

export interface GroqResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  error?: GroqError;
}

function parseAnalysisContent(content: string): AnalysisResult {
  const sections = {
    summary: '',
    navigationQuality: '',
    userJourney: '',
    suggestions: '',
  };

  const summaryMatch = content.match(
    /##?\s*Website Summary\s*\n([\s\S]*?)(?=##|$)/i
  );
  const navMatch = content.match(
    /##?\s*Navigation Quality\s*\n([\s\S]*?)(?=##|$)/i
  );
  const journeyMatch = content.match(
    /##?\s*User Journey\s*\n([\s\S]*?)(?=##|$)/i
  );
  const suggestionsMatch = content.match(
    /##?\s*Improvement Suggestions\s*\n([\s\S]*?)(?=##|$)/i
  );

  sections.summary = summaryMatch?.[1]?.trim() || content.slice(0, 300);
  sections.navigationQuality =
    navMatch?.[1]?.trim() || 'Navigation analysis pending';
  sections.userJourney = journeyMatch?.[1]?.trim() || 'User journey analysis pending';
  sections.suggestions =
    suggestionsMatch?.[1]?.trim() || 'Suggestions pending';

  return sections;
}

export const groqService = {
  async analyzeWebsite(websiteData: WebsiteData): Promise<AnalysisResult> {
    const apiKey = await apiKeyService.getApiKey();

    if (!apiKey) {
      throw new Error('Groq API key not configured. Please add it in Settings.');
    }

    const systemPrompt =
      'You are a website architecture expert. Analyze the navigation structure, identify strengths, weaknesses, and suggest improvements. Return concise markdown with sections: Website Summary, Navigation Quality, User Journey, Improvement Suggestions.';

    const userPrompt = `
Analyze this website structure:
- Title: ${websiteData.pageTitle}
- URL: ${websiteData.url}
- Meta: ${websiteData.metaDescription}
- H1 Tags: ${websiteData.h1.join(', ')}
- H2 Tags: ${websiteData.h2.join(', ')}
- Navigation Links: ${websiteData.navigationLinks.map((l) => l.title).join(', ')}
- Footer Links: ${websiteData.footerLinks.map((l) => l.title).join(', ')}
- Internal Links: ${websiteData.internalLinks.length} pages
- External Links: ${websiteData.externalLinks.length} links
    `.trim();

    try {
      const response = await axios.post<GroqResponse>(
        GROQ_API_URL,
        {
          model: MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.7,
          max_tokens: 1500,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.error) {
        throw new Error(
          `Groq API Error: ${response.data.error.message}`
        );
      }

      const content = response.data.choices[0]?.message?.content || '';
      return parseAnalysisContent(content);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          throw new Error('Invalid Groq API key');
        }
        if (error.response?.status === 429) {
          throw new Error('Rate limit reached. Please wait before analyzing again.');
        }
        if (error.code === 'ECONNABORTED') {
          throw new Error('Request timeout. Please try again.');
        }
      }

      throw error instanceof Error
        ? error
        : new Error('Failed to analyze website');
    }
  },

  async validateApiKey(apiKey: string): Promise<boolean> {
    try {
      const response = await axios.post<GroqResponse>(
        GROQ_API_URL,
        {
          model: MODEL,
          messages: [
            {
              role: 'user',
              content: 'Say "OK" in one word.',
            },
          ],
          max_tokens: 1,
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 5000,
        }
      );

      return !response.data.error;
    } catch {
      return false;
    }
  },
};
