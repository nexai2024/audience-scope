import { v } from "convex/values";
import { mutation } from "../_generated/server";

export const trackUsage = mutation({
  args: {
    userId: v.string(),
    service: v.string(),
    endpoint: v.string(),
    tokensUsed: v.optional(v.number()),
    requestsCount: v.number(),
    cost: v.number(),
    status: v.string(),
    responseTime: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("apiUsage", {
      userId: args.userId,
      service: args.service,
      endpoint: args.endpoint,
      tokensUsed: args.tokensUsed,
      requestsCount: args.requestsCount,
      cost: args.cost,
      status: args.status,
      responseTime: args.responseTime,
      timestamp: Date.now(),
    });
  },
});