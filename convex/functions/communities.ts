import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const createCommunity = mutation({
  args: {
    projectId: v.id("projects"),
    name: v.string(),
    description: v.string(),
    platform: v.string(),
    url: v.string(),
    memberCount: v.number(),
    activityLevel: v.string(),
    relevanceScore: v.number(),
    tags: v.array(v.string()),
    category: v.optional(v.string()),
    isPrivate: v.boolean(),
    requiresApproval: v.boolean(),
    externalId: v.optional(v.string()),
    discoveredAt: v.optional(v.number()),
    bookmarked: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("communities", {
      projectId: args.projectId,
      name: args.name,
      description: args.description,
      platform: args.platform,
      url: args.url,
      memberCount: args.memberCount,
      activityLevel: args.activityLevel,
      relevanceScore: args.relevanceScore,
      tags: args.tags,
      category: args.category,
      isPrivate: args.isPrivate,
      requiresApproval: args.requiresApproval,
      externalId: args.externalId,
      discoveredAt: args.discoveredAt || Date.now(),
      bookmarked: args.bookmarked || false,
    });
  },
});

export const getCommunitiesByProject = query({
  args: {
    projectId: v.id("projects"),
    platform: v.optional(v.string()),
    activityLevel: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("communities")
      .withIndex("by_project", q => q.eq("projectId", args.projectId));

    // Apply filters
    // if (args.platform) {
    //   query = query.withIndex("by_platform", q => q.eq("platform", args.platform));
    // }

    // if (args.activityLevel) {
    //   query = query.withIndex("by_activity", q => q.eq("activityLevel", args.activityLevel));
    // }

    const communities = await query
      .order("desc")
      .take(args.limit || 50);

    return communities.sort((a, b) => b.relevanceScore - a.relevanceScore);
  },
});

export const updateCommunity = mutation({
  args: {
    communityId: v.id("communities"),
    bookmarked: v.optional(v.boolean()),
    lastScraped: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const updateData: any = {};

    if (args.bookmarked !== undefined) {
      updateData.bookmarked = args.bookmarked;
    }

    if (args.lastScraped !== undefined) {
      updateData.lastScraped = args.lastScraped;
    }

    await ctx.db.patch(args.communityId, updateData);
    return args.communityId;
  },
});

export const getCommunity = query({
  args: {
    communityId: v.id("communities"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.communityId);
  },
});

export const getBookmarkedCommunities = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("communities")
      .withIndex("by_project", q => q.eq("projectId", args.projectId))
      .filter(q => q.eq(q.field("bookmarked"), true))
      .collect();
  },
});