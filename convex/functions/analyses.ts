import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const createAnalysis = mutation({
  args: {
    projectId: v.id("projects"),
    type: v.string(),
    title: v.string(),
    summary: v.string(),
    aiModel: v.string(),
    tokensUsed: v.number(),
    cost: v.number(),
    status: v.string(),
    details: v.optional(v.object({
      insights: v.array(v.string()),
      recommendations: v.array(v.string()),
      dataPoints: v.optional(v.array(v.string())),
      confidence: v.optional(v.number()),
    })),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("analyses", {
      projectId: args.projectId,
      type: args.type,
      title: args.title,
      summary: args.summary,
      details: args.details,
      aiModel: args.aiModel,
      tokensUsed: args.tokensUsed,
      cost: args.cost,
      status: args.status,
      errorMessage: args.errorMessage,
      createdAt: now,
    });
  },
});

export const updateAnalysis = mutation({
  args: {
    analysisId: v.id("analyses"),
    summary: v.optional(v.string()),
    details: v.optional(v.object({
      insights: v.array(v.string()),
      recommendations: v.array(v.string()),
      dataPoints: v.optional(v.array(v.string())),
      confidence: v.optional(v.number()),
    })),
    tokensUsed: v.optional(v.number()),
    cost: v.optional(v.number()),
    status: v.optional(v.string()),
    errorMessage: v.optional(v.string()),
    completedAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { analysisId, ...updateData } = args;

    await ctx.db.patch(analysisId, {
      ...updateData,
      completedAt: updateData.completedAt || Date.now(),
    });

    return analysisId;
  },
});

export const getProjectAnalyses = query({
  args: {
    projectId: v.id("projects"),
    type: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("analyses")
      .withIndex("by_project", q => q.eq("projectId", args.projectId));

    // if (args.type) {
    //   query = query.withIndex("by_type", q => q.eq("type", args.type));
    // }

    return await query.order("desc").collect();
  },
});

export const getLatestAnalysis = query({
  args: {
    projectId: v.id("projects"),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    const analyses = await ctx.db
      .query("analyses")
      .withIndex("by_project", q => q.eq("projectId", args.projectId))
      //.withIndex("by_type", q => q.eq("type", args.type))
      .order("desc")
      .first();

    return analyses;
  },
});