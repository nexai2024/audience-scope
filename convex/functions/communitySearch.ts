import { v } from "convex/values";
import { mutation, action } from "../_generated/server";
import { api } from "../_generated/api";
import { RedditService } from "../services/redditService";

// Search communities using Reddit API
export const searchCommunities = action({
  args: {
    projectId: v.id("projects"),
    query: v.optional(v.string()),
    platforms: v.optional(v.array(v.string())),
    limit: v.optional(v.number()),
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

    const redditService = new RedditService();
    const results = [];

    try {
      // Search Reddit communities
      if (!args.platforms || args.platforms.includes("reddit")) {
        const redditCommunities = await redditService.searchCommunities({
          query: args.query || generateSearchQuery(project.analysis),
          limit: args.limit || 20,
          includeOver18: false,
        });

        // Save Reddit communities to database
        for (const community of redditCommunities) {
          const communityId = await ctx.runMutation(api.functions.communities.createCommunity, {
            projectId: args.projectId,
            name: community.displayName,
            description: community.description || community.publicDescription,
            platform: "reddit",
            url: community.url,
            memberCount: community.subscribers,
            activityLevel: getActivityLevel(community.activeUsers, community.subscribers),
            relevanceScore: 0, // TODO: Add relevance score
            tags: extractTags(community),
            category: project.category,
            isPrivate: false,
            requiresApproval: false,
            externalId: community.name,
            discoveredAt: Date.now(),
          });
          results.push(communityId);
        }
      }

      // For now, we're only implementing Reddit
      // TODO: Add Facebook, LinkedIn, Discord integrations later

      return {
        success: true,
        communitiesFound: results.length,
        platformResults: {
          reddit: results.length || 0,
        },
      };

    } catch (error) {
      console.error("Community search failed:", error);
      throw new Error(`Community search failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  },
});

// Get trending communities for a project category
export const getTrendingCommunities = action({
  args: {
    projectId: v.id("projects"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args): Promise<any> => {
    const user = await ctx.runQuery(api.myFunctions.getCurrentUser);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const project = await ctx.runQuery(api.myFunctions.getProject, {
      projectId: args.projectId,
    });
    if (!project) {
      throw new Error("Project not found");
    }

    const redditService = new RedditService();
    const results = [];

    try {
      // Get top communities and filter by relevance
      const topCommunities = await redditService.getTopCommunities(args.limit || 30);

      // Score communities based on project relevance
      const relevantCommunities = topCommunities
        .filter(community => !community.over18)
        .map(community => ({
          ...community,
          relevanceScore: calculateProjectRelevance(community, project),
        }))
        .filter(community => community.relevanceScore > 0.1)
        .sort((a, b) => b.relevanceScore - a.relevanceScore)
        .slice(0, args.limit || 15);

      // Save to database
      for (const community of relevantCommunities) {
        const communityId = await ctx.runMutation(api.functions.communities.createCommunity, {
          projectId: args.projectId,
          name: community.displayName,
          description: community.description || community.publicDescription,
          platform: "reddit",
          url: community.url,
          memberCount: community.subscribers,
          activityLevel: getActivityLevel(community.activeUsers, community.subscribers),
          relevanceScore: community.relevanceScore,
          tags: extractTags(community),
          category: project.category,
          isPrivate: false,
          requiresApproval: false,
          externalId: community.name,
          discoveredAt: Date.now(),
        });
        results.push(communityId);
      }

      return {
        success: true,
        communitiesFound: results.length,
        communities: relevantCommunities.map((c: any) => ({
          name: c.displayName,
          description: c.description,
          subscribers: c.subscribers,
          relevanceScore: c.relevanceScore,
        })),
      };

    } catch (error) {
      console.error("Failed to get trending communities:", error);
      throw new Error(`Failed to get trending communities: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  },
});

// Helper functions
function generateSearchQuery(analysis: any): string {
  const keywords = [];

  if (analysis.category) keywords.push(analysis.category);
  if (analysis.targetMarket) keywords.push(analysis.targetMarket);
  if (analysis.keyFeatures) keywords.push(...analysis.keyFeatures.slice(0, 3));

  return keywords.join(' ') || 'technology business startup';
}

function getActivityLevel(activeUsers: number, totalUsers: number): string {
  const activityRatio = activeUsers / totalUsers;

  if (activityRatio > 0.1) return "very_high";
  if (activityRatio > 0.05) return "high";
  if (activityRatio > 0.02) return "medium";
  return "low";
}

function extractTags(community: any): string[] {
  const tags: string[] = [];

  // Extract tags from name and description
  const text = `${community.name} ${community.description}`.toLowerCase();

  const commonTags = [
    'technology', 'programming', 'business', 'startup', 'entrepreneur',
    'marketing', 'design', 'productivity', 'finance', 'health',
    'fitness', 'gaming', 'education', 'career', 'remote work',
    'software', 'apps', 'tools', 'solutions', 'innovation'
  ];

  commonTags.forEach(tag => {
    if (text.includes(tag)) {
      tags.push(tag);
    }
  });

  return tags.slice(0, 5);
}

function calculateProjectRelevance(community: any, project: any): number {
  let score = 0;

  const projectText = `${project.name} ${project.description} ${project.category || ''}`.toLowerCase();
  const communityText = `${community.name} ${community.description}`.toLowerCase();

  // Check for keyword matches
  const projectKeywords = projectText.split(' ').filter(word => word.length > 3);
  const communityKeywords = communityText.split(' ').filter(word => word.length > 3);

  // Jaccard similarity
  const intersection = projectKeywords.filter(word => communityKeywords.includes(word));
  const union = [...new Set([...projectKeywords, ...communityKeywords])];

  if (union.length > 0) {
    score += intersection.length / union.length;
  }

  // Size bonus (communities with good engagement)
  if (community.subscribers > 10000 && community.subscribers < 1000000) {
    score += 0.2; // Sweet spot for community size
  }

  // Activity bonus
  if (community.activeUsers > 100) {
    score += 0.1;
  }

  return Math.min(score, 1.0);
}