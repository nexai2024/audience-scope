import { v } from "convex/values";
import { mutation } from "../_generated/server";

export const createPersona = mutation({
  args: {
    projectId: v.id("projects"),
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
    relevanceScore: v.optional(v.number()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("personas", {
      projectId: args.projectId,
      name: args.name,
      demographics: args.demographics,
      interests: args.interests,
      painPoints: args.painPoints,
      goals: args.goals,
      behaviors: args.behaviors,
      psychographics: args.psychographics,
      aiGenerated: args.aiGenerated,
      customPersona: args.customPersona,
      relevanceScore: args.relevanceScore,
      avatarUrl: args.avatarUrl,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updatePersona = mutation({
  args: {
    personaId: v.id("personas"),
    name: v.optional(v.string()),
    demographics: v.optional(v.object({
      age: v.string(),
      gender: v.string(),
      location: v.string(),
      income: v.string(),
      education: v.string(),
      occupation: v.string(),
    })),
    interests: v.optional(v.array(v.string())),
    painPoints: v.optional(v.array(v.string())),
    goals: v.optional(v.array(v.string())),
    behaviors: v.optional(v.array(v.string())),
    psychographics: v.optional(v.object({
      values: v.array(v.string()),
      lifestyle: v.string(),
      personalityTraits: v.array(v.string()),
    })),
    relevanceScore: v.optional(v.number()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { personaId, ...updateData } = args;

    await ctx.db.patch(personaId, {
      ...updateData,
      updatedAt: Date.now(),
    });

    return personaId;
  },
});