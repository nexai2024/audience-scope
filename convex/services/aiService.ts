import { OpenAI } from 'openai';
import Anthropic from '@anthropic-ai/sdk';

// Custom error types for better error handling
export class AIServiceError extends Error {
  constructor(
    message: string,
    public readonly provider: string,
    public readonly code: string,
    public readonly retryable: boolean = false
  ) {
    super(message);
    this.name = 'AIServiceError';
  }
}

export class AIServiceTimeoutError extends AIServiceError {
  constructor(provider: string, timeout: number) {
    super(`AI service timeout after ${timeout}ms`, provider, 'TIMEOUT', true);
    this.name = 'AIServiceTimeoutError';
  }
}

export class AIServiceRateLimitError extends AIServiceError {
  constructor(provider: string, retryAfter?: number) {
    super('AI service rate limit exceeded', provider, 'RATE_LIMIT', true);
    this.name = 'AIServiceRateLimitError';
  }
}

export class AIServiceConfigurationError extends AIServiceError {
  constructor(provider: string, message: string) {
    super(`Configuration error for ${provider}: ${message}`, provider, 'CONFIG_ERROR', false);
    this.name = 'AIServiceConfigurationError';
  }
}

export interface AIProvider {
  name: 'openai' | 'anthropic';
  model: string;
  maxTokens: number;
}

export interface AIRequest {
  prompt: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface AIResponse {
  content: string;
  tokensUsed: number;
  cost: number;
  model: string;
  provider: string;
}

export class AIService {
  private openai: OpenAI | null = null;
  private anthropic: Anthropic | null = null;
  private requestTimeout: number = 60000; // 60 seconds default
  private maxRetries: number = 3;
  private retryDelay: number = 1000; // 1 second base delay

  constructor(config?: { timeout?: number; maxRetries?: number }) {
    // Configure options
    if (config?.timeout) this.requestTimeout = config.timeout;
    if (config?.maxRetries) this.maxRetries = config.maxRetries;

    try {
      // Initialize OpenAI client if API key is available
      if (process.env.OPENAI_API_KEY) {
        this.openai = new OpenAI({
          apiKey: process.env.OPENAI_API_KEY,
          timeout: this.requestTimeout,
          maxRetries: 0, // We handle retries ourselves
        });
      }

      // Initialize Anthropic client if API key is available
      if (process.env.ANTHROPIC_API_KEY) {
        this.anthropic = new Anthropic({
          apiKey: process.env.ANTHROPIC_API_KEY,
          timeout: this.requestTimeout,
        });
      }
    } catch (error) {
      console.error('Failed to initialize AI service clients:', error);
      throw new AIServiceConfigurationError('system', 'Failed to initialize AI clients');
    }
  }

  private calculateCost(provider: string, model: string, tokensUsed: number): number {
    // Cost calculation per 1M tokens (approximate rates)
    const rates: Record<string, Record<string, number>> = {
      openai: {
        'gpt-4': 0.03,    // $0.03 per 1K tokens
        'gpt-4-turbo': 0.01,
        'gpt-3.5-turbo': 0.0015,
      },
      anthropic: {
        'claude-3-opus': 0.015,
        'claude-3-sonnet': 0.003,
        'claude-3-haiku': 0.00025,
      },
    };

    const providerRates = rates[provider];
    if (!providerRates || !providerRates[model]) {
      return 0; // Unknown rate, default to 0
    }

    return (tokensUsed / 1000) * providerRates[model];
  }

  async generateText(request: AIRequest, provider: AIProvider): Promise<AIResponse> {
    const startTime = Date.now();
    let lastError: Error | null = null;

    // Validate inputs
    this.validateRequest(request, provider);

    // Retry logic with exponential backoff
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        let response: AIResponse;

        switch (provider.name) {
          case 'openai':
            response = await this.generateOpenAI(request, provider);
            break;
          case 'anthropic':
            response = await this.generateAnthropic(request, provider);
            break;
          default:
            throw new AIServiceConfigurationError(provider.name, `Unsupported provider: ${provider.name}`);
        }

        const responseTime = Date.now() - startTime;
        console.log(`AI Request completed in ${responseTime}ms using ${provider.name}/${provider.model} (attempt ${attempt}/${this.maxRetries})`);

        return response;

      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error occurred');

        // Don't retry certain error types
        if (error instanceof AIServiceConfigurationError) {
          throw error; // Configuration errors are not retryable
        }

        if (error instanceof AIServiceRateLimitError) {
          // For rate limiting, wait longer before retrying
          const waitTime = Math.min(this.retryDelay * Math.pow(2, attempt - 1) * 3, 30000);
          console.log(`Rate limit hit, waiting ${waitTime}ms before retry ${attempt}/${this.maxRetries}`);
          await this.sleep(waitTime);
          continue;
        }

        // For other errors, use exponential backoff
        if (attempt < this.maxRetries) {
          const waitTime = this.retryDelay * Math.pow(2, attempt - 1);
          console.log(`AI request failed, retrying in ${waitTime}ms (attempt ${attempt}/${this.maxRetries}):`, error);
          await this.sleep(waitTime);
        }
      }
    }

    // All retries exhausted
    const responseTime = Date.now() - startTime;
    console.error(`AI Service failed after ${this.maxRetries} attempts in ${responseTime}ms:`, lastError);

    if (lastError instanceof AIServiceError) {
      throw lastError;
    }

    throw new AIServiceError(
      provider.name,
      `AI service failed after ${this.maxRetries} attempts: ${lastError?.message || 'Unknown error'}`,
      'MAX_RETRIES_EXCEEDED',
      false
    );
  }

  private validateRequest(request: AIRequest, provider: AIProvider): void {
    if (!request.prompt || request.prompt.trim().length === 0) {
      throw new AIServiceConfigurationError(provider.name, 'Prompt cannot be empty');
    }

    if (request.prompt.length > 50000) {
      throw new AIServiceConfigurationError(provider.name, 'Prompt too long (max 50,000 characters)');
    }

    if (!this.openai && provider.name === 'openai') {
      throw new AIServiceConfigurationError('openai', 'OpenAI client not initialized. Check OPENAI_API_KEY environment variable.');
    }

    if (!this.anthropic && provider.name === 'anthropic') {
      throw new AIServiceConfigurationError('anthropic', 'Anthropic client not initialized. Check ANTHROPIC_API_KEY environment variable.');
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private async generateOpenAI(request: AIRequest, provider: AIProvider): Promise<AIResponse> {
    if (!this.openai) {
      throw new AIServiceConfigurationError('openai', 'OpenAI client not initialized');
    }

    try {
      const completion = await Promise.race([
        this.openai.chat.completions.create({
          model: provider.model,
          messages: [
            ...(request.systemPrompt ? [{ role: 'system' as const, content: request.systemPrompt }] : []),
            { role: 'user' as const, content: request.prompt },
          ],
          max_tokens: request.maxTokens || provider.maxTokens,
          temperature: request.temperature || 0.7,
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new AIServiceTimeoutError('openai', this.requestTimeout)), this.requestTimeout)
        ),
      ]);

      const content = (completion as any).choices[0]?.message?.content || '';
      if (!content) {
        throw new AIServiceError('openai', 'Empty response from OpenAI', 'EMPTY_RESPONSE', true);
      }

      const tokensUsed = (completion as any).usage?.total_tokens || 0;

      return {
        content,
        tokensUsed,
        cost: this.calculateCost('openai', provider.model, tokensUsed),
        model: provider.model,
        provider: 'openai',
      };

    } catch (error) {
      if (error instanceof AIServiceError) {
        throw error;
      }

      // Handle OpenAI-specific errors
      if (error instanceof Error) {
        if (error.message.includes('rate limit')) {
          throw new AIServiceRateLimitError('openai');
        }
        if (error.message.includes('timeout')) {
          throw new AIServiceTimeoutError('openai', this.requestTimeout);
        }
        if (error.message.includes('invalid_api_key')) {
          throw new AIServiceConfigurationError('openai', 'Invalid API key');
        }
        if (error.message.includes('insufficient_quota')) {
          throw new AIServiceConfigurationError('openai', 'Insufficient API quota');
        }
        if (error.message.includes('model_not_found')) {
          throw new AIServiceConfigurationError('openai', `Model ${provider.model} not found`);
        }
        if (error.message.includes('context_length_exceeded')) {
          throw new AIServiceConfigurationError('openai', 'Prompt too long for model context');
        }
      }

      throw new AIServiceError('openai', `OpenAI API error: ${error instanceof Error ? error.message : 'Unknown error'}`, 'API_ERROR', true);
    }
  }

  private async generateAnthropic(request: AIRequest, provider: AIProvider): Promise<AIResponse> {
    if (!this.anthropic) {
      throw new AIServiceConfigurationError('anthropic', 'Anthropic client not initialized');
    }

    try {
      const message = await Promise.race([
        this.anthropic.messages.create({
          model: provider.model,
          max_tokens: request.maxTokens || provider.maxTokens,
          temperature: request.temperature || 0.7,
          system: request.systemPrompt,
          messages: [
            { role: 'user' as const, content: request.prompt },
          ],
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new AIServiceTimeoutError('anthropic', this.requestTimeout)), this.requestTimeout)
        ),
      ]);

      const content = (message as any).content[0]?.type === 'text' ? (message as any).content[0].text : '';
      if (!content) {
        throw new AIServiceError('anthropic', 'Empty response from Anthropic', 'EMPTY_RESPONSE', true);
      }

      const tokensUsed = (message as any).usage?.input_tokens + (message as any).usage?.output_tokens || 0;

      return {
        content,
        tokensUsed,
        cost: this.calculateCost('anthropic', provider.model, tokensUsed),
        model: provider.model,
        provider: 'anthropic',
      };

    } catch (error) {
      if (error instanceof AIServiceError) {
        throw error;
      }

      // Handle Anthropic-specific errors
      if (error instanceof Error) {
        if (error.message.includes('rate_limit')) {
          throw new AIServiceRateLimitError('anthropic');
        }
        if (error.message.includes('timeout')) {
          throw new AIServiceTimeoutError('anthropic', this.requestTimeout);
        }
        if (error.message.includes('authentication')) {
          throw new AIServiceConfigurationError('anthropic', 'Invalid API key');
        }
        if (error.message.includes('quota')) {
          throw new AIServiceConfigurationError('anthropic', 'Insufficient API quota');
        }
        if (error.message.includes('model_not_found')) {
          throw new AIServiceConfigurationError('anthropic', `Model ${provider.model} not found`);
        }
        if (error.message.includes('context_length_exceeded')) {
          throw new AIServiceConfigurationError('anthropic', 'Prompt too long for model context');
        }
      }

      throw new AIServiceError('anthropic', `Anthropic API error: ${error instanceof Error ? error.message : 'Unknown error'}`, 'API_ERROR', true);
    }
  }

  // Product Analysis Prompts
  async analyzeProduct(description: string, provider: AIProvider): Promise<AIResponse> {
    const systemPrompt = `You are a product analysis expert specializing in market research and user analysis.
Analyze the given product description and provide comprehensive insights including:
1. Product category and industry
2. Target market demographics
3. Key features and value proposition
4. Competitive landscape and market position
5. Recommended user personas to target

Respond in JSON format with the following structure:
{
  "category": "string",
  "targetMarket": "string",
  "keyFeatures": ["string"],
  "competitionLevel": "low|medium|high",
  "summary": "string",
  "recommendedApproach": "string",
  "estimatedMarketSize": "string",
  "competitiveAdvantages": ["string"]
}`;

    return this.generateText({ prompt: description, systemPrompt }, provider);
  }

  // Persona Generation Prompts
  async generatePersonas(productAnalysis: any, provider: AIProvider, count: number = 3): Promise<AIResponse> {
    const systemPrompt = `You are a user persona expert. Based on the product analysis provided, generate ${count} detailed user personas.

Each persona should include:
- Name and basic demographics (age, gender, location, income, education, occupation)
- Interests and hobbies
- Pain points related to the product category
- Goals and aspirations
- Behavioral patterns and psychographics
- Relevance score (0-100) for this product

Respond in JSON format with an array of personas following this structure:
{
  "personas": [
    {
      "name": "string",
      "demographics": {
        "age": "string",
        "gender": "string",
        "location": "string",
        "income": "string",
        "education": "string",
        "occupation": "string"
      },
      "interests": ["string"],
      "painPoints": ["string"],
      "goals": ["string"],
      "behaviors": ["string"],
      "psychographics": {
        "values": ["string"],
        "lifestyle": "string",
        "personalityTraits": ["string"]
      },
      "relevanceScore": number
    }
  ]
}`;

    const prompt = `Product Analysis:\n${JSON.stringify(productAnalysis, null, 2)}`;
    return this.generateText({ prompt, systemPrompt }, provider);
  }

  // Community Search Prompts
  async generateCommunityKeywords(productAnalysis: any, personas: any[], provider: AIProvider): Promise<AIResponse> {
    const systemPrompt = `You are a community research expert. Based on the product analysis and target personas, generate relevant keywords and search terms for finding online communities.

Focus on:
- Problems and pain points the target audience might discuss
- Features and benefits they would be interested in
- Industry-specific terminology and jargon
- Alternative solutions and competitors they might mention

Respond in JSON format:
{
  "keywords": ["string"],
  "searchTerms": ["string"],
  "communityTypes": ["string"],
  "platforms": ["reddit", "facebook", "linkedin", "discord", "twitter"]
}`;

    const prompt = `Product Analysis:\n${JSON.stringify(productAnalysis, null, 2)}\n\nTarget Personas:\n${JSON.stringify(personas, null, 2)}`;
    return this.generateText({ prompt, systemPrompt }, provider);
  }

  // Content Analysis Prompts
  async analyzeContent(postContent: string, productAnalysis: any, provider: AIProvider): Promise<AIResponse> {
    const systemPrompt = `You are a content analysis expert specializing in identifying user needs and opportunities.

Analyze the given post content and determine:
1. Sentiment (problem_pain_point, feature_request, recommendation, complaint, neutral)
2. Sentiment score (-1 to 1)
3. Relevance score to the product (0 to 1)
4. Opportunity score for business potential (0 to 1)
5. Key pain points or needs expressed
6. Extract relevant keywords

Respond in JSON format:
{
  "sentiment": "string",
  "sentimentScore": number,
  "relevanceScore": number,
  "opportunityScore": number,
  "painPoints": ["string"],
  "keywords": ["string"],
  "tags": ["string"],
  "summary": "string"
}`;

    const prompt = `Post Content:\n${postContent}\n\nProduct Context:\n${JSON.stringify(productAnalysis, null, 2)}`;
    return this.generateText({ prompt, systemPrompt }, provider);
  }

  // Helper method to get default provider
  getDefaultProvider(): AIProvider {
    // Check which providers are available and return a default
    if (this.openai) {
      return {
        name: 'openai',
        model: process.env.AI_MODEL || 'gpt-4',
        maxTokens: parseInt(process.env.AI_MAX_TOKENS || '2000'),
      };
    } else if (this.anthropic) {
      return {
        name: 'anthropic',
        model: 'claude-3-sonnet',
        maxTokens: parseInt(process.env.AI_MAX_TOKENS || '2000'),
      };
    } else {
      throw new Error('No AI provider available. Please configure OPENAI_API_KEY or ANTHROPIC_API_KEY');
    }
  }

  // Method to check if service is available
  isAvailable(): boolean {
    return !!(this.openai || this.anthropic);
  }

  // Method to get available providers
  getAvailableProviders(): string[] {
    const providers = [];
    if (this.openai) providers.push('openai');
    if (this.anthropic) providers.push('anthropic');
    return providers;
  }
}