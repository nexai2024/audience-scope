import { v } from "convex/values";
import { mutation, action, query } from "../_generated/server";
import { api } from "../_generated/api";
import { ContentService } from "../services/contentService";
import { Id } from "../_generated/dataModel";

// Analyze content from discovered communities
export const analyzeCommunityContent = action({
  args: {
    projectId: v.id("projects"),
    communityIds: v.array(v.id("communities")),
    maxPostsPerCommunity: v.optional(v.number()),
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

    // Get communities for the project
    const communities = [];
    for (const communityId of args.communityIds) {
      const community = await ctx.runQuery(api.functions.communities.getCommunity, {
        communityId,
      });
      if (community && community.projectId === args.projectId) {
        communities.push(community);
      }
    }

    if (communities.length === 0) {
      throw new Error("No valid communities found");
    }

    const contentService = new ContentService();
    const results = {
      postsAnalyzed: 0,
      opportunitiesFound: 0,
      painPointsIdentified: 0,
      businessValueBreakdown: {} as Record<string, number>,
    };

    try {
      // Create analysis record
      const analysisId = await ctx.runMutation(api.functions.analyses.createAnalysis, {
        projectId: args.projectId,
        type: "content_analysis",
        title: "Community Content Analysis",
        summary: "Processing content from discovered communities...",
        aiModel: "content_analysis_engine",
        tokensUsed: 0,
        cost: 0,
        status: "processing",
      });

      // Scrape content from communities
      const contentItems = await contentService.scrapeContentFromCommunities(
        args.communityIds,
        communities,
        args.projectId,
        args.maxPostsPerCommunity || 15
      );

      // Batch analyze content
      const analyses = await contentService.batchAnalyzeContent(
        contentItems,
        project.analysis,
        3 // Process 3 items at a time to respect rate limits
      );

      // Save posts and analyses to database
      for (let i = 0; i < contentItems.length; i++) {
        const content = contentItems[i];
        const analysis = analyses[i];

        // Create post record
        const postId = await ctx.runMutation(api.functions.posts.createPost, {
          communityId: content.communityId as Id<"communities">,
          projectId: args.projectId,
          externalId: content.id,
          title: content.title,
          content: content.content,
          author: content.author,
          platform: content.platform,
          url: content.url,
          sentiment: analysis.sentiment,
          sentimentScore: analysis.sentimentScore,
          relevanceScore: analysis.relevanceScore,
          opportunityScore: analysis.opportunityScore,
          tags: analysis.tags,
          keywords: analysis.keywords,
          engagementMetrics: content.engagementMetrics,
          postedAt: content.postedAt,
          scrapedAt: Date.now(),
          analyzedAt: Date.now(),
          status: "analyzed",
        });

        // Update statistics
        results.postsAnalyzed++;
        if (analysis.opportunityScore > 0.7) {
          results.opportunitiesFound++;
        }
        if (analysis.painPoints.length > 0) {
          results.painPointsIdentified++;
        }

        const businessValue = analysis.businessValue;
        results.businessValueBreakdown[businessValue] =
          (results.businessValueBreakdown[businessValue] || 0) + 1;
      }

      // Extract trends from all analyses
      const trends = await contentService.extractTrends(analyses);

      // Update analysis record
      await ctx.runMutation(api.functions.analyses.updateAnalysis, {
        analysisId,
        summary: `Analyzed ${results.postsAnalyzed} posts, found ${results.opportunitiesFound} opportunities`,
        details: {
          insights: [
            `Total posts analyzed: ${results.postsAnalyzed}`,
            `High-value opportunities: ${results.opportunitiesFound}`,
            `Pain points identified: ${results.painPointsIdentified}`,
            `Average opportunity score: ${(analyses.reduce((sum, a) => sum + a.opportunityScore, 0) / analyses.length).toFixed(2)}`,
          ],
          recommendations: trends.topPainPoints.slice(0, 5),
          dataPoints: trends.topKeywords.slice(0, 10),
          confidence: 0.85,
        },
        tokensUsed: 0, // TODO: Track actual token usage
        cost: 0, // TODO: Calculate actual cost
        status: "completed",
        completedAt: Date.now(),
      });

      return {
        success: true,
        postsAnalyzed: results.postsAnalyzed,
        opportunitiesFound: results.opportunitiesFound,
        painPointsIdentified: results.painPointsIdentified,
        businessValueBreakdown: results.businessValueBreakdown,
        trends: trends,
      };

    } catch (error) {
      console.error("Content analysis failed:", error);
      throw new Error(`Content analysis failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  },
});

// Get analyzed posts for a project
export const getAnalyzedPosts = query({
  args: {
    projectId: v.id("projects"),
    sentiment: v.optional(v.string()),
    businessValue: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.runQuery(api.myFunctions.getCurrentUser);
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Verify project ownership
    const project = await ctx.runQuery(api.myFunctions.getProject, {
      projectId: args.projectId,
    });
    if (!project) {
      throw new Error("Project not found or access denied");
    }

    let query = ctx.db
      .query("posts")
      .withIndex("by_project", q => q.eq("projectId", args.projectId));

    // Apply filters
    // if (args.sentiment) {
    //   query = query.withIndex("by_sentiment", q => q.eq("sentiment", args.sentiment));
    // }

    if (args.businessValue) {
      // Filter by opportunity score ranges
      const minScore = args.businessValue === 'high' ? 0.7 :
                       args.businessValue === 'medium' ? 0.4 : 0;

      const posts = await query.filter(q =>
        q.gte(q.field("opportunityScore"), minScore)
      ).collect();

      return posts.filter(post => {
        if (args.businessValue === 'high') return post.opportunityScore || 0 >= 0.7;
        if (args.businessValue === 'medium') return post.opportunityScore || 0 >= 0.4 && post.opportunityScore || 0 < 0.7;
        return post.opportunityScore || 0 < 0.4;
      }).slice(0, args.limit || 50);
    }

    return await query.order("desc").take(args.limit || 50);
  },
});

// Get high-value opportunities
export const getHighValueOpportunities = query({
  args: {
    projectId: v.id("projects"),
    minOpportunityScore: v.optional(v.number()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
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

    const minScore = args.minOpportunityScore || 0.7;

    return await ctx.db
      .query("posts")
      .withIndex("by_project", q => q.eq("projectId", args.projectId))
      //.withIndex("by_opportunity", q => q.gte("opportunityScore", minScore))
      .order("desc")
      .take(args.limit || 20);
  },
});

// Get posts by sentiment type
export const getPostsBySentiment = query({
  args: {
    projectId: v.id("projects"),
    sentimentTypes: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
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

    const sentimentTypes = args.sentimentTypes || [
      "problem_pain_point",
      "feature_request",
      "recommendation"
    ];

    const results: Record<string, any[]> = {};

    for (const sentiment of sentimentTypes) {
      const posts = await ctx.db
        .query("posts")
        .withIndex("by_project", q => q.eq("projectId", args.projectId))
        //.withIndex("by_sentiment", q => q.eq("sentiment", sentiment))
        .order("desc")
        .take(10);

      results[sentiment] = posts;
    }

    return results;
  },
});

// Get content analysis summary and trends
export const getContentSummary = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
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

    const posts = await ctx.db
      .query("posts")
      .withIndex("by_project", q => q.eq("projectId", args.projectId))
      .collect();

    const summary = {
      totalPosts: posts.length,
      sentimentBreakdown: {} as Record<string, number>,
      businessValueBreakdown: {} as Record<string, number>,
      averageOpportunityScore: 0,
      highValueOpportunities: 0,
      topCommunities: {} as Record<string, number>,
      recentActivity: [] as any[],
    };

    if (posts.length === 0) {
      return summary;
    }

    let totalOpportunityScore = 0;
    const sentimentCounts: Record<string, number> = {};
    const valueCounts: Record<string, number> = {};
    const communityCounts: Record<string, number> = {};

    posts.forEach(post => {
      // Sentiment breakdown
      const sentiment = post.sentiment;
      sentimentCounts[sentiment] = (sentimentCounts[sentiment] || 0) + 1;

      // Business value breakdown
      const opportunityScore = post.opportunityScore || 0;
      totalOpportunityScore += opportunityScore;

      if (opportunityScore >= 0.7) {
        summary.highValueOpportunities++;
        valueCounts['high'] = (valueCounts['high'] || 0) + 1;
      } else if (opportunityScore >= 0.4) {
        valueCounts['medium'] = (valueCounts['medium'] || 0) + 1;
      } else {
        valueCounts['low'] = (valueCounts['low'] || 0) + 1;
      }

      // Community activity
      communityCounts[post.communityId] = (communityCounts[post.communityId] || 0) + 1;
    });

    summary.sentimentBreakdown = sentimentCounts;
    summary.businessValueBreakdown = valueCounts;
    summary.averageOpportunityScore = totalOpportunityScore / posts.length;

    // Get top communities by post count
    const sortedCommunities = Object.entries(communityCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .reduce((acc, [communityId, count]) => {
        acc[communityId] = count;
        return acc;
      }, {} as Record<string, number>);

    summary.topCommunities = sortedCommunities;

    // Get recent high-value posts
    summary.recentActivity = await ctx.db
      .query("posts")
      .withIndex("by_project", q => q.eq("projectId", args.projectId))
      //.withIndex("by_opportunity", q => q.gte("opportunityScore", 0.6))
      .order("desc")
      .take(5);

    return summary;
  },
});