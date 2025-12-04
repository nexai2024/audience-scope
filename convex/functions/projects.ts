import { v } from "convex/values";
import { mutation } from "../_generated/server";

export const updateProjectAnalysis = mutation({
  args: {
    projectId: v.id("projects"),
    analysis: v.optional(v.object({
      category: v.string(),
      targetMarket: v.string(),
      keyFeatures: v.array(v.string()),
      competitionLevel: v.string(),
      summary: v.string(),
      recommendedApproach: v.string(),
      estimatedMarketSize: v.optional(v.string()),
      competitiveAdvantages: v.optional(v.array(v.string())),
    })),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const updateData: any = {
      updatedAt: Date.now(),
    };

    if (args.analysis) {
      updateData.category = args.analysis.category;
      updateData.targetMarket = args.analysis.targetMarket;
      updateData.keyFeatures = args.analysis.keyFeatures;
      updateData.competitionLevel = args.analysis.competitionLevel;
      updateData.analysis = {
        summary: args.analysis.summary,
        recommendedApproach: args.analysis.recommendedApproach,
        estimatedMarketSize: args.analysis.estimatedMarketSize,
        competitiveAdvantages: args.analysis.competitiveAdvantages,
      };
    }

    if (args.status) {
      updateData.status = args.status;
    }

    await ctx.db.patch(args.projectId, updateData);
    return args.projectId;
  },
});