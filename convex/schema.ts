import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Production database schema for AudienceScope
export default defineSchema({
  // Temporary: Old table name for migration purposes
  // TODO: Remove this after migration is complete
  user: defineTable({
    clerkId: v.optional(v.string()),
    email: v.string(),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    subscription: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_clerk", ["clerkId"]),

  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    subscription: v.string(), // "free", "pro", "enterprise"
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_clerk", ["clerkId"])
    .index("by_email", ["email"]),

  projects: defineTable({
    userId: v.string(),
    name: v.string(),
    description: v.string(),
    category: v.optional(v.string()),
    targetMarket: v.optional(v.string()),
    keyFeatures: v.optional(v.array(v.string())),
    competitionLevel: v.optional(v.string()),
    analysis: v.optional(v.object({
      summary: v.string(),
      recommendedApproach: v.string(),
      estimatedMarketSize: v.optional(v.string()),
      competitiveAdvantages: v.optional(v.array(v.string())),
    })),
    status: v.string(), // "draft", "analyzed", "personas_generated", "completed"
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"]),

  personas: defineTable({
    projectId: v.string(),
    name: v.string(),
    demographics: v.object({
      age: v.string(),
      gender: v.string(),
      location: v.string(),
      income: v.string(),
      education: v.string(),
      occupation: v.string(),
    }),
    interests: v.array(v.string()),
    painPoints: v.array(v.string()),
    goals: v.array(v.string()),
    behaviors: v.array(v.string()),
    psychographics: v.optional(v.object({
      values: v.array(v.string()),
      lifestyle: v.string(),
      personalityTraits: v.array(v.string()),
    })),
    aiGenerated: v.boolean(),
    customPersona: v.boolean(),
    avatarUrl: v.optional(v.string()),
    relevanceScore: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_project", ["projectId"])
    .index("by_relevance", ["relevanceScore"]),

  communities: defineTable({
    projectId: v.string(),
    name: v.string(),
    description: v.string(),
    platform: v.string(), // "reddit", "facebook", "linkedin", "discord", "twitter"
    url: v.string(),
    memberCount: v.number(),
    activityLevel: v.string(), // "low", "medium", "high", "very_high"
    relevanceScore: v.number(),
    tags: v.array(v.string()),
    category: v.optional(v.string()),
    isPrivate: v.boolean(),
    requiresApproval: v.boolean(),
    externalId: v.optional(v.string()), // Platform-specific community ID
    lastScraped: v.optional(v.number()),
    discoveredAt: v.number(),
    bookmarked: v.optional(v.boolean()),
  })
    .index("by_project", ["projectId"])
    .index("by_platform", ["platform"])
    .index("by_relevance", ["relevanceScore"])
    .index("by_activity", ["activityLevel"]),

  posts: defineTable({
    communityId: v.string(),
    projectId: v.string(),
    externalId: v.string(), // Platform-specific post ID
    title: v.optional(v.string()),
    content: v.string(),
    author: v.object({
      name: v.string(),
      username: v.optional(v.string()),
      reputation: v.optional(v.number()),
    }),
    platform: v.string(),
    url: v.string(),
    sentiment: v.string(), // "problem_pain_point", "feature_request", "recommendation", "complaint", "neutral"
    sentimentScore: v.number(), // -1 to 1
    relevanceScore: v.number(), // 0 to 1
    opportunityScore: v.optional(v.number()), // 0 to 1, business potential
    tags: v.array(v.string()),
    keywords: v.array(v.string()),
    engagementMetrics: v.object({
      likes: v.number(),
      comments: v.number(),
      shares: v.number(),
      views: v.optional(v.number()),
    }),
    postedAt: v.number(),
    scrapedAt: v.number(),
    analyzedAt: v.optional(v.number()),
    status: v.string(), // "scraped", "analyzed", "reviewed", "actioned"
  })
    .index("by_community", ["communityId"])
    .index("by_project", ["projectId"])
    .index("by_sentiment", ["sentiment"])
    .index("by_relevance", ["relevanceScore"])
    .index("by_opportunity", ["opportunityScore"])
    .index("by_status", ["status"])
    .index("by_posted_date", ["postedAt"]),

  analyses: defineTable({
    projectId: v.string(),
    type: v.string(), // "product_analysis", "market_research", "competitor_analysis", "opportunity_scoring"
    title: v.string(),
    summary: v.string(),
    details: v.optional(v.object({
      insights: v.array(v.string()),
      recommendations: v.array(v.string()),
      dataPoints: v.optional(v.array(v.string())),
      confidence: v.optional(v.number()),
    })),
    aiModel: v.string(),
    tokensUsed: v.number(),
    cost: v.number(),
    status: v.string(), // "processing", "completed", "failed"
    errorMessage: v.optional(v.string()),
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_project", ["projectId"])
    .index("by_type", ["type"])
    .index("by_status", ["status"]),

  // External API usage tracking for cost management
  apiUsage: defineTable({
    userId: v.string(),
    service: v.string(), // "openai", "anthropic", "reddit", "facebook", etc.
    endpoint: v.string(),
    tokensUsed: v.optional(v.number()),
    requestsCount: v.number(),
    cost: v.number(),
    status: v.string(), // "success", "failed", "rate_limited"
    responseTime: v.number(),
    timestamp: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_service", ["service"])
    .index("by_timestamp", ["timestamp"]),

  // User settings and preferences
  userSettings: defineTable({
    userId: v.string(),
    preferences: v.optional(v.object({
      notificationEmails: v.boolean(),
      weeklyDigest: v.boolean(),
      aiModelPreference: v.string(),
      maxTokensPerRequest: v.number(),
    })),
    quotas: v.optional(v.object({
      dailyAiRequests: v.number(),
      monthlyAiRequests: v.number(),
      dailyApiCalls: v.number(),
    })),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"]),
});
