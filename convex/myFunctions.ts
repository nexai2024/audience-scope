import { v } from "convex/values";
import { query, mutation, action } from "./_generated/server";
import { api } from "./_generated/api";
import { QueryCtx, MutationCtx } from "./_generated/server";

// User Management Functions for AudienceScope

// Helper function to get current authenticated user (for use within same file)
async function getCurrentUserHelper(ctx: QueryCtx | MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    return null;
  }

  // Look up user by Clerk ID
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk", q => q.eq("clerkId", identity.subject))
    .first();

  return user;
}

// Get current authenticated user (public API)
export const getCurrentUser = query({
  handler: async (ctx) => {
    return await getCurrentUserHelper(ctx);
  },
});

// Create or update user from authentication
export const ensureUserExists = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("User not authenticated");
    }

    // Check if user already exists
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk", q => q.eq("clerkId", identity.subject))
      .first();

    const now = Date.now();

    if (existingUser) {
      // Update existing user with latest info
      await ctx.db.patch(existingUser._id, {
        name: identity.name || existingUser.name,
        email: identity.email || existingUser.email,
        avatarUrl: identity.pictureUrl || existingUser.avatarUrl,
        updatedAt: now,
      });
      return existingUser._id;
    } else {
      // Create new user
      const userId = await ctx.db.insert("users", {
        clerkId: identity.subject,
        email: identity.email || "",
        name: identity.name || "",
        avatarUrl: identity.pictureUrl,
        subscription: "free", // Default subscription
        createdAt: now,
        updatedAt: now,
      });

      // Create default user settings
      await ctx.db.insert("userSettings", {
        userId,
        preferences: {
          notificationEmails: true,
          weeklyDigest: true,
          aiModelPreference: "gpt-4",
          maxTokensPerRequest: 2000,
        },
        quotas: {
          dailyAiRequests: 50,
          monthlyAiRequests: 500,
          dailyApiCalls: 1000,
        },
        createdAt: now,
        updatedAt: now,
      });

      return userId;
    }
  },
});

// Get user projects
export const getUserProjects = query({
  handler: async (ctx) => {
    const user = await getCurrentUserHelper(ctx);
    if (!user) {
      return [];
    }

    const projects = await ctx.db
      .query("projects")
      .withIndex("by_user", q => q.eq("userId", user._id))
      .order("desc")
      .collect();

    return projects;
  },
});

// Create new project
export const createProject = mutation({
  args: {
    name: v.string(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserHelper(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const now = Date.now();
    const projectId = await ctx.db.insert("projects", {
      userId: user._id,
      name: args.name,
      description: args.description,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    });

    return projectId;
  },
});

// Get project details
export const getProject = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserHelper(ctx);
    if (!user) {
      return null;
    }

    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== user._id) {
      return null;
    }

    return project;
  },
});

// Get personas for a project
export const getProjectPersonas = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserHelper(ctx);
    if (!user) {
      return [];
    }

    // First verify user owns the project
    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== user._id) {
      return [];
    }

    const personas = await ctx.db
      .query("personas")
      .withIndex("by_project", q => q.eq("projectId", args.projectId))
      .collect();

    return personas;
  },
});

// Get communities for a project
export const getProjectCommunities = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserHelper(ctx);
    if (!user) {
      return [];
    }

    // First verify user owns the project
    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== user._id) {
      return [];
    }

    const communities = await ctx.db
      .query("communities")
      .withIndex("by_project", q => q.eq("projectId", args.projectId))
      .collect();

    return communities;
  },
});

// Get posts for a project
export const getProjectPosts = query({
  args: {
    projectId: v.id("projects"),
    limit: v.optional(v.number()),
    sentiment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserHelper(ctx);
    if (!user) {
      return [];
    }

    // First verify user owns the project
    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== user._id) {
      return [];
    }

    let query = ctx.db
      .query("posts")
      .withIndex("by_project", q => q.eq("projectId", args.projectId));

    // Filter by sentiment if specified
    // if (args.sentiment) {
    //   query = query.withIndex("by_sentiment", q => q.eq("sentiment", args.sentiment));
    // }

    const posts = await query.order("desc").take(args.limit || 50);
    return posts;
  },
});

// Update project status
export const updateProjectStatus = mutation({
  args: {
    projectId: v.id("projects"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserHelper(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const project = await ctx.db.get(args.projectId);
    if (!project || project.userId !== user._id) {
      throw new Error("Project not found or access denied");
    }

    await ctx.db.patch(args.projectId, {
      status: args.status,
      updatedAt: Date.now(),
    });

    return args.projectId;
  },
});

// Get user settings
export const getUserSettings = query({
  handler: async (ctx) => {
    const user = await getCurrentUserHelper(ctx);
    if (!user) {
      return null;
    }

    const settings = await ctx.db
      .query("userSettings")
      .withIndex("by_user", q => q.eq("userId", user._id))
      .first();

    return settings;
  },
});

// Update user settings
export const updateUserSettings = mutation({
  args: {
    preferences: v.optional(v.object({
      notificationEmails: v.boolean(),
      weeklyDigest: v.boolean(),
      aiModelPreference: v.string(),
      maxTokensPerRequest: v.number(),
    })),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserHelper(ctx);
    if (!user) {
      throw new Error("User not authenticated");
    }

    const existingSettings = await ctx.db
      .query("userSettings")
      .withIndex("by_user", q => q.eq("userId", user._id))
      .first();

    if (existingSettings) {
      // Merge preferences, only including defined values from args.preferences
      const defaultPreferences = existingSettings.preferences || {
        notificationEmails: true,
        weeklyDigest: true,
        aiModelPreference: "gpt-4",
        maxTokensPerRequest: 2000,
      };

      const mergedPreferences = {
        notificationEmails: args.preferences?.notificationEmails ?? defaultPreferences.notificationEmails,
        weeklyDigest: args.preferences?.weeklyDigest ?? defaultPreferences.weeklyDigest,
        aiModelPreference: args.preferences?.aiModelPreference ?? defaultPreferences.aiModelPreference,
        maxTokensPerRequest: args.preferences?.maxTokensPerRequest ?? defaultPreferences.maxTokensPerRequest,
      };

      await ctx.db.patch(existingSettings._id, {
        preferences: mergedPreferences,
        updatedAt: Date.now(),
      });
      return existingSettings._id;
    } else {
      // Create settings if they don't exist
      const settingsId = await ctx.db.insert("userSettings", {
        userId: user._id,
        preferences: args.preferences || {
          notificationEmails: true,
          weeklyDigest: true,
          aiModelPreference: "gpt-4",
          maxTokensPerRequest: 2000,
        },
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      return settingsId;
    }
  },
});
