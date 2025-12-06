import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiService {
  private genAI: GoogleGenerativeAI;
  private model: any;
  private readonly logger = new Logger(AiService.name);

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('AI_API_KEY');
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    } else {
      this.logger.warn('AI_API_KEY not found. AI features will be disabled.');
    }
  }

  async parseRfpRequest(text: string): Promise<any> {
    if (!this.model) return { error: 'AI not configured' };

    const prompt = `
      You are an AI procurement assistant. 
      Extract structured data from the following RFP request.
      Return ONLY a JSON object with the following fields:
      - title: A short summary title
      - items: Array of objects { name, quantity, specs }
      - budget: Total budget (number) or string description
      - deadline: Date string or description
      - requirements: Array of strings (other requirements like warranty, payment terms)
      
      Request: "${text}"
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const textResponse = response.text();
      return this.cleanJson(textResponse);
    } catch (error) {
      this.logger.error('Error parsing RFP', error);
      throw error;
    }
  }

  async parseProposal(emailContent: string): Promise<any> {
    if (!this.model) return { error: 'AI not configured' };

    const prompt = `
      You are an AI procurement assistant.
      Extract structured data from the following vendor proposal email.
      Return ONLY a JSON object with the following fields:
      - price: Total price offered (number)
      - timeline: Delivery timeline
      - warranty: Warranty terms
      - paymentTerms: Payment terms
      - additionalNotes: Any other important details
      
      Email Content: "${emailContent}"
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const textResponse = response.text();
      return this.cleanJson(textResponse);
    } catch (error) {
      this.logger.error('Error parsing Proposal', error);
      throw error;
    }
  }

  async compareProposals(rfp: any, proposals: any[]): Promise<any> {
    if (!this.model) return { error: 'AI not configured' };

    const prompt = `
      You are an AI procurement assistant.
      Compare the following proposals for the given RFP.
      
      RFP: ${JSON.stringify(rfp)}
      
      Proposals: ${JSON.stringify(proposals)}
      
      Return ONLY a JSON object with:
      - summary: A brief comparison summary
      - recommendation: Which vendor to choose and why
      - scores: Object mapping vendorId to a score (0-100)
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const textResponse = response.text();
      return this.cleanJson(textResponse);
    } catch (error) {
      this.logger.error('Error comparing proposals', error);
      throw error;
    }
  }

  private cleanJson(text: string): any {
    try {
      // Remove markdown code blocks if present
      const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      this.logger.error('Failed to parse JSON from AI response', text);
      return { raw: text };
    }
  }
}
