import { v } from "convex/values";
import { mutation, action } from "../_generated/server";
import { api } from "../_generated/api";
import { AIService, AIProvider } from "../services/aiService";

// Product Analysis
export const analyzeProduct = action({
  args: {
    projectId: v.id("projects"),
    description: v.string(),
    provider: v.optional(v.object({
      name: v.string(),
      model: v.string(),
      maxTokens: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    // Get user and verify project ownership
    const user = await ctx.runQuery(api.myFunctions.getCurrentUser);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const project = await ctx.runQuery(api.myFunctions.getProject, {
      projectId: args.projectId,
    });
    if (!project) {
      throw new Error("Project not found or access denied");
    }

    // Initialize AI service
    const aiService = new AIService();
    if (!aiService.isAvailable()) {
      throw new Error("AI service not available. Please configure API keys.");
    }

    // Get provider (use provided or default)
    const provider: AIProvider = args.provider
      ? args.provider as AIProvider
      : aiService.getDefaultProvider();

    // Check user's quota
    const settings = await ctx.runQuery(api.myFunctions.getUserSettings);
    if (settings?.quotas?.dailyAiRequests) {
      // TODO: Implement quota checking logic
      console.log("Checking user quota...");
    }

    try {
      // Create analysis record
      const analysisId = await ctx.runMutation(api.functions.analyses.createAnalysis, {
        projectId: args.projectId,
        type: "product_analysis",
        title: "Product Analysis",
        summary: "Processing...",
        aiModel: `${provider.name}/${provider.model}`,
        tokensUsed: 0,
        cost: 0,
        status: "processing",
      });

      // Perform AI analysis
      const aiResponse = await aiService.analyzeProduct(args.description, provider);

      // Parse AI response
      let analysisResult;
      try {
        analysisResult = JSON.parse(aiResponse.content);
      } catch (parseError) {
        throw new Error("Failed to parse AI response");
      }

      // Update project with analysis results
      await ctx.runMutation(api.functions.projects.updateProjectAnalysis, {
        projectId: args.projectId,
        analysis: analysisResult,
        status: "analyzed",
      });

      // Update analysis record
      await ctx.runMutation(api.functions.analyses.updateAnalysis, {
        analysisId,
        summary: analysisResult.summary || "Product analysis completed",
        details: {
          insights: [
            `Category: ${analysisResult.category}`,
            `Target Market: ${analysisResult.targetMarket}`,
            `Competition: ${analysisResult.competitionLevel}`,
          ],
          recommendations: analysisResult.recommendedApproach ? [analysisResult.recommendedApproach] : [],
          confidence: 0.85, // TODO: Calculate actual confidence
        },
        tokensUsed: aiResponse.tokensUsed,
        cost: aiResponse.cost,
        status: "completed",
      });

      // Track API usage
      await ctx.runMutation(api.functions.apiUsage.trackUsage, {
        userId: user._id,
        service: provider.name,
        endpoint: "analyzeProduct",
        tokensUsed: aiResponse.tokensUsed,
        requestsCount: 1,
        cost: aiResponse.cost,
        status: "success",
        responseTime: 1000, // TODO: Track actual response time
      });

      return {
        success: true,
        analysis: analysisResult,
        tokensUsed: aiResponse.tokensUsed,
        cost: aiResponse.cost,
      };

    } catch (error) {
      console.error("Product analysis failed:", error);
      throw new Error(`Product analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
});

// Persona Generation
export const generatePersonas = action({
  args: {
    projectId: v.id("projects"),
    count: v.optional(v.number()),
    provider: v.optional(v.object({
      name: v.string(),
      model: v.string(),
      maxTokens: v.number(),
    })),
  },
  handler: async (ctx, args): Promise<any> => {
    // Get user and verify project ownership
    const user = await ctx.runQuery(api.myFunctions.getCurrentUser);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const project = await ctx.runQuery(api.myFunctions.getProject, {
      projectId: args.projectId,
    });
    if (!project || !project.analysis) {
      throw new Error("Project not found or analysis not completed");
    }

    // Initialize AI service
    const aiService = new AIService();
    if (!aiService.isAvailable()) {
      throw new Error("AI service not available. Please configure API keys.");
    }

    // Get provider (use provided or default)
    const provider: AIProvider = args.provider
      ? args.provider as AIProvider
      : aiService.getDefaultProvider();

    try {
      // Create analysis record
      const analysisId = await ctx.runMutation(api.functions.analyses.createAnalysis, {
        projectId: args.projectId,
        type: "persona_generation",
        title: "AI Persona Generation",
        summary: "Processing...",
        aiModel: `${provider.name}/${provider.model}`,
        tokensUsed: 0,
        cost: 0,
        status: "processing",
      });

      // Generate personas using AI
      const aiResponse = await aiService.generatePersonas(
        project.analysis,
        provider,
        args.count || 3
      );

      // Parse AI response
      let personasResult;
      try {
        personasResult = JSON.parse(aiResponse.content);
      } catch (parseError) {
        throw new Error("Failed to parse AI response");
      }

      // Save personas to database
      const savedPersonas = [];
      for (const persona of personasResult.personas || []) {
        const personaId = await ctx.runMutation(api.functions.personas.createPersona, {
          projectId: args.projectId,
          name: persona.name,
          demographics: persona.demographics,
          interests: persona.interests || [],
          painPoints: persona.painPoints || [],
          goals: persona.goals || [],
          behaviors: persona.behaviors || [],
          psychographics: persona.psychographics,
          aiGenerated: true,
          customPersona: false,
          relevanceScore: persona.relevanceScore || 0.5,
        });
        savedPersonas.push(personaId);
      }

      // Update analysis record
      await ctx.runMutation(api.functions.analyses.updateAnalysis, {
        analysisId,
        summary: `Generated ${savedPersonas.length} AI personas`,
        details: {
          insights: [`Created ${savedPersonas.length} personas based on product analysis`],
          recommendations: personasResult.personas?.map((p: any) => p.name) || [],
          confidence: 0.80,
        },
        tokensUsed: aiResponse.tokensUsed,
        cost: aiResponse.cost,
        status: "completed",
      });

      // Update project status
      await ctx.runMutation(api.functions.projects.updateProjectAnalysis, {
        projectId: args.projectId,
        status: "personas_generated",
      });

      // Track API usage
      await ctx.runMutation(api.functions.apiUsage.trackUsage, {
        userId: user._id,
        service: provider.name,
        endpoint: "generatePersonas",
        tokensUsed: aiResponse.tokensUsed,
        requestsCount: 1,
        cost: aiResponse.cost,
        status: "success",
        responseTime: 1000,
      });

      return {
        success: true,
        personas: personasResult.personas || [],
        personaIds: savedPersonas,
        tokensUsed: aiResponse.tokensUsed,
        cost: aiResponse.cost,
      };

    } catch (error) {
      console.error("Persona generation failed:", error);
      throw new Error(`Persona generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
});

// Content Analysis
export const analyzeContent = action({
  args: {
    content: v.string(),
    projectId: v.id("projects"),
    provider: v.optional(v.object({
      name: v.string(),
      model: v.string(),
      maxTokens: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    // Get user and verify project ownership
    const user = await ctx.runQuery(api.myFunctions.getCurrentUser);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const project = await ctx.runQuery(api.myFunctions.getProject, {
      projectId: args.projectId,
    });
    if (!project || !project.analysis) {
      throw new Error("Project not found or analysis not completed");
    }

    // Initialize AI service
    const aiService = new AIService();
    if (!aiService.isAvailable()) {
      throw new Error("AI service not available. Please configure API keys.");
    }

    // Get provider (use provided or default)
    const provider: AIProvider = args.provider
      ? args.provider as AIProvider
      : aiService.getDefaultProvider();

    try {
      // Analyze content using AI
      const aiResponse = await aiService.analyzeContent(
        args.content,
        project.analysis,
        provider
      );

      // Parse AI response
      let analysisResult;
      try {
        analysisResult = JSON.parse(aiResponse.content);
      } catch (parseError) {
        throw new Error("Failed to parse AI response");
      }

      // Track API usage
      await ctx.runMutation(api.functions.apiUsage.trackUsage, {
        userId: user._id,
        service: provider.name,
        endpoint: "analyzeContent",
        tokensUsed: aiResponse.tokensUsed,
        requestsCount: 1,
        cost: aiResponse.cost,
        status: "success",
        responseTime: 1000,
      });

      return {
        success: true,
        analysis: analysisResult,
        tokensUsed: aiResponse.tokensUsed,
        cost: aiResponse.cost,
      };

    } catch (error) {
      console.error("Content analysis failed:", error);
      throw new Error(`Content analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
});

// Get AI Service Status
export const getAIStatus = action({
  handler: async (ctx) => {
    const aiService = new AIService();

    return {
      available: aiService.isAvailable(),
      providers: aiService.getAvailableProviders(),
      defaultProvider: aiService.isAvailable() ? aiService.getDefaultProvider() : null,
    };
  },
});