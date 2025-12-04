import { v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const createPost = mutation({
  args: {
    communityId: v.id("communities"),
    projectId: v.id("projects"),
    externalId: v.string(),
    title: v.optional(v.string()),
    content: v.string(),
    author: v.object({
      name: v.string(),
      username: v.optional(v.string()),
      reputation: v.optional(v.number()),
    }),
    platform: v.string(),
    url: v.string(),
    sentiment: v.string(),
    sentimentScore: v.number(),
    relevanceScore: v.number(),
    opportunityScore: v.optional(v.number()),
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
    status: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("posts", {
      communityId: args.communityId,
      projectId: args.projectId,
      externalId: args.externalId,
      title: args.title,
      content: args.content,
      author: args.author,
      platform: args.platform,
      url: args.url,
      sentiment: args.sentiment,
      sentimentScore: args.sentimentScore,
      relevanceScore: args.relevanceScore,
      opportunityScore: args.opportunityScore,
      tags: args.tags,
      keywords: args.keywords,
      engagementMetrics: args.engagementMetrics,
      postedAt: args.postedAt,
      scrapedAt: args.scrapedAt,
      analyzedAt: args.analyzedAt,
      status: args.status,
    });
  },
});

export const getPost = query({
  args: {
    postId: v.id("posts"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.postId);
  },
});

export const getPostsByCommunity = query({
  args: {
    communityId: v.id("communities"),
    limit: v.optional(v.number()),
    sentiment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("posts")
      .withIndex("by_community", q => q.eq("communityId", args.communityId));

    // if (args.sentiment) {
    //   query = query.withIndex("by_sentiment", q => q.eq("sentiment", args.sentiment));
    // }

    return await query.order("desc").take(args.limit || 50);
  },
});

export const updatePostStatus = mutation({
  args: {
    postId: v.id("posts"),
    status: v.string(),
    opportunityScore: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const updateData: any = {
      status: args.status,
    };

    if (args.opportunityScore !== undefined) {
      updateData.opportunityScore = args.opportunityScore;
    }

    await ctx.db.patch(args.postId, updateData);
    return args.postId;
  },
});

export const getPostsByKeywords = query({
  args: {
    projectId: v.id("projects"),
    keywords: v.array(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const posts = await ctx.db
      .query("posts")
      .withIndex("by_project", q => q.eq("projectId", args.projectId))
      .collect();

    // Filter posts that contain any of the keywords in title, content, or keywords array
    const filteredPosts = posts.filter(post => {
      const lowerKeywords = args.keywords.map(k => k.toLowerCase());
      const searchText = `${post.title || ''} ${post.content} ${post.keywords.join(' ')}`.toLowerCase();

      return lowerKeywords.some(keyword => searchText.includes(keyword));
    });

    // Sort by opportunity score
    return filteredPosts
      .sort((a, b) => (b.opportunityScore || 0) - (a.opportunityScore || 0))
      .slice(0, args.limit || 50);
  },
});

export const getTrendingPosts = query({
  args: {
    projectId: v.id("projects"),
    timeframe: v.optional(v.string()), // 'day', 'week', 'month'
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const timeframeMs = args.timeframe === 'day' ? 24 * 60 * 60 * 1000 :
                      args.timeframe === 'week' ? 7 * 24 * 60 * 60 * 1000 :
                      args.timeframe === 'month' ? 30 * 24 * 60 * 60 * 1000 :
                      7 * 24 * 60 * 60 * 1000; // Default to week

    const cutoffTime = now - timeframeMs;

    const posts = await ctx.db
      .query("posts")
      .withIndex("by_project", q => q.eq("projectId", args.projectId))
      //.withIndex("by_posted_date", q => q.gte("postedAt", cutoffTime))
      .collect();

    // Calculate trending score based on engagement and recency
    return posts
      .map((post: any) => {
        const engagement = post.engagementMetrics.likes + post.engagementMetrics.comments;
        const age = now - post.postedAt;
        const ageFactor = Math.max(0.1, 1 - (age / timeframeMs)); // Decay over time
        const trendingScore = engagement * ageFactor * (post.opportunityScore || 0.5);

        return {
          ...post,
          trendingScore,
        };
      })
      .sort((a: any, b: any) => b.trendingScore - a.trendingScore)
      .slice(0, args.limit || 20);
  },
});